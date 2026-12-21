import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "tank",
    "label": "Usable tank capacity",
    "default": "16",
    "kind": "number",
    "rules": {
      "min": 0.1,
      "max": 200,
      "integer": false
    },
    "unit": "gal",
    "note": ""
  },
  {
    "key": "used",
    "label": "Expected fuel consumed from final full tank",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 200,
      "integer": false
    },
    "unit": "gal",
    "note": ""
  },
  {
    "key": "prepaid",
    "label": "Total prepaid full-tank price including taxes",
    "default": "48",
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
    "key": "local",
    "label": "Local refill price",
    "default": "3.5",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100,
      "integer": false
    },
    "unit": "USD/gal",
    "note": ""
  },
  {
    "key": "detour",
    "label": "Refill detour cost or time valued in dollars",
    "default": "5",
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
    "key": "returnRate",
    "label": "Rental company return fuel charge per gallon",
    "default": "9",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000,
      "integer": false
    },
    "unit": "USD/gal",
    "note": ""
  },
  {
    "key": "returnFee",
    "label": "Additional return refueling service fee",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD",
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
 if(n.used>n.tank)throw Error('Expected final-tank consumption cannot exceed tank capacity.');const refill=n.used*n.local+n.detour,ret=n.used>0?n.used*n.returnRate+n.returnFee:0,breakEven=n.local>0?(n.prepaid-n.detour)/n.local:NaN;return {metrics:[m('Prepaid minus self-refill cost',n.prepaid-refill,'USD'),m('Self-refill cost',refill,'USD'),m('Prepaid cost',n.prepaid,'USD'),m('Return fuel charge',ret,'USD'),m('Unused prepaid fuel',n.tank-n.used,'gal'),m('Self-refill crossover fuel use',Number.isFinite(breakEven)&&breakEven>=0&&breakEven<=n.tank?breakEven:'No crossover within tank capacity',Number.isFinite(breakEven)&&breakEven>=0&&breakEven<=n.tank?'gal':'')]};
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
