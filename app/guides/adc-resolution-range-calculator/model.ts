import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "low",
    "label": "Input range low",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": -1000,
      "max": 1000,
      "integer": false
    },
    "unit": "V",
    "note": ""
  },
  {
    "key": "high",
    "label": "Input range high",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": -1000,
      "max": 1000,
      "integer": false
    },
    "unit": "V",
    "note": ""
  },
  {
    "key": "bits",
    "label": "Nominal resolution",
    "default": "12",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 32,
      "integer": true
    },
    "unit": "bits",
    "note": ""
  },
  {
    "key": "effective",
    "label": "Entered effective resolution",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0.1,
      "max": 32,
      "integer": false
    },
    "unit": "bits",
    "note": ""
  },
  {
    "key": "sample",
    "label": "Example input",
    "default": "5",
    "kind": "number",
    "rules": {
      "min": -1000,
      "max": 1000,
      "integer": false
    },
    "unit": "V",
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
 const span=n.high-n.low;if(span<1e-9||n.effective>n.bits)throw Error("Input span must be at least 1 nV; effective bits cannot exceed nominal bits.");
 const codes=2**n.bits,step=span/codes,index=Math.min(codes-1,Math.max(0,Math.floor((n.sample-n.low)/step)));
 return {metrics:[m("Ideal LSB",step*1000,"mV"),m("Code count",codes),m("Endpoint display spacing",span/(codes-1)*1000,"mV"),m("Half-LSB ideal error",step*500,"mV"),m("Effective step estimate",span/2**n.effective*1000,"mV"),m("Illustrative bin index",index),m("Example input status",n.sample<n.low||n.sample>=n.high?"Outside interior bins; saturated":"Inside input span")],note:"The code index uses unsigned lower-edge bins for illustration. The half-LSB error describes centered ideal quantization, not the error of the lower-edge code index."};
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
