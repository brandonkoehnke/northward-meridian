import {readToolNumber,numberIssueText,type NumberRules} from "../../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
import {calculate as calculateEnglish, type Inputs as EnglishInputs} from "../../../guides/repair-or-replace-car-calculator/model.ts";
export const fields:readonly Field[]=[
  {
    "key": "months",
    "label": "Meses de comparación",
    "default": "36",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 120,
      "integer": true
    },
    "unit": "meses",
    "note": ""
  },
  {
    "key": "now",
    "label": "Valor de venta del carro actual hoy",
    "default": "6000",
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
    "key": "repair",
    "label": "Cotización de reparación inmediata",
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
    "key": "futurelow",
    "label": "Reparaciones futuras: escenario menor",
    "default": "1000",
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
    "key": "futurehigh",
    "label": "Reparaciones futuras: escenario mayor",
    "default": "4000",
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
    "key": "oldrun",
    "label": "Otros gastos anuales del carro actual",
    "default": "2500",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000,
      "integer": false
    },
    "unit": "USD/año",
    "note": ""
  },
  {
    "key": "oldend",
    "label": "Valor de reventa del carro actual al final del plazo",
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
    "key": "price",
    "label": "Precio total del reemplazo",
    "default": "24000",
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
    "key": "down",
    "label": "Pago inicial en efectivo del reemplazo",
    "default": "6000",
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
    "key": "rate",
    "label": "Tasa nominal anual del préstamo del reemplazo",
    "default": "0",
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
    "key": "term",
    "label": "Plazo del préstamo del reemplazo",
    "default": "60",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 120,
      "integer": true
    },
    "unit": "meses",
    "note": ""
  },
  {
    "key": "newrun",
    "label": "Gastos anuales del reemplazo incluidas reparaciones",
    "default": "2000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000,
      "integer": false
    },
    "unit": "USD/año",
    "note": ""
  },
  {
    "key": "newend",
    "label": "Valor de reventa del reemplazo al final del plazo",
    "default": "15000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000,
      "integer": false
    },
    "unit": "USD",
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


const labels:Readonly<Record<string,string>>={"Keep cost, lower repairs": "Costo de conservar: reparaciones menores", "Keep cost, higher repairs": "Costo de conservar: reparaciones mayores", "Replace cost": "Costo de reemplazar", "Replace minus lower keep cost": "Reemplazar menos conservar (menor)", "Replace minus higher keep cost": "Reemplazar menos conservar (mayor)", "Replacement monthly payment": "Pago mensual del reemplazo", "Replacement loan at horizon": "Deuda del reemplazo al final del plazo", "Replacement upfront cash net of sale": "Efectivo inicial del reemplazo neto de venta", "Future repairs at equal modeled cost": "Reparaciones futuras con costo estimado igual"};
const translations:Readonly<Record<string,string>>={"Negative cost differences favor the replacement scenario mathematically; no reliability or safety conclusion.": "Las diferencias negativas favorecen matemáticamente el reemplazo; no evalúan seguridad ni confiabilidad.", "Higher future repairs must be at least the lower estimate.": "La estimación mayor de reparaciones debe igualar o superar la menor."};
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
