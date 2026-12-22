import {readToolNumber,numberIssueText,type NumberRules} from "../../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
import {calculate as calculateEnglish, type Inputs as EnglishInputs} from "../../../guides/balance-transfer-break-even-calculator/model.ts";
export const fields:readonly Field[]=[
  {
    "key": "balance",
    "label": "Saldo a transferir",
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
    "key": "old",
    "label": "Tasa anual actual",
    "default": "18",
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
    "key": "fee",
    "label": "Comisión porcentual de transferencia",
    "default": "3",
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
    "key": "fixed",
    "label": "Comisión mínima de transferencia",
    "default": "0",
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
    "key": "promo",
    "label": "Tasa anual promocional",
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
    "key": "promomonths",
    "label": "Meses de promoción",
    "default": "12",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 60,
      "integer": true
    },
    "unit": "meses",
    "note": ""
  },
  {
    "key": "after",
    "label": "Tasa anual después de la promoción",
    "default": "22",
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
    "key": "pay",
    "label": "Presupuesto mensual de pago (igual para ambas opciones)",
    "default": "500",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000,
      "integer": false
    },
    "unit": "USD/mes",
    "note": ""
  },
  {
    "key": "months",
    "label": "Meses de comparación",
    "default": "18",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 600,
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


const labels:Readonly<Record<string,string>>={"Transfer borrowing cost savings": "Ahorro en costo de financiación por transferencia", "Transfer fee": "Comisión de transferencia", "Existing horizon interest": "Intereses de la deuda actual en el plazo", "Transfer horizon interest and fee": "Intereses y comisión de transferencia en el plazo", "Existing ending balance": "Saldo final actual", "Transfer ending balance": "Saldo final transferido", "Balance at promotional deadline": "Saldo al vencer la promoción", "Payment to clear during promotion": "Pago para liquidar durante la promoción", "First modeled cost crossover": "Primer mes de cruce de costos estimado"};
const translations:Readonly<Record<string,string>>={"Not reached within horizon": "No se alcanza en el plazo"};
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
