import {num,text,m,define,list,sum,fmt,requireThat} from "../../../lib/foundations2/math.ts";
export {formatMetric,visibleField,fmt,type Inputs,type Field,type Result} from "../../../lib/foundations2/math.ts";
export const fields=[
 num('area','Common layer area',2,1e-9,1e9,{unit:'m²'}),
 text('thickness','Layer thicknesses','0.1','Enter 1–20 thicknesses in metres; order from side 1 to side 2.'),
 text('conductivity','Layer thermal conductivities','0.05','Enter the matching positive conductivities in W/(m·K), same order.'),
 num('t1','Side 1 surface temperature',30,-273.15,1e5,{unit:'°C'}),
 num('t2','Side 2 surface temperature',10,-273.15,1e5,{unit:'°C'})
];
export const {defaults,calculate}=define(fields,(n,i)=>{
 const ls=list(i.thickness,20),ks=list(i.conductivity,20);requireThat(ls.length===ks.length,'Enter exactly one conductivity for each thickness.');
 requireThat(ls.every(v=>v>=1e-9&&v<=1e6)&&ks.every(v=>v>=1e-9&&v<=1e6),'Thickness and conductivity must each be between 1e-9 and 1e6 in their indicated SI units.');
 const rArea=ls.map((l,j)=>l/ks[j]),totalArea=sum(rArea),total=totalArea/n.area,dt=n.t1-n.t2,flux=dt/totalArea,rate=flux*n.area;
 let prior=n.t1;const rows=rArea.map((r,j)=>{const next=j===rArea.length-1?n.t2:n.t1-dt*(sum(rArea.slice(0,j+1))/totalArea);const row=[String(j+1),fmt(r),fmt(r/n.area),fmt(prior),fmt(next),fmt(flux*r)];prior=next;return row;});
 return {metrics:[m('Total thermal resistance',total,'K/W'),m('Area-normalized resistance',totalArea,'m²·K/W'),m('Conduction-only U-value',1/totalArea,'W/(m²·K)'),m('Signed heat transfer rate',rate,'W'),m('Signed heat flux',flux,'W/m²'),m('Heat flow direction',rate>0?'Side 1 to side 2':rate<0?'Side 2 to side 1':'No net conduction')],table:{title:'Layer resistances and interface temperatures',headers:['Layer','R-area (m²·K/W)','R (K/W)','Entry (°C)','Exit (°C)','Signed drop (K)'],rows},note:'Surface temperatures are imposed; all layers have the same area and steady one-dimensional conduction. No air films, contact resistance, thermal bridges, moisture, radiation or whole-assembly code R-value.'};
});
