import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "rate",
    "label": "Sample rate",
    "default": "48000",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 768000,
      "integer": true
    },
    "unit": "Hz",
    "note": ""
  },
  {
    "key": "valid",
    "label": "Valid bits per sample",
    "default": "24",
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
      }
    ],
    "note": ""
  },
  {
    "key": "stored",
    "label": "Stored bits per sample",
    "default": "24",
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
      }
    ],
    "note": ""
  },
  {
    "key": "channels",
    "label": "Audio channels",
    "default": "2",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 256,
      "integer": true
    },
    "unit": "channels",
    "note": ""
  },
  {
    "key": "minutes",
    "label": "Duration per file",
    "default": "60",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000,
      "integer": false
    },
    "unit": "min",
    "note": ""
  },
  {
    "key": "files",
    "label": "Number of equal-duration files",
    "default": "1",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 1000000,
      "integer": true
    },
    "unit": "files",
    "note": ""
  },
  {
    "key": "header",
    "label": "Additional bytes per file",
    "default": "44",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
      "integer": true
    },
    "unit": "bytes",
    "note": ""
  },
  {
    "key": "capacity",
    "label": "Available storage",
    "default": "32",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000000.0,
      "integer": false
    },
    "unit": "GB",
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

function evaluate(n:Record<string,number>,input:Inputs):Result{
 const stored=Number(input.stored),valid=Number(input.valid);if(stored<valid)throw Error('Stored bits per sample must be at least the valid bits.');const bytesPerFrame=stored/8*n.channels,frames=Math.round(n.minutes*60*n.rate),payload=frames*bytesPerFrame,total=(payload+n.header)*n.files;const usable=Math.max(0,n.capacity*1e9-n.header);
 return {metrics:[m('Stored PCM bitrate',n.rate*bytesPerFrame*8/1000,'kbps'),m('Sample frames per file',frames),m('Payload per file',payload/1e6,'MB'),m('Total file storage',total/1e9,'GB'),m('Total binary storage',total/2**30,'GiB'),m('Approximate single-file duration at budget',usable/(n.rate*bytesPerFrame)/3600,'h')],note:'Duration is rounded to the nearest whole sample frame. The single-file budget is mathematical, not a container size limit.'};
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
  const result=evaluate(n,input);
  if(result.metrics.some(metric=>typeof metric.value==="number"&&!Number.isFinite(metric.value)))throw Error("Result exceeds the supported numerical range.");
  return {result,error:null};
 }catch(e){return {result:null,error:e instanceof Error?e.message:"Enter valid inputs."};}
}
