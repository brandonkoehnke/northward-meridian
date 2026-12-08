export type Inputs={rental:string;rentalExtras:string;buy:string;buyExtras:string;maint:string;resale:string;sellFee:string;sellFixed:string;uses:string};
export const defaults:Inputs={"rental": "120", "rentalExtras": "40", "buy": "1000", "buyExtras": "100", "maint": "50", "resale": "650", "sellFee": "10", "sellFixed": "25", "uses": "4"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const rental=n(input.rental);if(!valid(rental,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Rental quote per project ($)");
  const rentalExtras=n(input.rentalExtras);if(!valid(rentalExtras,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Rental shipping, waiver and other charges per project ($)");
  const buy=n(input.buy);if(!valid(buy,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Purchase price including tax ($)");
  const buyExtras=n(input.buyExtras);if(!valid(buyExtras,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Purchase accessories and shipping ($)");
  const maint=n(input.maint);if(!valid(maint,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Ownership maintenance during horizon ($)");
  const resale=n(input.resale);if(!valid(resale,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Expected resale gross proceeds at end ($)");
  const sellFee=n(input.sellFee);if(!valid(sellFee,0,100))return fail("Enter a valid value between 0 and 100: Resale fee (%)");
  const sellFixed=n(input.sellFixed);if(!valid(sellFixed,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Resale shipping and fixed costs ($)");
  const uses=n(input.uses);if(!valid(uses,1,1000)||!Number.isInteger(uses))return fail("Enter a valid value between 1 and 1000 (whole number): Number of equivalent projects");
  const per=rental+rentalExtras,rentTotal=per*uses,resaleNet=resale*(1-sellFee/100)-sellFixed,own=buy+buyExtras+maint-resaleNet,difference=rentTotal-own,threshold=per>0?Math.max(1,Math.floor(own/per+1e-9)+1):own<0?1:'No positive crossover';return {result:{rentTotal,resaleNet,own,difference,threshold}};
}
