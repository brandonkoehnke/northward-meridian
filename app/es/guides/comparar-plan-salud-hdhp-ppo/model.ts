import {readToolNumber,numberIssueText,type NumberRules} from "../../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
import {calculate as calculateEnglish, type Inputs as EnglishInputs} from "../../../guides/hdhp-vs-ppo-cost-calculator/model.ts";
export const fields:readonly Field[]=[
  {
    "key": "apremium",
    "label": "HDHP: primas anuales del empleado",
    "default": "1200",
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
    "key": "aded",
    "label": "HDHP: deducible anual aplicable",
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
    "key": "acoins",
    "label": "HDHP: coaseguro del afiliado después del deducible",
    "default": "20",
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
    "key": "aoop",
    "label": "HDHP: máximo anual de gastos de bolsillo aplicable",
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
    "key": "afund",
    "label": "HDHP: aporte del empleador confirmado, retenido o utilizable",
    "default": "750",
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
    "key": "bpremium",
    "label": "PPO: primas anuales del empleado",
    "default": "3000",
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
    "key": "bded",
    "label": "PPO: deducible anual aplicable",
    "default": "750",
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
    "key": "bcoins",
    "label": "PPO: coaseguro del afiliado después del deducible",
    "default": "20",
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
    "key": "boop",
    "label": "PPO: máximo anual de gastos de bolsillo aplicable",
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
    "key": "bfund",
    "label": "PPO: aporte del empleador confirmado, retenido o utilizable",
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
    "key": "allowed",
    "label": "Gastos anuales permitidos y cubiertos dentro de la red",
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
    "key": "high",
    "label": "Escenario mayor de gastos cubiertos dentro de la red",
    "default": "30000",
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


const labels:Readonly<Record<string,string>>={"HDHP selected gross annual cost": "HDHP: costo anual bruto seleccionado", "PPO selected gross annual cost": "PPO: costo anual bruto seleccionado", "HDHP selected net economic cost": "HDHP: costo económico neto seleccionado", "PPO selected net economic cost": "PPO: costo económico neto seleccionado", "PPO minus HDHP selected net cost": "Costo neto PPO menos HDHP", "HDHP selected member cost": "HDHP: gasto del afiliado seleccionado", "PPO selected member cost": "PPO: gasto del afiliado seleccionado", "HDHP premium plus entered OOP maximum": "HDHP: prima más máximo de bolsillo", "PPO premium plus entered OOP maximum": "PPO: prima más máximo de bolsillo"};
const translations:Readonly<Record<string,string>>={"Illustrative covered-charge scenarios": "Escenarios ilustrativos de cargos cubiertos", "Scenario": "Escenario", "Allowed charges": "Cargos permitidos", "HDHP gross cost": "HDHP: costo bruto", "PPO gross cost": "PPO: costo bruto", "HDHP net cost": "HDHP: costo neto", "PPO net cost": "PPO: costo neto", "No modeled claims": "Sin reclamaciones modeladas", "Selected charges": "Cargos seleccionados", "Higher charges": "Cargos mayores", "Higher spending scenario must be at least the selected scenario.": "El escenario mayor debe igualar o superar los cargos seleccionados.", "Out-of-pocket maximum must be at least the modeled deductible.": "El máximo de bolsillo debe igualar o superar el deducible modelado."};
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
 if(raw.result.table){const t=raw.result.table;result.table={title:tr(t.title),headers:t.headers.map(tr),rows:t.rows.map(row=>row.map((cell,i)=>i===0?tr(cell):cell))};}
 return {result,error:null};
}
