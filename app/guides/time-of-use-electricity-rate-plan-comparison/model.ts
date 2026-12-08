export type Inputs =  { peak: string; mid: string; off: string; flat: string; flatFee: string; peakRate: string; midRate: string; offRate: string; touFee: string; shift: string };
export const defaults: Inputs = {"peak": "300", "mid": "200", "off": "500", "flat": "0.20", "flatFee": "10", "peakRate": "0.35", "midRate": "0.20", "offRate": "0.10", "touFee": "15", "shift": "100"};
const number = (s:string) => /^\d+(?:\.\d{1,8})?$/.test(s.trim()) ? Number(s) : NaN;
const valid = (n:number,min=0,max=1e9) => Number.isFinite(n) && n >= min && n <= max;
export function calculate(input: Inputs) {
  const [peak,mid,off,flat,flatFee,pr,mr,or,touFee,shift]=[input.peak,input.mid,input.off,input.flat,input.flatFee,input.peakRate,input.midRate,input.offRate,input.touFee,input.shift].map(number);
  if(![peak,mid,off,flatFee,touFee,shift].every(x=>valid(x,0,1e7))||![flat,pr,mr,or].every(x=>valid(x,0,100))||shift>peak||pr<or||(mid>0&&(mr<or||mr>pr)))return {error:"Enter nonnegative usage and ordered rates, with shifted usage no greater than peak usage."};
  const total=peak+mid+off,flatCost=total*flat+flatFee,tou=peak*pr+mid*mr+off*or+touFee,delta=pr-or,after=tou-shift*delta;
  const needed=tou<=flatCost?0:delta>0?(tou-flatCost)/delta:null;
  return {result:{total,flatCost,tou,initialSaving:flatCost-tou,after,shiftSaving:shift*delta,afterSaving:flatCost-after,needed:needed!==null&&needed<=peak+1e-8?needed:null}};
}
