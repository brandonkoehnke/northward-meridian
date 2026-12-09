import { LIMITS } from "./limits.ts";
import type { Job, Reply, Request } from "./protocol.ts";
/** React-independent lifecycle, also exercised by deterministic cancellation tests. */
export type WorkerLike = {
  postMessage: (message: Request) => void;
  terminate: () => void;
  onmessage: ((event: MessageEvent<Reply>) => void) | null;
  onerror: ((event: Event) => void) | null;
  onmessageerror: ((event: MessageEvent) => void) | null;
};
export class JobController {
  private current: WorkerLike | null = null;
  private sequence = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private readonly makeWorker: () => WorkerLike;
  constructor(makeWorker: () => WorkerLike) { this.makeWorker = makeWorker; }
  cancel() {
    this.sequence++;
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
    const worker = this.current; this.current = null;
    if (worker) { worker.onmessage = null; worker.onerror = null; worker.onmessageerror = null; worker.terminate(); }
  }
  start(job: Job, onReply: (reply: Reply) => void) {
    this.cancel(); const id = this.sequence;
    try {
      const worker = this.makeWorker(); this.current = worker;
      const fail = (code: string) => {
        if (this.current !== worker || this.sequence !== id) return;
        this.cancel(); onReply({id,type:"error",code});
      };
      worker.onmessage = (event) => {
        if (this.current !== worker || this.sequence !== id || event.data.id !== id) return;
        const reply = event.data;
        if (reply.type !== "progress") this.cancel();
        onReply(reply);
      };
      worker.onerror = () => fail("WORKER_FAILED");
      worker.onmessageerror = () => fail("WORKER_FAILED");
      this.timer = setTimeout(() => fail("PROCESSING_TIMEOUT"),LIMITS.jobTimeoutMs);
      worker.postMessage({id,job});
    } catch { this.cancel(); onReply({id,type:"error",code:"WORKER_UNAVAILABLE"}); }
  }
}
