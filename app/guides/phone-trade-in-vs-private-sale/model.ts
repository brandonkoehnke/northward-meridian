export type Inputs={trade:string;sale:string;fee:string;fixed:string;hours:string;timeValue:string;failChance:string;fallback:string};
export const defaults:Inputs={"trade": "450", "sale": "600", "fee": "10", "fixed": "25", "hours": "2", "timeValue": "20", "failChance": "20", "fallback": "350"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const trade=n(input.trade);if(!valid(trade,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Confirmed trade-in cash or usable credit ($)");
  const sale=n(input.sale);if(!valid(sale,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Expected private-sale gross price ($)");
  const fee=n(input.fee);if(!valid(fee,0,100))return fail("Enter a valid value between 0 and 100: Marketplace/payment fee (%)");
  const fixed=n(input.fixed);if(!valid(fixed,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Shipping, packaging and other sale fees ($)");
  const hours=n(input.hours);if(!valid(hours,0,1000))return fail("Enter a valid value between 0 and 1000: Extra time to sell (hours)");
  const timeValue=n(input.timeValue);if(!valid(timeValue,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Optional value of time ($/hour)");
  const failChance=n(input.failChance);if(!valid(failChance,0,100))return fail("Enter a valid value between 0 and 100: Illustrative chance sale fails (%)");
  const fallback=n(input.fallback);if(!valid(fallback,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Net proceeds if sale fails, after extra expenses ($)");
  const net=sale*(1-fee/100)-fixed,weighted=net*(1-failChance/100)+fallback*failChance/100,adjusted=weighted-hours*timeValue,delta=adjusted-trade;
return {result:{net,weighted,adjusted,delta,status:Math.abs(delta)<0.005?'Equal modeled value':delta>0?'Private sale has higher modeled value':'Trade-in has higher modeled value'}};
}
