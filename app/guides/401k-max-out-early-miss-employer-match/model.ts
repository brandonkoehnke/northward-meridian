export type Inputs =  { pay: string; checks: string; target: string; front: string; cap: string; match: string };
export const defaults: Inputs = {"pay": "100000", "checks": "20", "target": "20000", "front": "10", "cap": "5", "match": "100"};
const number = (s:string) => /^\d+(?:\.\d{1,8})?$/.test(s.trim()) ? Number(s) : NaN;
const integer = (s:string) => /^\d+$/.test(s.trim()) ? Number(s) : NaN;
const valid = (n:number,min=0,max=1e9) => Number.isFinite(n) && n >= min && n <= max;
const whole = (n:number,min=0,max=1e9) => Number.isSafeInteger(n) && n >= min && n <= max;
export function calculate(input: Inputs) {
  const pay=number(input.pay),checks=integer(input.checks),target=number(input.target),front=integer(input.front),cap=number(input.cap),rate=number(input.match);
  if(!valid(pay,0.01,1e7)||!whole(checks,1,366)||!valid(target,0,1e7)||!whole(front,1,checks)||!valid(cap,0,100)||!valid(rate,0,1000))return {error:"Enter valid positive pay, whole paycheck counts, and bounded nonnegative rates and deferrals."};
  const per=pay/checks;
  if(target/front>per+1e-8)return {error:"The front-loaded deferral exceeds gross eligible pay per paycheck. Reduce the target or use more checks."};
  const match=(n:number,paid:number)=>Math.min(n,paid*cap/100)*rate/100;
  const frontMatch=front*match(target/front,per),even=checks*match(target/checks,per),annual=match(target,pay);
  return {result:{frontPer:target/front,evenPer:target/checks,frontMatch,even,annual,gap:Math.max(0,even-frontMatch),frontTrueUp:Math.max(0,annual-frontMatch),evenTrueUp:Math.max(0,annual-even)}};
}
