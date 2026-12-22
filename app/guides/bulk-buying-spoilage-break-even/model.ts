import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "smallQty",
    "label": "Small package quantity in matching units",
    "default": "2",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "units",
    "note": ""
  },
  {
    "key": "smallPrice",
    "label": "Small package price",
    "default": "6",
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
    "key": "smallLoss",
    "label": "Small package wasted share",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 99.99,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "bulkQty",
    "label": "Bulk package quantity in matching units",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "units",
    "note": ""
  },
  {
    "key": "bulkPrice",
    "label": "Bulk package price",
    "default": "22",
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
    "key": "bulkLoss",
    "label": "Bulk package wasted share",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 99.99,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "storage",
    "label": "Incremental bulk storage cost per package",
    "default": "1",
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
 const a=n.smallQty*(1-n.smallLoss/100),b=n.bulkQty*(1-n.bulkLoss/100),sa=n.smallPrice/a,sb=(n.bulkPrice+n.storage)/b,threshold=sa>0?100*(1-(n.bulkPrice+n.storage)/(n.bulkQty*sa)):NaN;return {metrics:[m('Small minus bulk cost per consumed unit',sa-sb,"USD/unit"),m('Small package cost per consumed unit',sa,"USD/unit"),m('Bulk package cost per consumed unit',sb,"USD/unit"),m('Bulk usable quantity',b,'units'),m('Bulk wasted quantity',n.bulkQty-b,'units'),m('Maximum bulk waste for equal unit cost',Number.isFinite(threshold)&&threshold>=0&&threshold<100?threshold:threshold===100?'Zero bulk cost; any usable quantity qualifies':'No feasible positive-use crossover',Number.isFinite(threshold)&&threshold>=0&&threshold<100?'%':'')]};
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
