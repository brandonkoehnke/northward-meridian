export type Inputs = {bagOut:string; bagBack:string; bagOther:string; shipOut:string; shipBack:string; packing:string; buffer:string; eta:string; reserve:string};
export const defaults:Inputs={"bagOut": "45", "bagBack": "45", "bagOther": "0", "shipOut": "35", "shipBack": "35", "packing": "10", "buffer": "7", "eta": "5", "reserve": "1"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const [bagOut,bagBack,bagOther,shipOut,shipBack,packing,buffer,eta,reserve]=[input.bagOut,input.bagBack,input.bagOther,input.shipOut,input.shipBack,input.packing,input.buffer,input.eta,input.reserve].map(n);
  if(![bagOut,bagBack,bagOther,shipOut,shipBack,packing].every(x=>valid(x,0,1e6))||![buffer,eta,reserve].every(x=>valid(x,0,365)))return fail('Enter nonnegative quotes, transit estimate and timing buffer.');
  const bag=bagOut+bagBack+bagOther,ship=shipOut+shipBack+packing,saving=bag-ship,margin=buffer-eta-reserve;
  return {result:{bag,ship,saving,shipBudget:bag,margin,costStatus:saving>0.005?'Shipping quote is lower':saving<-.005?'Checked bag quote is lower':'Entered costs are effectively equal',timeStatus:margin<0?'Outbound shipping misses the entered timing budget':'Outbound quote fits entered timing budget; not a delivery guarantee'}};
}
