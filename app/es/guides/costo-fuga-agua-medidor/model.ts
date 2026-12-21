import {readToolNumber,numberIssueText,type NumberRules} from "../../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
import {calculate as calculateEnglish, type Inputs as EnglishInputs} from "../../../guides/water-meter-leak-cost-calculator/model.ts";
export const fields:readonly Field[]=[
  {
    "key": "start",
    "label": "Lectura inicial del medidor",
    "default": "1000",
    "note": "",
    "kind": "number",
    "unit": "",
    "rules": {
      "min": 0,
      "max": 1000000000000.0,
      "integer": false
    }
  },
  {
    "key": "end",
    "label": "Lectura final del medidor",
    "default": "1004",
    "note": "",
    "kind": "number",
    "unit": "",
    "rules": {
      "min": 0,
      "max": 1000000000000.0,
      "integer": false
    }
  },
  {
    "key": "unit",
    "label": "Unidad indicada en el medidor",
    "default": "gal",
    "note": "",
    "kind": "select",
    "options": [
      {
        "value": "gal",
        "label": "Galones estadounidenses"
      },
      {
        "value": "cf",
        "label": "Pies cúbicos"
      },
      {
        "value": "ccf",
        "label": "Centenas de pies cúbicos (CCF)"
      }
    ]
  },
  {
    "key": "hours",
    "label": "Horas transcurridas de prueba",
    "default": "2",
    "note": "",
    "kind": "number",
    "unit": "h",
    "rules": {
      "min": 0.01,
      "max": 168,
      "integer": false
    }
  },
  {
    "key": "usage",
    "label": "¿Hubo consumo intencional durante la prueba?",
    "default": "no",
    "note": "",
    "kind": "select",
    "options": [
      {
        "value": "no",
        "label": "Sin consumo conocido"
      },
      {
        "value": "yes",
        "label": "Sí o no estoy seguro"
      }
    ]
  },
  {
    "key": "water",
    "label": "Tarifa de agua por unidad de facturación",
    "default": "5",
    "note": "",
    "kind": "number",
    "unit": "USD",
    "rules": {
      "min": 0,
      "max": 10000.0,
      "integer": false
    }
  },
  {
    "key": "sewer",
    "label": "Tarifa de alcantarillado por unidad de facturación",
    "default": "7",
    "note": "",
    "kind": "number",
    "unit": "USD",
    "rules": {
      "min": 0,
      "max": 10000.0,
      "integer": false
    }
  },
  {
    "key": "billing",
    "label": "Unidad de facturación",
    "default": "kgal",
    "note": "",
    "kind": "select",
    "options": [
      {
        "value": "kgal",
        "label": "1,000 galones estadounidenses"
      },
      {
        "value": "ccf",
        "label": "100 pies cúbicos"
      }
    ]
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


const labels:Readonly<Record<string,string>>={"gal": "Agua registrada durante la prueba", "flow": "Caudal medio observado", "day": "Volumen diario proyectado", "month": "Volumen proyectado en 30 días", "year": "Volumen proyectado en 365 días", "monthly": "Costo variable proyectado en 30 días", "annual": "Costo variable anual proyectado", "status": "Interpretación"};
const translations:Readonly<Record<string,string>>={"Intentional use may explain the reading; repeat a no-use test": "El consumo intencional puede explicar la lectura; repite la prueba sin consumo", "Shorter than EPA two-hour test; repeat before interpreting": "Menos de dos horas; repite la prueba antes de interpretar", "Meter changed during entered no-use period; investigate possible leak": "El medidor cambió sin consumo declarado; investiga una posible fuga", "No change observed; intermittent leaks remain possible": "No se observó cambio; aún puede haber fugas intermitentes"};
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
 const metrics:Metric[]=[
  {label:labels["gal"],value:raw.result.gal,unit:"gal"},
  {label:labels["flow"],value:raw.result.flow,unit:"gal/h"},
  {label:labels["day"],value:raw.result.day,unit:"gal"},
  {label:labels["month"],value:raw.result.month,unit:"gal"},
  {label:labels["year"],value:raw.result.year,unit:"gal"},
  {label:labels["monthly"],value:raw.result.monthly,unit:"USD"},
  {label:labels["annual"],value:raw.result.annual,unit:"USD"},
  {label:labels["status"],value:tr(raw.result.status),unit:""}
 ];
 return {result:{metrics},error:null};
}
