import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "days",
    "label": "Billing period length",
    "default": "30",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 31,
      "integer": true
    },
    "unit": "days",
    "note": ""
  },
  {
    "key": "stream",
    "label": "Combined streaming hours per day",
    "default": "6",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "streamRate",
    "label": "Streaming data per hour",
    "default": "3",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000,
      "integer": false
    },
    "unit": "GB/h",
    "note": ""
  },
  {
    "key": "calls",
    "label": "Combined video-call hours per day",
    "default": "2",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "callRate",
    "label": "Call data per hour",
    "default": "1",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000,
      "integer": false
    },
    "unit": "GB/h",
    "note": ""
  },
  {
    "key": "downloads",
    "label": "Gaming downloads and updates per period",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "GB",
    "note": ""
  },
  {
    "key": "backups",
    "label": "Cloud sync and backup per period",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "GB",
    "note": ""
  },
  {
    "key": "other",
    "label": "Other traffic per period",
    "default": "50",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "GB",
    "note": ""
  },
  {
    "key": "cap",
    "label": "Included data allowance",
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
    "key": "block",
    "label": "Overage billing increment",
    "default": "50",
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
    "key": "charge",
    "label": "Charge per overage increment",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "USD",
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

// Usage arithmetic retains six decimal places per entered usage quantity.
// Products are represented in millionth-squared GB; billing increments use integer ceiling.
const SCALE=BigInt(1000000),AREA=SCALE*SCALE;
function usageUnits(value:number):bigint{
 const rounded=Math.round(value*1000000);
 if(!Number.isSafeInteger(rounded)||rounded/1000000!==value)throw Error('Usage quantities and rates support up to six decimal places.');
 return BigInt(rounded);
}
function evaluate(n:Record<string,number>):Result{
 const streamUnits=BigInt(n.days)*usageUnits(n.stream)*usageUnits(n.streamRate),callUnits=BigInt(n.days)*usageUnits(n.calls)*usageUnits(n.callRate);
 const used=streamUnits+callUnits+(usageUnits(n.downloads)+usageUnits(n.backups)+usageUnits(n.other))*SCALE;
 const remaining=usageUnits(n.cap)*SCALE-used,step=usageUnits(n.block)*SCALE;
 const total=Number(used)/Number(AREA),streams=Number(streamUnits)/Number(AREA),calls=Number(callUnits)/Number(AREA);
 const excess=remaining<BigInt(0),blocks=excess?Number((-remaining+step-BigInt(1))/step):0;
 return {metrics:[m('Estimated billing-period usage',total,'GB'),m('Allowance remaining',Number(remaining)/Number(AREA),'GB'),m('Allowance used',100*total/n.cap,'%'),m('Estimated overage increments',blocks),m('Estimated extra charges',blocks*n.charge,'USD')],table:{title:'Usage by activity',headers:['Activity','Estimated data'],rows:[['Streaming',fmt(streams)+' GB'],['Video calls',fmt(calls)+' GB'],['Downloads',fmt(n.downloads)+' GB'],['Backup',fmt(n.backups)+' GB'],['Other',fmt(n.other)+' GB']]},note:excess?'Entered usage exceeds the allowance. Confirm whether the provider charges, throttles or offers an unlimited option.':'Entered usage fits the allowance; usage can still vary by quality and household behavior.'};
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
