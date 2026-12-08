export type Inputs = {a:string; b:string; c:string; w1:string; h1:string; w2:string; h2:string; margin:string};
export const defaults:Inputs={"a": "80", "b": "34", "c": "30", "w1": "32", "h1": "82", "w2": "36", "h2": "80", "margin": "1"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const [a,b,c,w1,h1,w2,h2,margin]=[input.a,input.b,input.c,input.w1,input.h1,input.w2,input.h2,input.margin].map(n);
  if(![a,b,c,w1,h1,w2,h2].every(x=>valid(x,0.01,1000))||!valid(margin,0,100)||2*margin>=Math.min(w1,h1,w2,h2))return fail('Use positive measured dimensions and an allowance smaller than half every opening.');
  const orientations=[[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]];
  const score=(p:number[],w:number,h:number)=>Math.min(w-p[0]-2*margin,h-p[1]-2*margin);
  const best1=Math.max(...orientations.map(p=>score(p,w1,h1))),best2=Math.max(...orientations.map(p=>score(p,w2,h2)));
  const ranked=orientations.map(p=>({p,room:Math.min(score(p,w1,h1),score(p,w2,h2))})).sort((x,y)=>y.room-x.room);
  const best=ranked[0],count=ranked.filter(x=>x.room>=-1e-9).length;
  return {result:{best1,best2,common:best.room,count,orientation:`${best.p[0]} in wide / ${best.p[1]} in high / ${best.p[2]} in along travel`,status:count?'Straight cross-section candidate only':'No common straight orientation meets allowance'}};
}
