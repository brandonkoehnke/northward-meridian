import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "plan",
    "label": "Current advertised download rate",
    "default": "300",
    "kind": "number",
    "rules": {
      "min": 0.1,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "Mbps",
    "note": ""
  },
  {
    "key": "wired",
    "label": "Measured wired internet rate",
    "default": "280",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "Mbps",
    "note": ""
  },
  {
    "key": "wifi",
    "label": "Measured Wi-Fi internet rate",
    "default": "80",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "Mbps",
    "note": ""
  },
  {
    "key": "demand",
    "label": "Estimated simultaneous demand",
    "default": "150",
    "kind": "number",
    "rules": {
      "min": 0.1,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "Mbps",
    "note": ""
  },
  {
    "key": "upgrade",
    "label": "Proposed plan rate",
    "default": "600",
    "kind": "number",
    "rules": {
      "min": 0.1,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "Mbps",
    "note": ""
  },
  {
    "key": "router",
    "label": "One-time router or access point cost",
    "default": "180",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "extra",
    "label": "Extra monthly plan cost",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "months",
    "label": "Comparison horizon",
    "default": "24",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 120,
      "integer": true
    },
    "unit": "months",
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
 const decision=n.wired<n.demand?'Investigate wired/service path first':n.wifi<n.demand?'Investigate Wi-Fi path first':'Entered speed tests meet estimated demand';
 return {metrics:[m('First troubleshooting priority',decision),m('Wired demand margin',n.wired-n.demand,'Mbps'),m('Wi-Fi demand margin',n.wifi-n.demand,'Mbps'),m('Wired-to-Wi-Fi test difference',n.wired-n.wifi,'Mbps'),m('Router cost over horizon',n.router,'USD'),m('Additional plan cost over horizon',n.extra*n.months,'USD'),m('Proposed plan advertised margin',n.upgrade-n.demand,'Mbps'),m('Wired share of advertised rate',100*n.wired/n.plan,'%')],note:'A Wi-Fi speed below a wired test can indicate an in-home constraint but cannot identify a defective device. Compare tests at comparable times and locations.'};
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
