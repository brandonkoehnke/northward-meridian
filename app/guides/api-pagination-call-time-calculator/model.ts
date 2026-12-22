import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "records",
    "label": "Records to retrieve",
    "default": "10000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000000.0,
      "integer": true
    },
    "unit": "records",
    "note": ""
  },
  {
    "key": "page",
    "label": "Records per page",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 1000000.0,
      "integer": true
    },
    "unit": "records",
    "note": ""
  },
  {
    "key": "latency",
    "label": "Average request duration",
    "default": "250",
    "kind": "number",
    "rules": {
      "min": 0.1,
      "max": 600000,
      "integer": false
    },
    "unit": "ms",
    "note": ""
  },
  {
    "key": "parallel",
    "label": "Independent concurrent requests",
    "default": "4",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 1000,
      "integer": true
    },
    "unit": "requests",
    "note": ""
  },
  {
    "key": "rate",
    "label": "Sustained request allowance",
    "default": "60",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "req/min",
    "note": ""
  },
  {
    "key": "budget",
    "label": "Remaining request budget",
    "default": "500",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000000.0,
      "integer": true
    },
    "unit": "requests",
    "note": ""
  },
  {
    "key": "bytes",
    "label": "Mean response size per page",
    "default": "50",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "KB",
    "note": ""
  }
];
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

function evaluate(n:Record<string,number>):Result{
 const pages=Math.ceil(n.records/n.page),serial=pages*n.latency/1000,batches=Math.ceil(pages/n.parallel),concurrent=batches*n.latency/1000;
 const paced=pages*60/n.rate;
 return {metrics:[m('Estimated page requests',pages),m('Request budget remaining',n.budget-pages),m('Serial time without pacing',serial,'s'),m('Concurrent time without pacing',concurrent,'s'),m('Rate-paced budget duration',paced,'s'),m('Planning duration (slower bound)',Math.max(concurrent,paced),'s'),m('Approximate response volume',pages*n.bytes/1000,'MB')],note:pages>n.budget?'Estimated calls exceed the entered request budget. Obtain a larger allowance or retrieve fewer records.':'Estimated page calls fit the entered request budget.'};
}
export function calculate(input:Inputs):Outcome{
 const n:Record<string,number>={};
 try{
  for(const f of fields){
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
  const result=evaluate(n);
  if(result.metrics.some(metric=>typeof metric.value==="number"&&!Number.isFinite(metric.value)))throw Error("Result exceeds the supported numerical range.");
  return {result,error:null};
 }catch(e){return {result:null,error:e instanceof Error?e.message:"Enter valid inputs."};}
}
