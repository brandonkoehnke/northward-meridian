import {num,select,when,m,define,requireThat} from "../../../lib/foundations2/math.ts";
export {formatMetric,visibleField,fmt,type Inputs,type Field,type Result} from "../../../lib/foundations2/math.ts";
export const fields=[
 select('mode','Known flow quantity','velocity',[['velocity','Mean flow velocity'],['flow','Volumetric flow rate']]),
 select('factor','Darcy friction factor method','entered',[['entered','Enter Darcy friction factor'],['laminar','Fully developed laminar (64/Re)']]),
 num('length','Pipe length',10,0,1e7,{unit:'m'}),
 num('diameter','Internal pipe diameter',0.05,1e-6,1e4,{unit:'m'}),
 num('velocity','Mean flow velocity',2,0,1e4,{unit:'m/s',when:when('mode','velocity')}),
 num('flow','Volumetric flow rate',235.6194490192345,0,1e12,{unit:'L/min',when:when('mode','flow')}),
 num('density','Fluid density',1000,1e-6,1e6,{unit:'kg/m³'}),
 num('mu','Dynamic viscosity',0.001,1e-12,1e8,{unit:'Pa·s'}),
 num('f','Entered Darcy friction factor',0.02,1e-9,1e4,{when:when('factor','entered'),note:'Darcy factor, four times the Fanning factor; determine for the applicable flow conditions.'}),
 num('k','Sum of minor-loss coefficients',1,0,1e8,{note:'All coefficients must refer to the same mean pipe velocity.'})
];
export const {defaults,calculate}=define(fields,(n,i)=>{
 const g=9.80665,area=Math.PI*n.diameter**2/4,v=i.mode==='velocity'?n.velocity:n.flow/(60000*area),Re=n.density*v*n.diameter/n.mu;
 if(i.factor==='laminar')requireThat(Re<2300,'The laminar 64/Re model requires Re below 2300; use an independently determined Darcy factor for other regimes.');
 const f:number|string=i.factor==='entered'?n.f:v===0?'Undefined at rest':64/Re;
 const qdyn=n.density*v*v/2,major=i.factor==='laminar'?32*n.mu*n.length*v/(n.diameter**2):n.f*n.length/n.diameter*qdyn,minor=n.k*qdyn,total=major+minor;
 const regime=Re===0?'At rest':Re<2300?'Laminar range':Re<4000?'Transitional range':'Turbulent range';
 return {metrics:[m('Total pressure-equivalent loss',total,'Pa'),m('Total pressure-equivalent loss (kPa)',total/1000,'kPa'),m('Major friction loss',major,'Pa'),m('Minor fitting loss',minor,'Pa'),m('Total head loss',total/(n.density*g),'m'),m('Reynolds number',Re),m('Indicative flow regime',regime),m('Darcy friction factor',f),m('Mean flow velocity',v,'m/s'),m('Volumetric flow rate',area*v*60000,'L/min'),m('Hydraulic power dissipated',total*area*v,'W')],note:'The loss is dissipated mechanical energy per unit volume, not the total static pressure change when elevation or area changes. Use appropriate Darcy f and K values for the actual fluid and geometry. Laminar mode requires developed Newtonian flow in a straight circular pipe; no automatic turbulent or transition correlation. At rest head loss is zero; the laminar factor is undefined.'};
});
