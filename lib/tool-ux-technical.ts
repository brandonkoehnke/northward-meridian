import { calculate as i2c, type Inputs as I2C } from '../app/guides/i2c-pull-up-resistor-range-checker/model.ts';
import { calculate as led, type Inputs as LED } from '../app/guides/led-series-resistor-tolerance-check/model.ts';
import { calculate as uart, type Inputs as UART } from '../app/guides/uart-baud-rate-clock-tolerance-checker/model.ts';
import { calculate as ups, type Inputs as UPS } from '../app/guides/ups-watts-va-capacity-check/model.ts';
import { planPhoto, type PhotoOptions } from './utilities/photo.ts';

export function i2cDetails(input:I2C) {
 const r=i2c(input).result;if(!r)return null;
 const values=[1000,1500,2200,3300,4700,6800,10000,Number(input.r1)];
 const rows=[...new Set(values)].sort((a,b)=>a-b).map(n=>({n,result:i2c({...input,r1:String(n)}).result}));
 return {r,capCeiling:Number(input.rise)*1000/(0.8473*r.high),rows};
}
export function ledDetails(input:LED) {
 const r=led(input).result;if(!r)return null;
 const drop=Math.max(0,Number(input.vsMax)-Number(input.vfMin));
 const powerFloor=drop**2/(Number(input.power)*(1-Number(input.tol)/100));
 const floor=Math.max(r.minNom,powerFloor);
 const values=[100,150,180,220,270,330,470,680,1000,Number(input.r)];
 const rows=[...new Set(values)].sort((a,b)=>a-b).map(n=>({n,result:led({...input,r:String(n)}).result}));
 return {r,powerFloor,floor,rows};
}
export function uartDetails(input:UART) {
 const r=uart(input).result;if(!r)return null;
 const rows=[...new Set([0,.5,1,2,5,Number(input.txTol)])].sort((a,b)=>a-b).map(n=>({n,result:uart({...input,txTol:String(n)}).result}));
 return {r,rows};
}
export function upsDetails(input:UPS) {
 const r=ups(input).result;if(!r)return null;
 const w=Number(input.ratingW)-r.watts,va=Number(input.ratingVA)-r.va;
 const factor=1+Number(input.headroom)/100;
 const marginW=Number(input.ratingW)/factor-r.watts,marginVA=Number(input.ratingVA)/factor-r.va;
 const pf=Number(input.pf2);
 return {r,w,va,marginW,marginVA,pf,additional:Math.max(0,Math.min(w,va*pf)),additionalWithMargin:Math.max(0,Math.min(marginW,marginVA*pf)),withinMargin:marginW>=-1e-9&&marginVA>=-1e-9};
}
export function photoTarget(o:PhotoOptions) {
 const r=planPhoto(o),ppi=Number(r.summary.ppi),factor=ppi/o.targetPpi;
 return {width:o.printWidth*factor,height:o.printHeight*factor,ppi};
}
export function opAmpGeometry(vp:number,vn:number,vi0:number,vi1:number,vo0:number,vo1:number,g:number) {
 if(![vp,vn,vi0,vi1,vo0,vo1,g].every(Number.isFinite)||vp<=vn||vi0>vi1||vo0>vo1||g<1)return null;
 const idealLow=g===1?vi0:vn+g*(vi0-vn),idealHigh=g===1?vi1:vn+g*(vi1-vn);
 const values={supply:vp-vn,idealLow,idealHigh,inputLower:vi0-vn,inputUpper:vp-vi1,outputLower:vo0-vn,outputUpper:vp-vo1};
 return Object.values(values).every(Number.isFinite)?values:null;
}
