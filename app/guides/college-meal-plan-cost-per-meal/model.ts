export type Inputs={price:string;weeks:string;present:string;type:string;swipes:string;meals:string;dining:string;redeemed:string;alt:string;extra:string};
export const defaults:Inputs={"price": "2400", "weeks": "16", "present": "14", "type": "weekly", "swipes": "12", "meals": "10", "dining": "300", "redeemed": "250", "alt": "12", "extra": "250"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const price=n(input.price);if(!valid(price,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Plan price for term ($)");
  const weeks=n(input.weeks);if(!valid(weeks,1,60)||!Number.isInteger(weeks))return fail("Enter a valid value between 1 and 60 (whole number): Weeks in plan term");
  const present=n(input.present);if(!valid(present,0,60)||!Number.isInteger(present))return fail("Enter a valid value between 0 and 60 (whole number): Weeks actually on campus");
  const type=input.type;if(!["weekly", "term"].includes(type))return fail("Choose a valid option: Swipe allowance resets");
  const swipes=n(input.swipes);if(!valid(swipes,0,1000)||!Number.isInteger(swipes))return fail("Enter a valid value between 0 and 1000 (whole number): Swipes per reset period");
  const meals=n(input.meals);if(!valid(meals,0,50))return fail("Enter a valid value between 0 and 50: Desired campus meals per present week");
  const dining=n(input.dining);if(!valid(dining,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Dining dollars included ($)");
  const redeemed=n(input.redeemed);if(!valid(redeemed,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Dining dollars realistically used ($)");
  const alt=n(input.alt);if(!valid(alt,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Cost per equivalent meal without plan ($)");
  const extra=n(input.extra);if(!valid(extra,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Other equivalent dining-dollar purchases without plan ($)");
  if(present>weeks||redeemed>dining||redeemed>extra)return fail('Campus weeks cannot exceed term weeks; redeemed dining dollars must fit the allowance and comparable non-meal purchases.');
const available=type==='weekly'?swipes*weeks:swipes,desired=present*meals,used=type==='weekly'?present*Math.min(swipes,meals):Math.min(swipes,desired),unused=available-used,per=used>0?(price-redeemed)/used:'No used swipes',withPlan=price+(desired-used)*alt+extra-redeemed,without=desired*alt+extra,diff=withPlan-without;
return {result:{available,used,unused,per,withPlan,without,diff}};
}
