import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "params",
    "label": "Model parameters",
    "default": "8",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 10000,
      "integer": false
    },
    "unit": "billion",
    "note": ""
  },
  {
    "key": "weightBits",
    "label": "Effective bits per weight",
    "default": "4",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 64,
      "integer": false
    },
    "unit": "bits",
    "note": ""
  },
  {
    "key": "scale",
    "label": "Additional weight storage overhead",
    "default": "10",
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
    "key": "layers",
    "label": "Transformer layers",
    "default": "32",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 512,
      "integer": true
    },
    "unit": "layers",
    "note": ""
  },
  {
    "key": "heads",
    "label": "Key/value heads per layer",
    "default": "8",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 1024,
      "integer": true
    },
    "unit": "heads",
    "note": ""
  },
  {
    "key": "dim",
    "label": "Head dimension",
    "default": "128",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 4096,
      "integer": true
    },
    "unit": "values",
    "note": ""
  },
  {
    "key": "context",
    "label": "Retained tokens per sequence",
    "default": "8192",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 10000000,
      "integer": true
    },
    "unit": "tokens",
    "note": ""
  },
  {
    "key": "sequences",
    "label": "Concurrent retained sequences",
    "default": "1",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 10000,
      "integer": true
    },
    "unit": "sequences",
    "note": ""
  },
  {
    "key": "kvBits",
    "label": "KV cache precision",
    "default": "16",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 64,
      "integer": false
    },
    "unit": "bits",
    "note": ""
  },
  {
    "key": "reserve",
    "label": "Additional runtime memory reserve",
    "default": "2",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000,
      "integer": false
    },
    "unit": "GiB",
    "note": ""
  },
  {
    "key": "vram",
    "label": "Available device memory",
    "default": "12",
    "kind": "number",
    "rules": {
      "min": 0.01,
      "max": 10000,
      "integer": false
    },
    "unit": "GiB",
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
 const weights=n.params*1e9*n.weightBits/8*(1+n.scale/100)/2**30;
 const perToken=2*n.layers*n.heads*n.dim*n.kvBits/8/2**30;
 const kv=perToken*n.context*n.sequences,total=weights+kv+n.reserve,room=n.vram-weights-n.reserve;
 const max=room<=0?0:Math.floor(room/(perToken*n.sequences));
 return {metrics:[m('Estimated weight storage',weights,'GiB'),m('Estimated KV cache',kv,'GiB'),m('Bare weight payload plus KV',n.params*1e9*n.weightBits/8/2**30+kv,'GiB'),m('Weights plus KV cache',weights+kv,'GiB'),m('Total with runtime reserve',total,'GiB'),m('Memory headroom',n.vram-total,'GiB'),m('Estimated context ceiling',Math.min(max,10000000),'tokens per sequence')],note:max>10000000?'The displayed ceiling is capped at the calculator’s input limit, not the model context limit.':'This is a memory-budget estimate, not a guarantee the model fits or supports this context length.'};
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
