"use client";
import { useEffect, useRef, useState } from 'react';
import type { Progress, Reply, Request } from './scan';

type Result = Extract<Reply, {type: 'duplicates' | 'checksum'}>;
export function useFileScan() {
  const worker = useRef<Worker | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [notice, setNotice] = useState('');
  useEffect(() => () => { worker.current?.terminate(); worker.current = null; }, []);
  function stop() { worker.current?.terminate(); worker.current = null; setBusy(false); }
  function reset() { stop(); setProgress(null); setResult(null); setNotice(''); }
  function cancel() { reset(); setNotice('Scan cancelled. No completed result is available.'); }
  function start(request: Request) {
    reset();
    try {
      const w = new Worker(new URL('./hash.worker.ts', import.meta.url));
      worker.current = w;
      setBusy(true);
      w.onmessage = (event: MessageEvent<Reply>) => {
        if (worker.current !== w) return;
        const reply = event.data;
        if (reply.type === 'progress') { setProgress(reply.progress); return; }
        if (reply.type === 'error') { setNotice(reply.message); setProgress(null); }
        else setResult(reply);
        stop();
      };
      w.onerror = () => { if (worker.current !== w) return; setNotice('The browser could not finish the scan. No completed result is available.'); setProgress(null); stop(); };
      w.onmessageerror = () => { if (worker.current !== w) return; setNotice('The browser could not read the scan result. No completed result is available.'); setProgress(null); stop(); };
      w.postMessage(request);
    } catch { stop(); setNotice('Could not start the file reader. Try a supported desktop browser.'); }
  }
  return { busy, progress, result, notice, reset, cancel, start };
}
