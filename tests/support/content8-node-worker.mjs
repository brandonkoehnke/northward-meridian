// Node adapter for testing the production worker protocol in a real OS thread.
// This deliberately does not stand in for browser/Next.js worker validation.
import { parentPort } from 'node:worker_threads';
globalThis.self={onmessage:null,postMessage:reply=>parentPort.postMessage(reply)};
await import('../../lib/utilities/utility.worker.ts');
parentPort.on('message',data=>globalThis.self.onmessage({data}));
