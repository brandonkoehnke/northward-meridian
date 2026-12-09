"use client";
import { useEffect, useRef, useState } from "react";
import { JobController, type WorkerLike } from "./job-controller";
import type { Job } from "./protocol";
import type { Analysis, Progress } from "./types";
export function useUtilityJob() {
  const controller = useRef<JobController | null>(null);
  const [busy,setBusy] = useState(false);
  const [result,setResult] = useState<Analysis | null>(null);
  const [progress,setProgress] = useState<Progress | null>(null);
  const [error,setError] = useState("");
  const [cancelled,setCancelled] = useState(false);
  useEffect(() => () => controller.current?.cancel(),[]);
  function reset() { controller.current?.cancel(); setBusy(false); setResult(null); setProgress(null); setError(""); setCancelled(false); }
  function cancel() { reset(); setCancelled(true); }
  function reject(code: string) { reset(); setError(code); }
  function start(job: Job, onComplete?: (result: Analysis) => void) {
    reset(); setBusy(true);
    controller.current ??= new JobController(() => new Worker(new URL("./utility.worker.ts",import.meta.url),{type:"module"}) as unknown as WorkerLike);
    controller.current.start(job,reply => {
      if (reply.type === "progress") { setProgress(reply.progress); return; }
      setBusy(false); setProgress(null);
      if (reply.type === "result") { setResult(reply.result); onComplete?.(reply.result); } else setError(reply.code);
    });
  }
  return { busy,result,progress,error,cancelled,reset,cancel,reject,start };
}
