import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "old",
    "label": "Existing appliance annual energy",
    "default": "900",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 20000,
      "integer": false
    },
    "unit": "kWh/year",
    "note": ""
  },
  {
    "key": "new",
    "label": "Replacement annual energy",
    "default": "400",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 20000,
      "integer": false
    },
    "unit": "kWh/year",
    "note": ""
  },
  {
    "key": "rate",
    "label": "Marginal electricity rate",
    "default": "0.2",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10,
      "integer": false
    },
    "unit": "USD/kWh",
    "note": ""
  },
  {
    "key": "price",
    "label": "Replacement purchase and installation",
    "default": "900",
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
    "key": "disposal",
    "label": "Old appliance disposal cost",
    "default": "50",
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
    "key": "rebate",
    "label": "Verified rebate or resale proceeds",
    "default": "50",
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
    "key": "years",
    "label": "Comparison horizon",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 40,
      "integer": true
    },
    "unit": "years",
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
 const cost=n.price+n.disposal-n.rebate;if(cost<0)throw Error('Verified proceeds exceed entered project cost.');const kwh=n.old-n.new,s=kwh*n.rate;
 return {metrics:[m('Annual electricity savings',s,'USD'),m('Annual energy savings',kwh,'kWh'),m('Net replacement outlay',cost,'USD'),m('Simple payback',cost===0?0:s>0?cost/s:'No positive savings',cost===0||s>0?'years':''),m('Horizon net energy savings',s*n.years-cost,'USD'),m('Old annual electricity cost',n.old*n.rate,'USD'),m('New annual electricity cost',n.new*n.rate,'USD')]};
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
