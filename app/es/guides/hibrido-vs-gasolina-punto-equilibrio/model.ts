import {readToolNumber,numberIssueText,type NumberRules} from "../../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
import {calculate as calculateEnglish, type Inputs as EnglishInputs} from "../../../guides/hybrid-vs-gas-break-even-calculator/model.ts";
export const fields:readonly Field[]=[
  {
    "key": "miles",
    "label": "Millas anuales",
    "default": "12000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 500000,
      "integer": false
    },
    "unit": "mi/año",
    "note": ""
  },
  {
    "key": "city",
    "label": "Porcentaje de millas en ciudad",
    "default": "50",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "gcity",
    "label": "Rendimiento urbano del carro de gasolina",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 300,
      "integer": false
    },
    "unit": "mi/gal",
    "note": ""
  },
  {
    "key": "ghwy",
    "label": "Rendimiento en carretera del carro de gasolina",
    "default": "30",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 300,
      "integer": false
    },
    "unit": "mi/gal",
    "note": ""
  },
  {
    "key": "hcity",
    "label": "Rendimiento urbano del híbrido",
    "default": "40",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 300,
      "integer": false
    },
    "unit": "mi/gal",
    "note": ""
  },
  {
    "key": "hhwy",
    "label": "Rendimiento en carretera del híbrido",
    "default": "40",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 300,
      "integer": false
    },
    "unit": "mi/gal",
    "note": ""
  },
  {
    "key": "fuel",
    "label": "Precio de gasolina",
    "default": "4",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 30,
      "integer": false
    },
    "unit": "USD/gal",
    "note": ""
  },
  {
    "key": "premium",
    "label": "Sobreprecio neto de compra del híbrido",
    "default": "3000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "extra",
    "label": "Costo anual adicional del híbrido sin combustible",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": -1000000,
      "max": 1000000,
      "integer": false
    },
    "unit": "USD/año",
    "note": ""
  },
  {
    "key": "years",
    "label": "Años de propiedad",
    "default": "5",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 40,
      "integer": true
    },
    "unit": "años",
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


const labels:Readonly<Record<string,string>>={"Annual net hybrid savings": "Ahorro neto anual del híbrido", "Gas car annual gallons": "Galones anuales del carro de gasolina", "Hybrid annual gallons": "Galones anuales del híbrido", "Annual fuel savings": "Ahorro anual de combustible", "Simple premium payback": "Tiempo simple de recuperación", "Net savings after premium over horizon": "Ahorro neto después del sobreprecio en el plazo"};
const translations:Readonly<Record<string,string>>={"No positive annual savings": "No hay ahorro anual positivo"};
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
 return {result,error:null};
}
