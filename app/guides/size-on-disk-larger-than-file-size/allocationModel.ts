export const allocationUnits = [512,1024,2048,4096,8192,16384,32768,65536,131072,262144,524288,1048576] as const;
export const allocationDefaults = "1\n4096\n4097\n0";
export function parseSizes(text: string) {
  if (text.length > 120000) return null;
  const lines = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (!lines.length || lines.length > 5000 || lines.some(s => !/^\d+$/.test(s))) return null;
  const sizes = lines.map(Number);
  return sizes.every(n => Number.isSafeInteger(n) && n >= 0) ? sizes : null;
}
export function compareAllocation(sizes: readonly number[], a: number, b: number) {
  if (!allocationUnits.some(n => n===a) || !allocationUnits.some(n => n===b)) return { error: "Select a supported allocation unit size." };
  if (!sizes.length || sizes.length > 5000 || sizes.some(n => !Number.isSafeInteger(n) || n<0)) return { error: "Enter 1–5,000 exact nonnegative whole byte counts, one per line, or select files." };
  let logical=0, allocatedA=0, allocatedB=0;
  for (const size of sizes) {
    logical += size; allocatedA += Math.ceil(size/a)*a; allocatedB += Math.ceil(size/b)*b;
    if (![logical,allocatedA,allocatedB].every(Number.isSafeInteger)) return { error: "Combined byte counts exceed the safe integer range; compare a smaller selection." };
  }
  return { result: { count:sizes.length, logical, allocatedA, allocatedB, slackA:allocatedA-logical, slackB:allocatedB-logical, difference:allocatedB-allocatedA, zeroCount:sizes.filter(n=>n===0).length } };
}
