import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "months",
    "label": "Comparison horizon",
    "default": "12",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 120,
      "integer": true
    },
    "unit": "months",
    "note": ""
  },
  {
    "key": "aCap",
    "label": "Plan A provisioned capacity",
    "default": "2",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "TB",
    "note": ""
  },
  {
    "key": "aUse",
    "label": "Plan A average occupancy",
    "default": "75",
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
    "key": "aMonthly",
    "label": "Plan A monthly base cost",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "aSetup",
    "label": "Plan A one-time cost",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "aTraffic",
    "label": "Plan A charged retrieval / transfer",
    "default": "50",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000000.0,
      "integer": false
    },
    "unit": "GB/month",
    "note": ""
  },
  {
    "key": "aRate",
    "label": "Plan A combined traffic price",
    "default": "0.09",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "USD/GB",
    "note": ""
  },
  {
    "key": "bCap",
    "label": "Plan B provisioned capacity",
    "default": "2",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "TB",
    "note": ""
  },
  {
    "key": "bUse",
    "label": "Plan B average occupancy",
    "default": "75",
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
    "key": "bMonthly",
    "label": "Plan B monthly base cost",
    "default": "15",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "bSetup",
    "label": "Plan B one-time cost",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "bTraffic",
    "label": "Plan B charged retrieval / transfer",
    "default": "50",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000000.0,
      "integer": false
    },
    "unit": "GB/month",
    "note": ""
  },
  {
    "key": "bRate",
    "label": "Plan B combined traffic price",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "USD/GB",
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
 const a=n.aSetup+n.months*(n.aMonthly+n.aTraffic*n.aRate),b=n.bSetup+n.months*(n.bMonthly+n.bTraffic*n.bRate),years=n.months/12;
 const unit=(cost:number,cap:number)=>cost/(cap*years),occupied=(cost:number,cap:number,use:number)=>use===0?'No occupied capacity':unit(cost,cap*use/100);
 return {metrics:[m('Plan A total cost',a,'USD'),m('Plan B total cost',b,'USD'),m('Plan B minus Plan A',b-a,'USD'),m('Plan A cost per provisioned TB-year',unit(a,n.aCap),'USD'),m('Plan B cost per provisioned TB-year',unit(b,n.bCap),'USD'),m('Plan A cost per occupied TB-year',occupied(a,n.aCap,n.aUse),'USD'),m('Plan B cost per occupied TB-year',occupied(b,n.bCap,n.bUse),'USD')],note:'A lower cost per provisioned TB-year is not necessarily cheaper for your workload. Compare service features, occupancy and restore requirements.'};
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
