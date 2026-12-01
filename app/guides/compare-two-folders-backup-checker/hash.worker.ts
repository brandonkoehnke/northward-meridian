import { sha256 } from '@noble/hashes/sha2.js';
self.onmessage = async (event: MessageEvent<{a: File; b: File}>) => {
  try {
    async function hash(file: File) {
      const digest = sha256.create();
      for (let offset = 0; offset < file.size; offset += 4 * 1024 * 1024) {
        const bytes = new Uint8Array(await file.slice(offset, offset + 4 * 1024 * 1024).arrayBuffer());
        digest.update(bytes);
        self.postMessage({ bytes: bytes.length });
      }
      return digest.digest();
    }
    const a = await hash(event.data.a), b = await hash(event.data.b);
    self.postMessage({ status: a.every((v, i) => v === b[i]) ? 'match' : 'different' });
  } catch { self.postMessage({ status: 'unreadable' }); }
};
