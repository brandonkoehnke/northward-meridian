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
    "label": "Calculation method",
    "default": "heat",
    "kind": "select",
    "options": [
      {
        "value": "heat",
        "label": "Equal delivered heat"
      },
      {
        "value": "meter",
        "label": "Annual measured or estimated consumption"
      }
    ],
    "note": ""
  },
  {
    "key": "heat",
    "label": "Annual delivered hot-water energy",
    "default": "30",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000,
      "integer": false
    },
    "unit": "MMBtu",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "heat"
      ]
    }
  },
  {
    "key": "ge",
    "label": "Effective gas delivered/input energy ratio",
    "default": "0.65",
    "kind": "number",
    "rules": {
      "min": 0.05,
      "max": 1,
      "integer": false
    },
    "unit": "",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "heat"
      ]
    }
  },
  {
    "key": "ee",
    "label": "Effective electric delivered/input energy ratio",
    "default": "0.95",
    "kind": "number",
    "rules": {
      "min": 0.05,
      "max": 10,
      "integer": false
    },
    "unit": "",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "heat"
      ]
    }
  },
  {
    "key": "therms",
    "label": "Gas annual consumption",
    "default": "460",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100000.0,
      "integer": false
    },
    "unit": "therms",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "meter"
      ]
    }
  },
  {
    "key": "kwh",
    "label": "Electric annual consumption",
    "default": "9260",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "kWh",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "meter"
      ]
    }
  },
  {
    "key": "gas",
    "label": "Natural gas price",
    "default": "1.4",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 30,
      "integer": false
    },
    "unit": "USD/therm",
    "note": ""
  },
  {
    "key": "rate",
    "label": "Electricity price",
    "default": "0.18",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10,
      "integer": false
    },
    "unit": "USD/kWh",
    "note": ""
  },
  {
    "key": "fixed",
    "label": "Annual gas account cost avoided only if service ends",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD/year",
    "note": ""
  },
  {
    "key": "gprice",
    "label": "Gas installed quote",
    "default": "1800",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "eprice",
    "label": "Electric installed quote",
    "default": "1400",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "years",
    "label": "Comparison horizon",
    "default": "12",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 40,
      "integer": true
    },
    "unit": "years",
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


function evaluate(n:Record<string,number>,input:Inputs):Result{
 const t=input.mode==='heat'?n.heat*10/n.ge:n.therms,k=input.mode==='heat'?n.heat*1e6/3412/n.ee:n.kwh,ga=t*n.gas+n.fixed,el=k*n.rate,g=n.gprice+ga*n.years,e=n.eprice+el*n.years;
 return {metrics:[m('Electric minus gas horizon cost',e-g,'USD'),m('Annual gas cost',ga,'USD'),m('Annual electric cost',el,'USD'),m('Gas annual consumption',t,'therms'),m('Electric annual consumption',k,'kWh'),m('Gas horizon cost',g,'USD'),m('Electric horizon cost',e,'USD'),m('Electric annual operating savings',ga-el,'USD')]};}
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
