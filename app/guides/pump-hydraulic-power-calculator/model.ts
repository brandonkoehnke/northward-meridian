import {num,select,when,m,define} from "../../../lib/foundations2/math.ts";
export {formatMetric,visibleField,fmt,type Inputs,type Field,type Result} from "../../../lib/foundations2/math.ts";
export const fields=[
 select('basis','Known pump duty quantity','pressure',[['pressure','Total pressure-equivalent rise'],['head','Total pump head']]),
 num('flow','Volumetric flow rate',0.01,1e-12,1e8,{unit:'m³/s'}),
 num('density','Fluid density',1000,1e-6,1e6,{unit:'kg/m³'}),
 num('pressure','Total pressure-equivalent rise',100,1e-9,1e8,{unit:'kPa',when:when('basis','pressure')}),
 num('head','Total pump head',10,1e-9,1e7,{unit:'m',when:when('basis','head')}),
 num('pump','Pump efficiency',80,0.0001,100,{unit:'%'}),
 select('motorMode','Electrical input estimate','yes',[['yes','Include separate motor efficiency'],['no','Hydraulic and shaft power only']]),
 num('motor','Motor efficiency',90,0.0001,100,{unit:'%',when:when('motorMode','yes')})
];
export const {defaults,calculate}=define(fields,(n,i)=>{
 const g=9.80665,rhog=n.density*g,pressure=i.basis==='pressure'?n.pressure*1000:rhog*n.head,head=pressure/rhog,hydraulic=n.flow*pressure,shaft=hydraulic/(n.pump/100),hp=550*.3048*4.4482216152605;
 const metrics=[m('Hydraulic power',hydraulic,'W'),m('Pump shaft input power',shaft,'W'),m('Pump shaft input power (hp)',shaft/hp,'hp'),m('Total pump head',head,'m'),m('Total pressure-equivalent rise',pressure/1000,'kPa'),m('Volumetric flow rate',n.flow*60000,'L/min'),m('Modeled pump losses',shaft-hydraulic,'W')];
 if(i.motorMode==='yes'){const electrical=shaft/(n.motor/100);metrics.push(m('Estimated motor electrical input',electrical,'W'),m('Modeled motor losses',electrical-shaft,'W'),m('Combined pump and motor efficiency',n.pump*n.motor/100,'%'));}
 return {metrics,note:'Positive steady duty point with entered efficiencies for that point. Total pump head includes pressure, velocity and elevation energy changes; static pressure rise alone is equivalent only if elevation and velocity terms cancel. Direct coupling, no separate drive losses. No shutoff or zero-flow prediction, pump curve, NPSH, cavitation, pressure rating or motor selection.'};
});
