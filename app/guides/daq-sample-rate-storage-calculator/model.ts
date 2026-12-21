import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "channels",
    "label": "Number of channels",
    "default": "8",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 1024,
      "integer": true
    },
    "unit": "channels",
    "note": ""
  },
  {
    "key": "rate",
    "label": "Sample rate per channel",
    "default": "10000",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 10000000.0,
      "integer": true
    },
    "unit": "samples/s",
    "note": ""
  },
  {
    "key": "valid",
    "label": "Nominal ADC bits",
    "default": "16",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 64,
      "integer": true
    },
    "unit": "bits",
    "note": ""
  },
  {
    "key": "stored",
    "label": "Stored width per sample",
    "default": "16",
    "kind": "select",
    "options": [
      {
        "value": "8",
        "label": "8 bits"
      },
      {
        "value": "16",
        "label": "16 bits"
      },
      {
        "value": "24",
        "label": "24 bits"
      },
      {
        "value": "32",
        "label": "32 bits"
      },
      {
        "value": "64",
        "label": "64 bits"
      }
    ],
    "note": ""
  },
  {
    "key": "stamp",
    "label": "Timestamp bytes per channel frame",
    "default": "8",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": true
    },
    "unit": "bytes",
    "note": ""
  },
  {
    "key": "extra",
    "label": "Other bytes per frame",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": true
    },
    "unit": "bytes",
    "note": ""
  },
  {
    "key": "hours",
    "label": "Recording duration",
    "default": "1",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100000.0,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "capacity",
    "label": "Available data storage",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "GB",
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
 const stored=Number(input.stored);if(stored<n.valid)throw Error("Stored sample width must be at least the nominal ADC bits.");
 const frame=n.channels*stored/8+n.stamp+n.extra,rate=frame*n.rate,frames=Math.round(n.hours*3600*n.rate),total=frames*frame;if(!Number.isSafeInteger(frames)||!Number.isSafeInteger(total)||!Number.isSafeInteger(rate))throw Error("Requested exact byte count exceeds the supported safe integer range.");
 return {metrics:[m("Total byte rate",rate,"B/s"),m("Recording storage",total/1e9,"GB"),m("Recording binary storage",total/2**30,"GiB"),m("Bytes per complete frame",frame,"bytes"),m("Aggregate channel samples per second",n.channels*n.rate),m("Approximate recording time at budget",n.capacity*1e9/rate/3600,"h"),m("Complete frames",frames)],note:"Duration is rounded to the nearest full channel frame. Reserve additional capacity for headers and external system overhead."};
}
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
