import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "mode",
    "label": "Power input method",
    "default": "measured",
    "kind": "select",
    "options": [
      {
        "value": "measured",
        "label": "Measured input power"
      },
      {
        "value": "single",
        "label": "Single-phase AC estimate"
      },
      {
        "value": "three",
        "label": "Balanced three-phase AC estimate"
      }
    ],
    "note": ""
  },
  {
    "key": "kw",
    "label": "Measured average electrical power",
    "default": "7.5",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "kW",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "measured"
      ]
    }
  },
  {
    "key": "v",
    "label": "RMS voltage (line-to-line for three phase)",
    "default": "480",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "V",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "single",
        "three"
      ]
    }
  },
  {
    "key": "i",
    "label": "RMS line current",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "A",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "single",
        "three"
      ]
    }
  },
  {
    "key": "pf",
    "label": "Power factor",
    "default": "0.8",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1,
      "integer": false
    },
    "unit": "",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "single",
        "three"
      ]
    }
  },
  {
    "key": "run",
    "label": "Annual running hours",
    "default": "2000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 8760,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "idle",
    "label": "Annual idle hours",
    "default": "500",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 8760,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "idlekw",
    "label": "Measured idle input power",
    "default": "0.5",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "kW",
    "note": ""
  },
  {
    "key": "rate",
    "label": "Energy price",
    "default": "0.12",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100,
      "integer": false
    },
    "unit": "USD/kWh",
    "note": ""
  }
];
export function visibleField(field:Field,input:Inputs):boolean{return !field.when||field.when.values.includes(input[field.when.key]);}
export const defaults:Inputs=Object.fromEntries(fields.map(f=>[f.key,f.default]));
export function fmt(n:number):string{
 const a=Math.abs(n);
 if(a!==0&&(a<0.00005||a>=1e15))return n.toExponential(4);
 return new Intl.NumberFormat("en-US",{maximumFractionDigits:4}).format(n===0?0:n);
}
export function formatMetric(metric:Metric):string{
 const {value,unit}=metric;
 if(typeof value==="string")return value;
 if(unit==="USD")return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(value);
 return fmt(value)+(unit?" "+unit:"");
}
function m(label:string,value:number|string,unit=""):Metric{return {label,value,unit};}


function evaluate(n:Record<string,number>,input:Inputs):Result{if(n.run+n.idle>8760)throw Error("Annual running and idle hours cannot exceed 8,760.");const kw=input.mode==="measured"?n.kw:n.v*n.i*n.pf/1000*(input.mode==="three"?Math.sqrt(3):1),run=kw*n.run,idle=n.idlekw*n.idle,total=run+idle;return {metrics:[m("Running input power",kw,"kW"),m("Running energy",run,"kWh/year"),m("Idle energy",idle,"kWh/year"),m("Total annual energy",total,"kWh/year"),m("Annual electricity cost",total*n.rate,"USD/year"),m("Cost per running hour",kw*n.rate,"USD/h")],note:"Annual energy cost only; exclude fixed charges and demand unless separately evaluated."};}
export function calculate(input:Inputs):Outcome{
 const n:Record<string,number>={};
 try{
  for(const f of fields){
   if(!visibleField(f,input))continue;
   const draft=input[f.key];
   if(typeof draft!=="string")throw Error(`${f.label}: enter a value.`);
   if(f.kind==="number"){
    if(draft.length>80)throw Error(`${f.label}: number is too long.`);
    const parsed=readToolNumber(draft,f.rules);
    if(parsed.value===null)throw Error(`${f.label}: ${numberIssueText(parsed.issue,f.rules,"en")}`);
    if(f.rules.integer&&!Number.isSafeInteger(parsed.value))throw Error(`${f.label}: whole number is outside the exact integer range.`);
    n[f.key]=parsed.value;
   }else if(f.kind==="select"){
    if(!f.options.some(o=>o.value===draft))throw Error(`${f.label}: select a listed option.`);
   }else if(draft.length>f.maxLength||(!f.optional&&!draft.trim()))throw Error(`${f.label}: enter a value within the stated length limit.`);
  }
  const result=evaluate(n,input);
  if(result.metrics.some(metric=>typeof metric.value==="number"&&!Number.isFinite(metric.value)))throw Error("Result exceeds the supported numerical range.");
  return {result,error:null};
 }catch(e){return {result:null,error:e instanceof Error?e.message:"Enter valid inputs."};}
}
