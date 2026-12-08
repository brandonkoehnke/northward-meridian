export type Inputs={limit:string;reserve:string};
export const defaults:Inputs={limit:"200",reserve:"20"};
export const exampleSizes="57\n58";
export function parseSizes(s:string){const lines=s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(!lines.length||lines.length>5000||lines.some(x=>!/^\d+$/.test(x)))return null;const sizes=lines.map(Number);return sizes.every(n=>Number.isSafeInteger(n)&&n>=0)?sizes:null;}
export function calculate(input:Inputs,sizes:number[]|null){
  const val=(s:string)=>/^\d+$/.test(s.trim())?Number(s):NaN;
  const limit=val(input.limit),reserve=val(input.reserve);
  if(!Number.isSafeInteger(limit)||limit<1||!Number.isSafeInteger(reserve)||reserve<0)return {error:"Enter a positive message limit and nonnegative reserve in whole bytes."};
  if(!sizes||sizes.length<1||sizes.length>5000||sizes.some(n=>!Number.isSafeInteger(n)||n<0))return {error:"Enter 1–5,000 valid whole byte counts or select files."};
  let rawBig=BigInt(0),encodedBig=BigInt(0),crlfBig=BigInt(0);const max=BigInt(Number.MAX_SAFE_INTEGER);
  for(const s of sizes){const b=BigInt(s),chars=BigInt(4)*((b+BigInt(2))/BigInt(3));rawBig+=b;encodedBig+=chars;crlfBig+=BigInt(2)*((chars+BigInt(75))/BigInt(76));if(rawBig>max||encodedBig>max||crlfBig>max)return {error:"Total exceeds the supported exact integer range."};}
  const totalBig=encodedBig+crlfBig+BigInt(reserve);if(totalBig>max)return {error:"Total exceeds the supported exact integer range."};
  const raw=Number(rawBig),encoded=Number(encodedBig),crlf=Number(crlfBig),total=Number(totalBig);
  return {result:{count:sizes.length,raw,encoded,crlf,reserve,total,margin:limit-total,shortfall:Math.max(0,total-limit)}};
}
