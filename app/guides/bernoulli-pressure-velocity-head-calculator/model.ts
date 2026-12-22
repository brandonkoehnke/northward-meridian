import {num,select,when,m,define,requireThat,fmt} from "../../../lib/foundations2/math.ts";
export {formatMetric,visibleField,fmt,type Inputs,type Field,type Result} from "../../../lib/foundations2/math.ts";
export const fields=[
 select('mode','Solve at point 2','pressure',[['pressure','Pressure from known speeds and heights'],['velocity','Speed from known pressures and heights'],['elevation','Elevation from known pressures and speeds'],['continuity','Pressure and speed using circular areas']]),
 select('basis','Pressure reference','gauge',[['gauge','Gauge pressure'],['absolute','Absolute pressure']]),
 num('density','Fluid density',1000,1e-6,1e6,{unit:'kg/m³'}),
 num('p1','Point 1 pressure',100,-1e8,1e8,{unit:'kPa'}),
 num('v1','Point 1 speed',1,0,1e5,{unit:'m/s'}),
 num('z1','Point 1 elevation',0,-1e7,1e7,{unit:'m'}),
 num('p2','Point 2 pressure',96,-1e8,1e8,{unit:'kPa',when:when('mode','velocity','elevation')}),
 num('v2','Point 2 speed',3,0,1e5,{unit:'m/s',when:when('mode','pressure','elevation')}),
 num('z2','Point 2 elevation',0,-1e7,1e7,{unit:'m',when:when('mode','pressure','velocity','continuity')}),
 num('d1','Point 1 pipe diameter',0.06,1e-6,1e4,{unit:'m',when:when('mode','continuity')}),
 num('d2','Point 2 pipe diameter',0.03,1e-6,1e4,{unit:'m',when:when('mode','continuity')})
];
export const {defaults,calculate}=define(fields,(n,i)=>{
 const g=9.80665,rho=n.density,p1=n.p1*1000,v1=n.v1,z1=n.z1;let p2=n.p2*1000,v2=n.v2,z2=n.z2;
 if(i.basis==='absolute')requireThat(p1>=0&&(!['velocity','elevation'].includes(i.mode)||p2>=0),'Absolute pressure cannot be negative.');
 if(i.mode==='continuity')v2=v1*(n.d1/n.d2)**2;
 if(i.mode==='pressure'||i.mode==='continuity')p2=p1+rho*(v1-v2)*(v1+v2)/2+rho*g*(z1-z2);
 else if(i.mode==='velocity'){const squared=v1**2+2*(p1-p2)/rho+2*g*(z1-z2);requireThat(squared>=0,'No real point 2 speed under the ideal energy equation (negative squared speed).');v2=Math.sqrt(squared);}
 else z2=z1+((p1-p2)/rho+(v1-v2)*(v1+v2)/2)/g;
 if(i.basis==='absolute')requireThat(p2>=0,'Calculated absolute pressure is negative; ideal scenario is not physically admissible.');
 const terms=(p:number,v:number,z:number)=>[p/1000,rho*v**2/2000,rho*g*z/1000,(p+rho*v**2/2+rho*g*z)/1000];
 const metrics=[m('Point 2 pressure',p2/1000,'kPa'),m('Point 2 speed',v2,'m/s'),m('Point 2 elevation',z2,'m'),m('Pressure change (point 2 minus 1)',(p2-p1)/1000,'kPa'),m('Point 1 total head',p1/(rho*g)+v1**2/(2*g)+z1,'m'),m('Point 2 total head',p2/(rho*g)+v2**2/(2*g)+z2,'m')];
 if(i.mode==='continuity')metrics.push(m('Conserved volumetric flow',Math.PI*n.d1**2/4*v1*60000,'L/min'));
 return {metrics,table:{title:'Mechanical energy terms (kPa equivalent)',headers:['Point','Pressure','Kinetic','Elevation','Total'],rows:[['1',...terms(p1,v1,z1).map(fmt)],['2',...terms(p2,v2,z2).map(fmt)]]},note:'Steady incompressible frictionless flow along a streamline, fixed gravity 9.80665 m/s². Use the same pressure and elevation references at both points. A negative gauge pressure is not proof of feasible suction; vapor pressure, losses and pump work are not evaluated. Continuity is enforced only in the circular-area mode.'};
});
