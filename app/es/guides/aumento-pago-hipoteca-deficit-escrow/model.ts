import {readToolNumber,numberIssueText,type NumberRules} from "../../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
import {calculate as calculateEnglish, type Inputs as EnglishInputs} from "../../../guides/mortgage-escrow-shortage-payment-increase/model.ts";
export const fields:readonly Field[]=[
  {
    "key": "pi",
    "label": "Capital e intereses mensuales",
    "default": "1200",
    "note": "",
    "kind": "number",
    "unit": "USD",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    }
  },
  {
    "key": "old",
    "label": "Aporte mensual anterior a escrow",
    "default": "400",
    "note": "",
    "kind": "number",
    "unit": "USD",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    }
  },
  {
    "key": "annual",
    "label": "Desembolsos anuales nuevos previstos",
    "default": "5400",
    "note": "",
    "kind": "number",
    "unit": "USD/año",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    }
  },
  {
    "key": "shortage",
    "label": "Déficit indicado en el estado de cuenta",
    "default": "1200",
    "note": "",
    "kind": "number",
    "unit": "USD",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    }
  },
  {
    "key": "months",
    "label": "Meses de amortización del déficit",
    "default": "12",
    "note": "",
    "kind": "number",
    "unit": "meses",
    "rules": {
      "min": 1,
      "max": 120,
      "integer": true
    }
  },
  {
    "key": "other",
    "label": "Otro ajuste mensual permanente de escrow",
    "default": "0",
    "note": "",
    "kind": "number",
    "unit": "USD",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    }
  },
  {
    "key": "actual",
    "label": "Nuevo pago total real",
    "default": "1750",
    "note": "",
    "kind": "number",
    "unit": "USD",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    }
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


const labels:Readonly<Record<string,string>>={"oldTotal": "Pago anterior estimado", "ongoing": "Nuevo aporte permanente a escrow", "change": "Cambio permanente de escrow", "temp": "Pago temporal del déficit", "total": "Nuevo pago estimado", "after": "Pago después del déficit (sin otros cambios)", "diff": "Pago real menos pago estimado"};
const translations:Readonly<Record<string,string>>={};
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
 const metrics:Metric[]=[
  {label:labels["oldTotal"],value:raw.result.oldTotal,unit:"USD"},
  {label:labels["ongoing"],value:raw.result.ongoing,unit:"USD"},
  {label:labels["change"],value:raw.result.change,unit:"USD"},
  {label:labels["temp"],value:raw.result.temp,unit:"USD"},
  {label:labels["total"],value:raw.result.total,unit:"USD"},
  {label:labels["after"],value:raw.result.after,unit:"USD"},
  {label:labels["diff"],value:raw.result.diff,unit:"USD"}
 ];
 return {result:{metrics},error:null};
}
