import {num,select,when,m,define,fmt,requireThat} from "../../../lib/foundations2/math.ts";
export {formatMetric,visibleField,fmt,type Inputs,type Field,type Result} from "../../../lib/foundations2/math.ts";
// Factors to a canonical unit per quantity. Absolute temperatures use offsets separately.
const groups:Record<string,readonly [string,string,number][]>= {
 length:[['m','m',1],['mm','mm',.001],['cm','cm',.01],['km','km',1000],['in','in',.0254],['ft','ft (international)',.3048],['yd','yd',.9144],['mi','mi',1609.344]],
 area:[['m2','m^2',1],['mm2','mm^2',1e-6],['cm2','cm^2',1e-4],['in2','in^2',.0254**2],['ft2','ft^2',.3048**2],['acre','acre',43560*.3048**2]],
 volume:[['m3','m^3',1],['L','L',.001],['mL','mL',1e-6],['in3','in^3',.0254**3],['ft3','ft^3',.3048**3],['usgal','US liquid gal',.003785411784],['impgal','Imperial gal',.00454609]],
 mass:[['kg','kg',1],['g','g',.001],['lb','lb mass',.45359237],['oz','oz mass',.45359237/16]],
 force:[['N','N',1],['kN','kN',1000],['lbf','lbf',.45359237*9.80665]],
 pressure:[['Pa','Pa',1],['kPa','kPa',1000],['MPa','MPa',1e6],['bar','bar',1e5],['atm','atm',101325],['psi','psi',.45359237*9.80665/.0254**2]],
 energy:[['J','J',1],['kJ','kJ',1000],['Wh','Wh',3600],['kWh','kWh',3600000]],
 power:[['W','W',1],['kW','kW',1000],['hp','mechanical hp',550*.3048*.45359237*9.80665]],
 torque:[['Nm','N m',1],['lbfft','lbf ft',.45359237*9.80665*.3048],['lbfin','lbf in',.45359237*9.80665*.0254]],
 flow:[['m3s','m^3/s',1],['Lmin','L/min',.001/60],['usgpm','US gal/min',.003785411784/60],['impgpm','Imperial gal/min',.00454609/60],['cfm','ft^3/min',.3048**3/60]],
 speed:[['ms','m/s',1],['kmh','km/h',1/3.6],['mph','mi/h',1609.344/3600],['fts','ft/s',.3048]],
 absolute:[['K','K',1],['C','deg C',1],['F','deg F',5/9]],
 difference:[['dK','K difference',1],['dC','deg C difference',1],['dF','deg F difference',5/9]]
};
const groupLabels:Record<string,string>={length:'Length',area:'Area',volume:'Volume',mass:'Mass',force:'Force',pressure:'Pressure',energy:'Energy',power:'Power',torque:'Torque',flow:'Volumetric flow',speed:'Speed',absolute:'Absolute temperature',difference:'Temperature difference'};
export const fields=[select('group','Quantity','length',Object.entries(groupLabels)),num('value','Value to convert',1,-1e12,1e12),...Object.entries(groups).flatMap(([key,units])=>[select(key+'From','From unit',key==='length'?'in':units[0][0],units.map(([v,l])=>[v,l]),when('group',key)),select(key+'To','To unit',key==='length'?'mm':units[1][0],units.map(([v,l])=>[v,l]),when('group',key))])];
export const {defaults,calculate}=define(fields,(n,i)=>{
 const units=groups[i.group],from=units.find(x=>x[0]===i[i.group+'From'])!,to=units.find(x=>x[0]===i[i.group+'To'])!;let base=n.value*from[2];
 if(i.group==='absolute'){base=from[0]==='C'?n.value+273.15:from[0]==='F'?(n.value-32)*5/9+273.15:n.value;requireThat(base>=-1e-12,'Absolute temperature cannot be below zero kelvin.');base=Math.max(0,base);}
 const convert=(u:readonly [string,string,number])=>i.group==='absolute'?(u[0]==='K'?base:u[0]==='C'?base-273.15:(base-273.15)*9/5+32):base/u[2];
 return {metrics:[m('Converted value',convert(to),to[1]),m('Original value',n.value,from[1])],note:'Conversions preserve quantity type. Temperature differences use scale only, while absolute temperature uses offsets. US and Imperial gallons and mechanical horsepower are explicitly distinguished.',table:{title:'Equivalent values within the selected quantity',headers:['Unit','Value'],rows:units.map(u=>[u[1],fmt(convert(u))])}};
});
