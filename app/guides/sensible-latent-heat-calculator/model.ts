import {num,select,when,m,define} from "../../../lib/foundations2/math.ts";
export {formatMetric,visibleField,fmt,type Inputs,type Field,type Result} from "../../../lib/foundations2/math.ts";
export const fields=[
 select('mode','Heat transfer mode','sensible',[['sensible','Sensible heat (temperature change)'],['latent','Latent heat (phase change)']]),
 num('mass','Material mass',2,1e-9,1e9,{unit:'kg'}),
 num('c','Specific heat capacity',4180,1e-9,1e8,{unit:'J/(kg·K)',when:when('mode','sensible')}),
 num('dt','Signed temperature change',10,-1e5,1e5,{unit:'K or °C difference',note:'Final minus initial temperature; negative for cooling.',when:when('mode','sensible')}),
 num('latent','Latent heat magnitude',333,1e-9,1e8,{unit:'kJ/kg',when:when('mode','latent')}),
 select('direction','Phase-change energy direction','add',[['add','Energy added (melting or vaporization)'],['remove','Energy removed (freezing or condensation)']],when('mode','latent')),
 select('duration','Estimate duration','yes',[['yes','Use constant net thermal power'],['no','Energy only']]),
 num('power','Net thermal power magnitude',1000,1e-9,1e12,{unit:'W',when:when('duration','yes'),note:'Useful heat transfer into or out of the material, not nameplate input power.'})
];
export const {defaults,calculate}=define(fields,(n,i)=>{
 const energy=i.mode==='sensible'?n.mass*n.c*n.dt:n.mass*n.latent*1000*(i.direction==='add'?1:-1);
 const metrics=[m('Signed heat transfer',energy,'J'),m('Signed heat transfer (kJ)',energy/1000,'kJ'),m('Energy magnitude',Math.abs(energy)/3.6e6,'kWh'),m('Energy direction',energy>0?'Into material':energy<0?'Out of material':'No net heat transfer')];
 if(i.duration==='yes'){const seconds=Math.abs(energy)/n.power;metrics.push(m('Ideal duration',seconds,'s'),m('Ideal duration (minutes)',seconds/60,'min'));}
 return {metrics,note:'Positive energy enters the material; negative leaves it. Duration uses the absolute heat transfer and constant net thermal power in the matching direction. Use separate stages for temperature and phase changes; no heat loss, vessel heat capacity or temperature-dependent property model.'};
});
