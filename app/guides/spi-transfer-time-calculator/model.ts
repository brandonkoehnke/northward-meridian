import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "clock",
    "label": "SPI clock",
    "default": "8",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000,
      "integer": false
    },
    "unit": "MHz",
    "note": ""
  },
  {
    "key": "bytes",
    "label": "Payload bytes per transaction",
    "default": "16",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": true
    },
    "unit": "bytes",
    "note": ""
  },
  {
    "key": "over",
    "label": "Command, address and dummy bits",
    "default": "16",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100000000.0,
      "integer": true
    },
    "unit": "bits",
    "note": ""
  },
  {
    "key": "transactions",
    "label": "Number of transactions",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 10000000.0,
      "integer": true
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "gap",
    "label": "Idle gap between transactions",
    "default": "5",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100000000.0,
      "integer": false
    },
    "unit": "µs",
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


function evaluate(n:Record<string,number>):Result{
 const bits=n.bytes*8+n.over;if(bits===0)throw Error("At least one clocked bit is required.");const per=bits/n.clock,total=per*n.transactions+n.gap*(n.transactions-1),payload=n.bytes*n.transactions;
 return {metrics:[m("Clocked time per transaction",per,"µs"),m("Total transfer duration",total/1000,"ms"),m("Payload bytes",payload,"bytes"),m("Effective payload throughput",payload*8/total,"Mbps"),m("Clocked bits per transaction",bits),m("Clock utilization",per*n.transactions/total*100,"%")],note:"No gap is charged after the final transaction. Add endpoint delays separately if required."};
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
  const result=evaluate(n);
  if(result.metrics.some(metric=>typeof metric.value==="number"&&!Number.isFinite(metric.value)))throw Error("Result exceeds the supported numerical range.");
  return {result,error:null};
 }catch(e){return {result:null,error:e instanceof Error?e.message:"Enter valid inputs."};}
}
