export const FAT32_MAX_BYTES = 4294967295;
export type SizeInputs = { largest: string; total: string; free: string };
export const sizeDefaults: SizeInputs = { largest: "5000000000", total: "6000000000", free: "16000000000" };
const parse = (s: string) => /^\d+$/.test(s.trim()) ? Number(s) : NaN;
export function checkSize(input: SizeInputs) {
  const largest = parse(input.largest), total = parse(input.total), free = input.free.trim() === "" ? null : parse(input.free);
  if (![largest, total, ...(free === null ? [] : [free])].every(n => Number.isSafeInteger(n) && n >= 0)) return { error: "Enter exact nonnegative whole byte counts within the safe integer range. Free space may be blank." };
  if (total < largest) return { error: "The total cannot be smaller than the largest individual file." };
  return { result: { largest, total, free, overLimit: largest > FAT32_MAX_BYTES, overBy: Math.max(0, largest - FAT32_MAX_BYTES), spaceShort: free === null ? null : Math.max(0, total - free) } };
}
export function summarizeSizes(sizes: readonly number[]) {
  if (sizes.length === 0 || sizes.length > 5000 || !sizes.every(n => Number.isSafeInteger(n) && n >= 0)) return null;
  const total = sizes.reduce((sum, size) => sum + size, 0);
  if (!Number.isSafeInteger(total)) return null;
  return { largest: Math.max(...sizes), total, count: sizes.length, oversized: sizes.filter(size => size > FAT32_MAX_BYTES).length };
}
