export type Inputs = {pass:string; a:string; ar:string; b:string; br:string; c:string; cr:string; extras:string};
export const defaults:Inputs={"pass": "80", "a": "35", "ar": "0", "b": "35", "br": "0", "c": "30", "cr": "0", "extras": "20"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const [pass,a,ar,b,br,c,cr,extras]=[input.pass,input.a,input.ar,input.b,input.br,input.c,input.cr,input.extras].map(n);
  if(![pass,a,b,c,extras].every(x=>valid(x,0,1e6))||!valid(ar,0,a)||!valid(br,0,b)||!valid(cr,0,c))return fail('Enter nonnegative actual quotes; residual admission with the pass cannot exceed each corresponding without-pass admission.');
  const without=a+b+c+extras,withPass=pass+ar+br+cr+extras,covered=a-ar+b-br+c-cr,saving=without-withPass;
  return {result:{without,withPass,covered,saving,breakEven:Math.max(0,pass-covered),status:saving>0.005?'Pass scenario has lower entered cost':saving<-.005?'Pay-as-you-go scenario has lower entered cost':'Entered costs are effectively equal'}};
}
