import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "capacity",
    "label": "SSD user capacity",
    "default": "2",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000,
      "integer": false
    },
    "unit": "TB",
    "note": ""
  },
  {
    "key": "tbw",
    "label": "Rated total terabytes written",
    "default": "600",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "TBW",
    "note": ""
  },
  {
    "key": "years",
    "label": "Rating period",
    "default": "5",
    "kind": "number",
    "rules": {
      "min": 0.01,
      "max": 100,
      "integer": false
    },
    "unit": "years",
    "note": ""
  },
  {
    "key": "written",
    "label": "Host writes already recorded",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "TB",
    "note": ""
  },
  {
    "key": "daily",
    "label": "Measured host writes per day",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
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
 const dwpd=n.tbw/(365*n.years*n.capacity), budget=n.tbw*1000/(365*n.years), remain=Math.max(0,n.tbw-n.written);
 return {metrics:[m('Rated drive writes per day',dwpd,'DWPD'),m('Rated daily write budget',budget,'GB/day'),m('Remaining rated write allowance',remain,'TB'),m('Observed rating consumed',n.written/n.tbw*100,'%'),m('Projected years to rated allowance',remain===0?0:n.daily===0?'No ongoing writes':remain*1000/n.daily/365,'years'),m('Measured daily drive writes',n.daily/(1000*n.capacity),'DWPD')],note:n.written>=n.tbw?'Entered write rating has been reached or exceeded; this is not evidence of imminent drive failure.':n.daily>budget?'Measured writes exceed the average daily rating budget. Check endurance and warranty terms.':'Entered daily writes are within the average rating budget.'};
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
