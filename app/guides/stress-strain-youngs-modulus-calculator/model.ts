import {num,select,when,m,define,requireThat} from "../../../lib/foundations2/math.ts";
export {formatMetric,visibleField,fmt,type Inputs,type Field,type Result} from "../../../lib/foundations2/math.ts";
export const fields=[
 select('mode','Calculation','load',[['load','Deformation from force'],['extension','Force from deformation'],['modulus','Modulus from measured deformation']]),
 num('force','Axial force',1000,-1e12,1e12,{unit:'N',when:when('mode','load','modulus'),note:'Positive tension; negative compression.'}),
 num('area','Original cross-sectional area',100,1e-6,1e12,{unit:'mm²'}),
 num('length','Original gauge length',1000,1e-6,1e9,{unit:'mm'}),
 num('modulus',"Young's modulus",200,1e-6,1e6,{unit:'GPa',when:when('mode','load','extension')}),
 num('extension','Signed length change',0.05,-1e9,1e9,{unit:'mm',when:when('mode','extension','modulus')})];
export const {defaults,calculate}=define(fields,(n,i)=>{
 let force=n.force,E=n.modulus*1000,extension=n.extension;
 if(i.mode==='load')extension=force/n.area/E*n.length;
 else if(i.mode==='extension')force=E*(extension/n.length)*n.area;
 else {requireThat(extension!==0,'A nonzero measured length change is required to determine modulus.');E=(force/n.area)/(extension/n.length);requireThat(E>0,'Force and deformation must have matching nonzero signs for positive elastic modulus.');}
 const strain=extension/n.length,stress=force/n.area;
 return {metrics:[m('Axial stress',stress,'MPa'),m('Axial strain',strain),m('Microstrain',strain*1e6,'µε'),m('Length change',extension,'mm'),m('Axial force',force,'N'),m("Young's modulus",E/1000,'GPa')],note:Math.abs(strain)>.01?'Magnitude exceeds 1% strain; the small-strain model may be unsuitable. This is not an elastic limit test.':'Signed nominal uniaxial elastic calculation; no yielding, local stress or buckling check.'};
});
