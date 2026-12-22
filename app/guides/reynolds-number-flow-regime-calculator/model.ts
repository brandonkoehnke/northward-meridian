import {num,select,when,m,define} from "../../../lib/foundations2/math.ts";
export {formatMetric,visibleField,fmt,type Inputs,type Field,type Result} from "../../../lib/foundations2/math.ts";
export const fields=[
 select('mode','Known flow quantity','velocity',[['velocity','Mean flow velocity'],['flow','Volumetric flow rate']]),
 num('diameter','Internal pipe diameter',0.05,1e-6,1e4,{unit:'m'}),
 num('velocity','Mean flow velocity',0.2,0,1e4,{unit:'m/s',when:when('mode','velocity')}),
 num('flow','Volumetric flow rate',23.56194490192345,0,1e12,{unit:'L/min',when:when('mode','flow')}),
 select('viscosity','Viscosity basis','dynamic',[['dynamic','Dynamic viscosity and density'],['kinematic','Kinematic viscosity']]),
 num('density','Fluid density',1000,1e-6,1e6,{unit:'kg/m³',when:when('viscosity','dynamic')}),
 num('mu','Dynamic viscosity',0.001,1e-12,1e8,{unit:'Pa·s',when:when('viscosity','dynamic')}),
 num('nu','Kinematic viscosity',1e-6,1e-15,1e8,{unit:'m²/s',when:when('viscosity','kinematic')})
];
export const {defaults,calculate}=define(fields,(n,i)=>{
 const area=Math.PI*n.diameter**2/4,velocity=i.mode==='velocity'?n.velocity:n.flow/(60000*area),nu=i.viscosity==='dynamic'?n.mu/n.density:n.nu,Re=velocity*n.diameter/nu;
 const regime=Re===0?'At rest':Re<2300?'Laminar range':Re<4000?'Transitional range':'Turbulent range';
 return {metrics:[m('Reynolds number',Re),m('Indicative flow regime',regime),m('Mean flow velocity',velocity,'m/s'),m('Volumetric flow rate',velocity*area*60000,'L/min'),m('Internal flow area',area,'m²'),m('Kinematic viscosity',nu,'m²/s')],note:'For steady Newtonian flow in a circular pipe, use approximately Re < 2300, 2300 to below 4000, and ≥ 4000 as descriptive laminar, transitional and turbulent ranges. These boundaries are conventions, not proof of developed flow or actual regime.'};
});
