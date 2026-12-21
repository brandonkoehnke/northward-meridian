import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "gb",
    "label": "Data to restore",
    "default": "1000",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "GB",
    "note": ""
  },
  {
    "key": "local",
    "label": "Local sustained read/write rate",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "MB/s",
    "note": ""
  },
  {
    "key": "cloud",
    "label": "Cloud sustained payload rate",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "Mbps",
    "note": ""
  },
  {
    "key": "hours",
    "label": "Transfer window per day",
    "default": "8",
    "kind": "number",
    "rules": {
      "min": 0.1,
      "max": 24,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "delay",
    "label": "Cloud archive staging delay",
    "default": "4",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 8760,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "retrieval",
    "label": "Retrieval fee per GB",
    "default": "0.01",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "egress",
    "label": "Transfer fee per GB",
    "default": "0.05",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "fixed",
    "label": "Other cloud restore charges",
    "default": "5",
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
    "key": "feeRange",
    "label": "Variable fee sensitivity",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100,
      "integer": false
    },
    "unit": "%",
    "note": "Illustrative change in entered per-GB retrieval and transfer rates; fixed charges stay constant."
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
 const localHours=n.gb*1000/n.local/3600, cloudHours=n.gb*8000/n.cloud/3600;
 const fee=n.gb*(n.retrieval+n.egress)+n.fixed;
 return {metrics:[m('Local transfer time',localHours,'h'),m('Cloud transfer time',cloudHours,'h'),m('Cloud estimated charges',fee,'USD'),m('Cloud charges at lower rates',n.fixed+n.gb*(n.retrieval+n.egress)*(1-n.feeRange/100),'USD'),m('Cloud charges at higher rates',n.fixed+n.gb*(n.retrieval+n.egress)*(1+n.feeRange/100),'USD'),m('Local daily windows',Math.ceil(localHours/n.hours)),m('Cloud daily windows',Math.ceil(cloudHours/n.hours)),m('Cloud continuous time including staging',cloudHours+n.delay,'h')],table:{title:'Cloud speed sensitivity',headers:['Payload speed','Transfer hours','Whole daily windows'],rows:[0.5,1,1.5].map(f=>[fmt(n.cloud*f)+' Mbps',fmt(cloudHours/f),String(Math.ceil(cloudHours/f/n.hours))])},note:'Daily windows exclude staging; a delayed retrieval may push the first usable window later. Costs assume the entire dataset is billable at both entered rates.'};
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
