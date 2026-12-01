import { findDuplicates, type Progress, type Reply, type Request } from './scan';
import { hashFile } from './hashFile';
const send = (reply: Reply) => self.postMessage(reply);
self.onmessage = async (event: MessageEvent<Request>) => {
  let last = 0;
  const progress = (p: Progress) => {
    const now = Date.now();
    if (now - last >= 100 || p.done === p.totalFiles) { last = now; send({ type: 'progress', progress: p }); }
  };
  try {
    const request = event.data;
    if (request.mode === 'duplicates') {
      const result = await findDuplicates(request.files, hashFile, progress);
      send({ type: 'duplicates', result });
    } else {
      let bytes = 0;
      const totalBytes = request.file.size;
      progress({ bytes, totalBytes, done: 0, totalFiles: 1 });
      const hash = await hashFile(request.file, count => { bytes += count; progress({ bytes, totalBytes, done: 0, totalFiles: 1 }); });
      progress({ bytes, totalBytes, done: 1, totalFiles: 1 });
      send({ type: 'checksum', hash });
    }
  } catch { send({ type: 'error', message: 'The scan could not finish. No completed result is available. Check file access and try again.' }); }
};
