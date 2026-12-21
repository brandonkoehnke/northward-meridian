import {readToolNumber,numberIssueText,type NumberRules} from "../../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
import {calculate as calculateEnglish, type Inputs as EnglishInputs} from "../../../guides/lease-buyout-vs-return-calculator/model.ts";
export const fields:readonly Field[]=[
  {
    "key": "months",
    "label": "Meses de propiedad desde hoy",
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
    "key": "residual",
    "label": "Precio contractual de compra al final del lease",
    "default": "19000",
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
    "key": "fees",
    "label": "Impuestos y cargos de compra",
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
    "key": "market",
    "label": "Valor actual estimado de mercado",
    "default": "21000",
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
    "key": "bd",
    "label": "Pago inicial en efectivo de compra",
    "default": "5000",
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
    "key": "br",
    "label": "Tasa nominal anual del préstamo de compra",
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
    "key": "bt",
    "label": "Plazo del préstamo de compra",
    "default": "48",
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
    "key": "bo",
    "label": "Gastos anuales de uso si compras",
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
    "key": "bs",
    "label": "Valor de reventa si compras al fin del plazo",
    "default": "12000",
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
    "key": "return",
    "label": "Cargos de devolución por millas, desgaste y disposición",
    "default": "1500",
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
    "label": "Precio total del carro alternativo",
    "default": "26000",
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
    "key": "rd",
    "label": "Pago inicial en efectivo del carro alternativo",
    "default": "5000",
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
    "key": "rr",
    "label": "Tasa nominal anual alternativa",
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
    "key": "rt",
    "label": "Plazo de préstamo alternativo",
    "default": "48",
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
    "key": "ro",
    "label": "Gastos anuales de uso del carro alternativo",
    "default": "1700",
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
    "key": "rs",
    "label": "Valor de reventa del carro alternativo",
    "default": "17000",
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


const labels:Readonly<Record<string,string>>={"Buyout forward net cost": "Costo neto futuro de comprar", "Return and replace net cost": "Costo neto de devolver y reemplazar", "Return minus buyout cost": "Costo de devolver menos comprar", "All-in buyout quote": "Cotización de compra con cargos", "Market value minus all-in buyout": "Valor de mercado menos cotización de compra", "Buyout upfront cash": "Efectivo inicial de compra", "Return and replacement upfront cash": "Efectivo inicial de devolución y reemplazo", "Buyout ending loan": "Deuda restante si compras", "Replacement ending loan": "Deuda restante del reemplazo"};
const translations:Readonly<Record<string,string>>={};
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
