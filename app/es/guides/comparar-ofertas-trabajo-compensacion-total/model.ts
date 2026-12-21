import {readToolNumber,numberIssueText,type NumberRules} from "../../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
import {calculate as calculateEnglish, type Inputs as EnglishInputs} from "../../../guides/job-offer-total-compensation-calculator/model.ts";
export const fields:readonly Field[]=[
  {
    "key": "amode",
    "label": "A: modalidad de pago",
    "default": "salary",
    "kind": "select",
    "options": [
      {
        "value": "salary",
        "label": "Salario anual"
      },
      {
        "value": "hourly",
        "label": "Pago por hora"
      }
    ],
    "note": ""
  },
  {
    "key": "asalary",
    "label": "A: salario base anual",
    "default": "85000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000,
      "integer": false
    },
    "unit": "USD",
    "note": "",
    "when": {
      "key": "amode",
      "values": [
        "salary"
      ]
    }
  },
  {
    "key": "ahourly",
    "label": "A: pago base por hora",
    "default": "40",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000,
      "integer": false
    },
    "unit": "USD/h",
    "note": "",
    "when": {
      "key": "amode",
      "values": [
        "hourly"
      ]
    }
  },
  {
    "key": "aweekly",
    "label": "A: horas pagadas por semana",
    "default": "40",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 112,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "aweeks",
    "label": "A: semanas pagadas al año",
    "default": "52",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 52,
      "integer": false
    },
    "unit": "semanas",
    "note": ""
  },
  {
    "key": "apto",
    "label": "A: días libres pagados dentro de las semanas pagadas",
    "default": "15",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 260,
      "integer": false
    },
    "unit": "días",
    "note": ""
  },
  {
    "key": "abonus",
    "label": "A: bono anual en efectivo previsto",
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
    "key": "abenefit",
    "label": "A: valor anual de beneficios pagados por el empleador",
    "default": "5000",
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
    "key": "atravel",
    "label": "A: traslado de ida y vuelta por día trabajado",
    "default": "60",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1440,
      "integer": false
    },
    "unit": "min",
    "note": ""
  },
  {
    "key": "acommute",
    "label": "A: gastos anuales de traslado y trabajo",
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
    "key": "bmode",
    "label": "B: modalidad de pago",
    "default": "hourly",
    "kind": "select",
    "options": [
      {
        "value": "salary",
        "label": "Salario anual"
      },
      {
        "value": "hourly",
        "label": "Pago por hora"
      }
    ],
    "note": ""
  },
  {
    "key": "bsalary",
    "label": "B: salario base anual",
    "default": "90000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000,
      "integer": false
    },
    "unit": "USD",
    "note": "",
    "when": {
      "key": "bmode",
      "values": [
        "salary"
      ]
    }
  },
  {
    "key": "bhourly",
    "label": "B: pago base por hora",
    "default": "45",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000,
      "integer": false
    },
    "unit": "USD/h",
    "note": "",
    "when": {
      "key": "bmode",
      "values": [
        "hourly"
      ]
    }
  },
  {
    "key": "bweekly",
    "label": "B: horas pagadas por semana",
    "default": "40",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 112,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "bweeks",
    "label": "B: semanas pagadas al año",
    "default": "50",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 52,
      "integer": false
    },
    "unit": "semanas",
    "note": ""
  },
  {
    "key": "bpto",
    "label": "B: días libres pagados dentro de las semanas pagadas",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 260,
      "integer": false
    },
    "unit": "días",
    "note": ""
  },
  {
    "key": "bbonus",
    "label": "B: bono anual en efectivo previsto",
    "default": "2000",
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
    "key": "bbenefit",
    "label": "B: valor anual de beneficios pagados por el empleador",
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
    "key": "btravel",
    "label": "B: traslado de ida y vuelta por día trabajado",
    "default": "30",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1440,
      "integer": false
    },
    "unit": "min",
    "note": ""
  },
  {
    "key": "bcommute",
    "label": "B: gastos anuales de traslado y trabajo",
    "default": "1500",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000,
      "integer": false
    },
    "unit": "USD/año",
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


const labels:Readonly<Record<string,string>>={"A modeled annual compensation less work costs": "A: compensación anual estimada menos gastos de trabajo", "B modeled annual compensation less work costs": "B: compensación anual estimada menos gastos de trabajo", "B minus A modeled annual value": "Diferencia de valor anual B menos A", "A gross cash compensation": "A: compensación bruta en efectivo", "B gross cash compensation": "B: compensación bruta en efectivo", "A employer-inclusive gross compensation": "A: compensación bruta con beneficios", "B employer-inclusive gross compensation": "B: compensación bruta con beneficios", "A actual working hours": "A: horas reales trabajadas", "B actual working hours": "B: horas reales trabajadas", "A work and commute hours": "A: horas de trabajo y traslado", "B work and commute hours": "B: horas de trabajo y traslado", "A modeled value per work and commute hour": "A: valor estimado por hora de trabajo y traslado", "B modeled value per work and commute hour": "B: valor estimado por hora de trabajo y traslado"};
const translations:Readonly<Record<string,string>>={"Paid days off must leave at least some working time.": "Los días libres deben dejar al menos algún tiempo de trabajo."};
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
