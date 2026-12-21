import {readToolNumber,numberIssueText,type NumberRules} from "../../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
import {calculate as calculateEnglish, type Inputs as EnglishInputs} from "../../../guides/router-vs-internet-plan-upgrade/model.ts";
export const fields:readonly Field[]=[
  {
    "key": "plan",
    "label": "Velocidad de descarga anunciada del plan actual",
    "default": "300",
    "kind": "number",
    "rules": {
      "min": 0.1,
      "max": 1000000,
      "integer": false
    },
    "unit": "Mbps",
    "note": ""
  },
  {
    "key": "wired",
    "label": "Velocidad de internet medida por cable",
    "default": "280",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000,
      "integer": false
    },
    "unit": "Mbps",
    "note": ""
  },
  {
    "key": "wifi",
    "label": "Velocidad de internet medida por Wi-Fi",
    "default": "80",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000,
      "integer": false
    },
    "unit": "Mbps",
    "note": ""
  },
  {
    "key": "demand",
    "label": "Demanda simultánea estimada",
    "default": "150",
    "kind": "number",
    "rules": {
      "min": 0.1,
      "max": 1000000,
      "integer": false
    },
    "unit": "Mbps",
    "note": ""
  },
  {
    "key": "upgrade",
    "label": "Velocidad anunciada del plan propuesto",
    "default": "600",
    "kind": "number",
    "rules": {
      "min": 0.1,
      "max": 1000000,
      "integer": false
    },
    "unit": "Mbps",
    "note": ""
  },
  {
    "key": "router",
    "label": "Costo único del router o punto de acceso",
    "default": "180",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "extra",
    "label": "Costo mensual adicional del plan",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "months",
    "label": "Meses de comparación",
    "default": "24",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 120,
      "integer": true
    },
    "unit": "meses",
    "note": ""
  }
];
export function visibleField(field:Field,input:Inputs):boolean{return !field.when||field.when.values.includes(input[field.when.key]);}
export const defaults:Inputs=Object.fromEntries(fields.map(f=>[f.key,f.default]));
export function fmt(n:number):string{
 const a=Math.abs(n);
 if(a!==0&&(a<0.00005||a>=1e15))return n.toExponential(4);
 return new Intl.NumberFormat("es-US",{maximumFractionDigits:4}).format(n===0?0:n);
}
export function formatMetric(metric:Metric):string{
 const {value,unit}=metric;
 if(typeof value==="string")return value;
 if(unit==="USD")return new Intl.NumberFormat("es-US",{style:"currency",currency:"USD"}).format(value);
 return fmt(value)+(unit?" "+unit:"");
}


const labels:Readonly<Record<string,string>>={"First troubleshooting priority": "Primera vía de diagnóstico", "Wired demand margin": "Margen de velocidad por cable frente a demanda", "Wi-Fi demand margin": "Margen de Wi-Fi frente a demanda", "Wired-to-Wi-Fi test difference": "Diferencia entre medición por cable y Wi-Fi", "Router cost over horizon": "Costo del router en el plazo", "Additional plan cost over horizon": "Costo adicional del plan en el plazo", "Proposed plan advertised margin": "Margen anunciado del plan propuesto", "Wired share of advertised rate": "Velocidad por cable como porcentaje de la anunciada"};
const translations:Readonly<Record<string,string>>={"Investigate wired/service path first": "Investiga primero la conexión por cable o el servicio", "Investigate Wi-Fi path first": "Investiga primero la vía Wi-Fi", "Entered speed tests meet estimated demand": "Las mediciones introducidas cubren la demanda estimada", "A Wi-Fi speed below a wired test can indicate an in-home constraint but cannot identify a defective device. Compare tests at comparable times and locations.": "Una medición Wi-Fi inferior a la medición por cable puede indicar una limitación local, pero no identifica un dispositivo defectuoso. Compara pruebas en horas y lugares equivalentes."};
const units:Readonly<Record<string,string>>={"USD/month": "USD/mes", "USD/year": "USD/año", "USD/h": "USD/h", "mi/year": "mi/año", "USD/gal": "USD/gal", "months": "meses", "years": "años", "weeks": "semanas", "days": "días", "mpg": "mi/gal", "h": "h", "min": "min", "gal": "gal", "gal/h": "gal/h", "USD": "USD", "%": "%", "Mbps": "Mbps", "W": "W", "kWh": "kWh", "h/año": "h/año", "USD/kWh": "USD/kWh", "USD/año": "USD/año", "meses": "meses", "años": "años", "": ""};
const tr=(value:string)=>translations[value]??"Resultado no disponible; revisa los datos.";
export function calculate(input:Inputs):Outcome{
 // Validate translated fields before invoking the existing model. Do not round, clamp or reinterpret values.
 for(const field of fields){
  if(!visibleField(field,input))continue;
  const value=input[field.key];
  if(typeof value!=="string")return {result:null,error:`${field.label}: introduce un valor.`};
  if(field.kind==="number"){
   if(value.length>80)return {result:null,error:`${field.label}: número demasiado largo.`};
   const parsed=readToolNumber(value,field.rules);
   if(parsed.value===null)return {result:null,error:`${field.label}: ${numberIssueText(parsed.issue,field.rules,"es")}`};
   if(field.rules.integer&&!Number.isSafeInteger(parsed.value))return {result:null,error:`${field.label}: introduce un entero dentro del intervalo admitido.`};
  }else if(field.kind==="select"&&!field.options.some(o=>o.value===value))return {result:null,error:`${field.label}: selecciona una opción válida.`};
 }
 const raw=calculateEnglish(input as EnglishInputs);
 if(!raw.result)return {result:null,error:translations[raw.error??""]??"Revisa las relaciones entre los datos, los límites de los importes y el formato numérico. No se pudo calcular el escenario."};
 const metrics:Metric[]=raw.result.metrics.map(metric=>({label:labels[metric.label]??"Resultado sin etiqueta",value:typeof metric.value==="string"?tr(metric.value):metric.value,unit:units[metric.unit]??metric.unit}));
 const result:Result={metrics};
 if(raw.result.note)result.note=tr(raw.result.note);
 return {result,error:null};
}
