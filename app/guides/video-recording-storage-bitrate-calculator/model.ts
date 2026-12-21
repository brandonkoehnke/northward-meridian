import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "video",
    "label": "Mean video bitrate per stream",
    "default": "8",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100000,
      "integer": false
    },
    "unit": "Mbps",
    "note": ""
  },
  {
    "key": "audio",
    "label": "Mean audio bitrate per stream",
    "default": "128",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000,
      "integer": false
    },
    "unit": "kbps",
    "note": ""
  },
  {
    "key": "streams",
    "label": "Recording streams",
    "default": "4",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 10000,
      "integer": true
    },
    "unit": "streams",
    "note": ""
  },
  {
    "key": "hours",
    "label": "Recording per stream per day",
    "default": "12",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 24,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "days",
    "label": "Retention duration",
    "default": "30",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 3650,
      "integer": false
    },
    "unit": "days",
    "note": ""
  },
  {
    "key": "overhead",
    "label": "Container and planning allowance",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "capacity",
    "label": "Available storage",
    "default": "4000",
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

function evaluate(n:Record<string,number>):Result{
 const mbps=(n.video+n.audio/1000)*n.streams,daily=mbps/8*3600*n.hours/1000*(1+n.overhead/100),total=daily*n.days;
 return {metrics:[m('Combined mean encoded bitrate',mbps,'Mbps'),m('Daily storage estimate',daily,'GB'),m('Retention storage estimate',total,'GB'),m('Retention storage (binary)',total*1e9/2**40,'TiB'),m('Storage headroom',n.capacity-total,'GB'),m('Days supported by available storage',daily===0?'No data generated':n.capacity/daily,'days')],note:'Mean bitrate is the storage input. Peak bitrate matters for network and write-speed sizing, not this constant-average estimate.'};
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
