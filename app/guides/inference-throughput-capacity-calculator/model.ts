import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "prompt",
    "label": "Mean prompt tokens",
    "default": "1000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "tokens",
    "note": ""
  },
  {
    "key": "completion",
    "label": "Mean generated tokens",
    "default": "200",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "tokens",
    "note": ""
  },
  {
    "key": "prefill",
    "label": "Measured prefill throughput per worker",
    "default": "2000",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "tokens/s",
    "note": ""
  },
  {
    "key": "decode",
    "label": "Measured decode throughput per worker",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "tokens/s",
    "note": ""
  },
  {
    "key": "requests",
    "label": "Target requests per day",
    "default": "10000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000000.0,
      "integer": false
    },
    "unit": "requests",
    "note": ""
  },
  {
    "key": "workers",
    "label": "Equivalent workers",
    "default": "2",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 100000,
      "integer": true
    },
    "unit": "workers",
    "note": ""
  },
  {
    "key": "util",
    "label": "Planned busy fraction",
    "default": "70",
    "kind": "number",
    "rules": {
      "min": 0.01,
      "max": 100,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "latency",
    "label": "Observed mean end-to-end latency",
    "default": "4",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "s",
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
 const service=n.prompt/n.prefill+n.completion/n.decode;if(service===0)throw Error('Enter a positive prompt or generated token count.');const available=n.workers*86400*n.util/100,capacity=available/service,work=n.requests*service/3600;
 return {metrics:[m('Serial-equivalent worker time',service,'s/request'),m('Modeled worker-hours needed',work,'h/day'),m('Planned worker-hours available',available/3600,'h/day'),m('Modeled requests per day',capacity),m('Capacity margin',capacity-n.requests),m('Equivalent workers needed',Math.ceil(work/(24*n.util/100))),m('Mean in-flight requests at target',n.requests/86400*n.latency)],note:'The last metric uses the observed mean latency and target arrival rate. It is not a recommended concurrency limit or latency prediction.'};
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
