import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "phy",
    "label": "Negotiated Wi-Fi link rate",
    "default": "866.7",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 100000,
      "integer": false
    },
    "unit": "Mbps",
    "note": ""
  },
  {
    "key": "eff",
    "label": "Estimated payload fraction",
    "default": "60",
    "kind": "number",
    "rules": {
      "min": 0.01,
      "max": 100,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "source",
    "label": "Source storage throughput",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 100000,
      "integer": false
    },
    "unit": "MB/s",
    "note": ""
  },
  {
    "key": "dest",
    "label": "Destination storage throughput",
    "default": "80",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 100000,
      "integer": false
    },
    "unit": "MB/s",
    "note": ""
  },
  {
    "key": "other",
    "label": "Other link cap (0 = not applied)",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100000,
      "integer": false
    },
    "unit": "Mbps",
    "note": ""
  },
  {
    "key": "size",
    "label": "Transfer size",
    "default": "25",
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
 const wifi=n.phy*n.eff/100,source=n.source*8,dest=n.dest*8,other=n.other||Infinity;const speed=Math.min(wifi,source,dest,other);
 const entries=[['Wi-Fi payload',wifi],['Source storage',source],['Destination storage',dest],['Other link',other]] as const;
 const slow=Math.min(wifi*0.8,source,dest,other),fast=Math.min(n.phy,wifi*1.2,source,dest,other),minutes=(s:number)=>n.size*8000/s/60;
 return {metrics:[m('Estimated Wi-Fi payload rate',wifi,'Mbps'),m('Modeled limiting payload rate',speed,'Mbps'),m('Limiting component',entries.filter(x=>x[1]===speed).map(x=>x[0]).join(' and ')),m('Modeled transfer time',minutes(speed),'min'),m('Time with lower Wi-Fi payload',minutes(slow),'min'),m('Time with higher Wi-Fi payload',minutes(fast),'min')],note:'The slowest entered component limits this steady-state estimate. Test both directions separately.'};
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
