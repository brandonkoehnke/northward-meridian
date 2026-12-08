export type Inputs={invoice:string;discount:string;early:string;net:string;cash:string;buffer:string;cashYield:string;apr:string;fee:string;borrow:string};
export const defaults:Inputs={"invoice": "10000", "discount": "2", "early": "10", "net": "30", "cash": "12000", "buffer": "3000", "cashYield": "4", "apr": "8", "fee": "0", "borrow": "yes"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const invoice=n(input.invoice);if(!valid(invoice,0.01,1000000000.0))return fail("Enter a valid value between 0.01 and 1000000000.0: Invoice amount ($)");
  const discount=n(input.discount);if(!valid(discount,0,50))return fail("Enter a valid value between 0 and 50: Discount on invoice (%)");
  const early=n(input.early);if(!valid(early,0,365)||!Number.isInteger(early))return fail("Enter a valid value between 0 and 365 (whole number): Early payment day");
  const net=n(input.net);if(!valid(net,1,365)||!Number.isInteger(net))return fail("Enter a valid value between 1 and 365 (whole number): Normal due day");
  const cash=n(input.cash);if(!valid(cash,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Available cash before payment ($)");
  const buffer=n(input.buffer);if(!valid(buffer,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Required cash buffer ($)");
  const cashYield=n(input.cashYield);if(!valid(cashYield,0,100))return fail("Enter a valid value between 0 and 100: Annual cash yield forgone (%)");
  const apr=n(input.apr);if(!valid(apr,0,100))return fail("Enter a valid value between 0 and 100: Annual short-term borrowing rate (%)");
  const fee=n(input.fee);if(!valid(fee,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Additional borrowing fee ($)");
  const borrow=input.borrow;if(!["yes", "no"].includes(borrow))return fail("Choose a valid option: Short-term borrowing actually available?");
  if(net<=early)return fail('Normal due day must be after early payment day.');
const days=net-early,saving=invoice*discount/100,pay=invoice-saving,rate=saving/pay*365/days*100;
const cashAvailable=Math.max(0,cash-buffer),cashUsed=Math.min(pay,cashAvailable),shortfall=pay-cashUsed,cost=cashUsed*cashYield/100*days/365+shortfall*apr/100*days/365+(shortfall>0?fee:0),advantage=saving-cost;
const status=shortfall>0&&borrow==='no'?'Funding unconfirmed; early payment not funded in this scenario':shortfall>0?'Borrowing required to preserve entered buffer':'Entered cash buffer preserved without borrowing';
return {result:{saving,pay,days,rate,shortfall,cost,advantage,status}};
}
