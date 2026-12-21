import {readToolNumber,numberIssueText,type NumberRules} from "../../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
import {calculate as calculateEnglish, type Inputs as EnglishInputs} from "../../../guides/window-ac-vs-portable-ac-running-cost/model.ts";
export const fields:readonly Field[]=[
  {
    "key": "winW",
    "label": "Potencia media del equipo de ventana",
    "default": "650",
    "note": "",
    "kind": "number",
    "unit": "W",
    "rules": {
      "min": 1,
      "max": 100000,
      "integer": false
    }
  },
  {
    "key": "portW",
    "label": "Potencia media del equipo portátil",
    "default": "1000",
    "note": "",
    "kind": "number",
    "unit": "W",
    "rules": {
      "min": 1,
      "max": 100000,
      "integer": false
    }
  },
  {
    "key": "winHours",
    "label": "Horas anuales del equipo de ventana",
    "default": "600",
    "note": "",
    "kind": "number",
    "unit": "h/año",
    "rules": {
      "min": 0,
      "max": 8760,
      "integer": false
    }
  },
  {
    "key": "portHours",
    "label": "Horas anuales del equipo portátil",
    "default": "800",
    "note": "",
    "kind": "number",
    "unit": "h/año",
    "rules": {
      "min": 0,
      "max": 8760,
      "integer": false
    }
  },
  {
    "key": "rate",
    "label": "Tarifa eléctrica",
    "default": "0.2",
    "note": "",
    "kind": "number",
    "unit": "USD/kWh",
    "rules": {
      "min": 0,
      "max": 10,
      "integer": false
    }
  },
  {
    "key": "winPrice",
    "label": "Precio instalado del equipo de ventana",
    "default": "350",
    "note": "",
    "kind": "number",
    "unit": "USD",
    "rules": {
      "min": 0,
      "max": 100000000.0,
      "integer": false
    }
  },
  {
    "key": "portPrice",
    "label": "Precio instalado del equipo portátil",
    "default": "500",
    "note": "",
    "kind": "number",
    "unit": "USD",
    "rules": {
      "min": 0,
      "max": 100000000.0,
      "integer": false
    }
  },
  {
    "key": "years",
    "label": "Años de comparación",
    "default": "5",
    "note": "",
    "kind": "number",
    "unit": "años",
    "rules": {
      "min": 0.25,
      "max": 30,
      "integer": false
    }
  },
  {
    "key": "fit",
    "label": "¿Ambos equipos satisfacen las necesidades de enfriamiento e instalación?",
    "default": "yes",
    "note": "",
    "kind": "select",
    "options": [
      {
        "value": "yes",
        "label": "Ambos adecuados según lo comprobado"
      },
      {
        "value": "no",
        "label": "No"
      },
      {
        "value": "unknown",
        "label": "No confirmado"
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


const labels:Readonly<Record<string,string>>={"winKwh": "Energía anual de ventana", "portKwh": "Energía anual portátil", "winTotal": "Costo total de ventana", "portTotal": "Costo total portátil", "diff": "Costo portátil menos costo de ventana", "status": "Alcance de comparación"};
const translations:Readonly<Record<string,string>>={"Cost comparison only; both options entered as suitable": "Solo costos; ambos equipos se indicaron como adecuados", "Verify cooling and installation suitability before comparing costs": "Verifica la capacidad de enfriamiento y la instalación antes de comparar costos"};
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
  {label:labels["winKwh"],value:raw.result.winKwh,unit:"kWh"},
  {label:labels["portKwh"],value:raw.result.portKwh,unit:"kWh"},
  {label:labels["winTotal"],value:raw.result.winTotal,unit:"USD"},
  {label:labels["portTotal"],value:raw.result.portTotal,unit:"USD"},
  {label:labels["diff"],value:raw.result.diff,unit:"USD"},
  {label:labels["status"],value:tr(raw.result.status),unit:""}
 ];
 return {result:{metrics},error:null};
}
