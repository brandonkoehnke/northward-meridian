import {num,select,when,m,define,fmt} from "../../../lib/foundations2/math.ts";
export {formatMetric,visibleField,fmt,type Inputs,type Field,type Result} from "../../../lib/foundations2/math.ts";
export const fields=[
 select('case','Support and loading','simple-point',[['simple-point','Simply supported, center point load'],['simple-udl','Simply supported, full-span uniform load'],['cantilever-point','Cantilever, tip point load'],['cantilever-udl','Cantilever, full-span uniform load']]),
 num('length','Span',2,1e-6,1e6,{unit:'m'}),num('modulus',"Young's modulus",200,1e-6,1e6,{unit:'GPa'}),num('inertia','Area moment of inertia',1e6,1e-6,1e15,{unit:'mm⁴',note:'About the bending axis, not mass inertia.'}),num('c','Extreme fiber distance',50,1e-6,1e9,{unit:'mm'}),
 num('point','Downward point load',1000,0,1e12,{unit:'N',when:when('case','simple-point','cantilever-point')}),num('udl','Downward distributed load',1000,0,1e12,{unit:'N/m',when:when('case','simple-udl','cantilever-udl')})];
export const {defaults,calculate}=define(fields,(n,i)=>{
 const L=n.length,EI=n.modulus*1e9*n.inertia*1e-12,simple=i.case.startsWith('simple'),point=i.case.endsWith('point'),P=point?n.point:n.udl*L,w=point?0:n.udl;
 const moment=simple?(point?P*L/4:w*L*L/8):(point?P*L:w*L*L/2);
 // Use normalized span coordinates to avoid cancellation near either support.
 const deflection=(u:number)=>{const v=Math.min(u,1-u);return simple?(point?P*L**3*v*(3-4*v*v)/(48*EI):w*L**4*v*(1-v)*(1+v-v*v)/(24*EI)):(point?P*L**3*u*u*(3-u)/(6*EI):w*L**4*u*u*(6-4*u+u*u)/(24*EI));};
 const peak=deflection(simple ? .5 : 1),stress=moment*(n.c/1000)/(n.inertia*1e-12)/1e6;
 const points=Array.from({length:9},(_,j):[number,number]=>[L*j/8,deflection(j/8)*1000]);
 return {metrics:[m('Maximum deflection',peak*1000,'mm'),m('Maximum bending stress magnitude',stress,'MPa'),m('Maximum moment magnitude',moment,'N·m'),m('Left upward reaction',simple?P/2:P,'N'),m('Right upward reaction',simple?P/2:0,'N'),m('Fixed-end reaction moment magnitude',simple?0:moment,'N·m')],note:(simple?'Maximum deflection at midspan. ':'Maximum deflection at the free end; right reaction is zero. ')+(peak/L>.05?'Deflection exceeds 5% of span; small-deflection assumptions may be unsuitable. ':'')+'Downward deflection shown as positive. Ideal elastic prismatic beam only; not a safe load or a structural approval.',plot:{title:'Elastic deflection along span',xLabel:'Position (m)',yLabel:'Downward deflection (mm)',series:[{name:'Calculated deflection',points}]},table:{title:'Deflection at nine span positions',headers:['Position (m)','Downward deflection (mm)'],rows:points.map(([x,y])=>[fmt(x),fmt(y)])}};
});
