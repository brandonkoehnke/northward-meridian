export type Inputs={costA:string;giftA:string;renewA:string;workA:string;loanA:string;costB:string;giftB:string;renewB:string;workB:string;loanB:string;years:string;growth:string};
export const defaults:Inputs={"costA": "40000", "giftA": "20000", "renewA": "15000", "workA": "2000", "loanA": "5500", "costB": "34000", "giftB": "14000", "renewB": "14000", "workB": "0", "loanB": "5500", "years": "4", "growth": "0"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const costA=n(input.costA);if(!valid(costA,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: School A all-in annual attendance cost ($)");
  const giftA=n(input.giftA);if(!valid(giftA,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: School A first-year grants/scholarships ($)");
  const renewA=n(input.renewA);if(!valid(renewA,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: School A annual gift aid after first year ($)");
  const workA=n(input.workA);if(!valid(workA,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: School A offered work-study ($)");
  const loanA=n(input.loanA);if(!valid(loanA,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: School A offered first-year loans ($)");
  const costB=n(input.costB);if(!valid(costB,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: School B all-in annual attendance cost ($)");
  const giftB=n(input.giftB);if(!valid(giftB,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: School B first-year grants/scholarships ($)");
  const renewB=n(input.renewB);if(!valid(renewB,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: School B annual gift aid after first year ($)");
  const workB=n(input.workB);if(!valid(workB,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: School B offered work-study ($)");
  const loanB=n(input.loanB);if(!valid(loanB,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: School B offered first-year loans ($)");
  const years=n(input.years);if(!valid(years,1,12)||!Number.isInteger(years))return fail("Enter a valid value between 1 and 12 (whole number): Years of attendance");
  const growth=n(input.growth);if(!valid(growth,0,25))return fail("Enter a valid value between 0 and 25: Illustrative annual cost increase (%)");
  if(giftA>costA||giftB>costB)return fail('First-year gift aid cannot exceed entered attendance cost in this model. Confirm any excess aid separately.');
const netA=costA-giftA,netB=costB-giftB,gapA=Math.max(0,netA-loanA),gapB=Math.max(0,netB-loanB);
let totalA=netA,totalB=netB;for(let year=1;year<years;year++){totalA+=Math.max(0,costA*(1+growth/100)**year-renewA);totalB+=Math.max(0,costB*(1+growth/100)**year-renewB);}
return {result:{netA,netB,gapA,gapB,workA,workB,totalA,totalB,diff:totalA-totalB}};
}
