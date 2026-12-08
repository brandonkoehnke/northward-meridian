export type Inputs={free:string;unit:string;archive:string;reserve:string};
export const defaults:Inputs={free:"30000",unit:"4096",archive:"2000",reserve:"10000"};
export const exampleSizes="1\n4096\n4097";
export function parseSizes(s:string){const lines=s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(!lines.length||lines.length>200000||lines.some(x=>!/^\d+$/.test(x)))return null;const sizes=lines.map(Number);return sizes.every(n=>Number.isSafeInteger(n)&&n>=0)?sizes:null;}
export function calculate(input:Inputs,sizes:number[]|null){
  const val=(s:string)=>/^\d+$/.test(s.trim())?Number(s):NaN;
  const free=val(input.free),unit=val(input.unit),archive=val(input.archive),reserve=val(input.reserve);
  if(![free,archive,reserve].every(n=>Number.isSafeInteger(n)&&n>=0)||!Number.isSafeInteger(unit)||unit<1||unit>1048576)return {error:"Enter nonnegative whole bytes and an allocation unit from 1 to 1,048,576 bytes."};
  if(!sizes||sizes.length>200000||sizes.some(n=>!Number.isSafeInteger(n)||n<0))return {error:"Enter valid whole file byte counts, one per line, or choose a supported ZIP."};
  let logicalBig=BigInt(0),allocatedBig=BigInt(0);const u=BigInt(unit),one=BigInt(1),max=BigInt(Number.MAX_SAFE_INTEGER);
  for(const s of sizes){const b=BigInt(s);logicalBig+=b;allocatedBig+=((b+u-one)/u)*u;if(logicalBig>max||allocatedBig>max)return {error:"Total exceeds the supported exact integer range."};}
  const requiredBig=allocatedBig+BigInt(archive)+BigInt(reserve);if(requiredBig>max)return {error:"Total exceeds the supported exact integer range."};
  const logical=Number(logicalBig),allocated=Number(allocatedBig),required=Number(requiredBig);
  return {result:{count:sizes.length,logical,allocated,archive,reserve,required,margin:free-required,shortfall:Math.max(0,required-free)}};
}
