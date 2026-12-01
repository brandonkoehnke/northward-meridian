import { sha256 } from '@noble/hashes/sha2.js';
export const CHUNK_BYTES = 4 * 1024 * 1024;
export async function hashFile(file: File, onBytes: (bytes: number) => void) {
  const digest = sha256.create();
  for (let offset = 0; offset < file.size; offset += CHUNK_BYTES) {
    const chunk = new Uint8Array(await file.slice(offset, offset + CHUNK_BYTES).arrayBuffer());
    if (chunk.length !== Math.min(CHUNK_BYTES, file.size - offset)) throw new Error('Incomplete read');
    digest.update(chunk);
    onBytes(chunk.length);
  }
  return Array.from(digest.digest(), byte => byte.toString(16).padStart(2, '0')).join('');
}
