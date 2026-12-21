import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "planned",
    "label": "Planned production time",
    "default": "480",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 525600,
      "integer": false
    },
    "unit": "min",
    "note": ""
  },
  {
    "key": "run",
    "label": "Actual run time",
    "default": "420",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 525600,
      "integer": false
    },
    "unit": "min",
    "note": ""
  },
  {
    "key": "cycle",
    "label": "Ideal cycle time per unit",
    "default": "30",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 86400,
      "integer": false
    },
    "unit": "s",
    "note": ""
  },
  {
    "key": "total",
    "label": "Total units produced",
    "default": "800",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
      "integer": true
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "good",
    "label": "First-pass good units",
    "default": "760",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
      "integer": true
    },
    "unit": "",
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


function evaluate(n:Record<string,number>):Result{if(n.run>n.planned||n.good>n.total||n.run===0&&n.total>0)throw Error("Run time and counts are inconsistent with the planned interval.");const productive=n.total*n.cycle,runSeconds=n.run*60;if(productive>runSeconds+1e-9*Math.max(1,runSeconds))throw Error("Performance exceeds 100%; review the ideal cycle and counts.");const a=n.run/n.planned,p=n.run>0?productive/runSeconds:null,q=n.total>0?n.good/n.total:null,oee=n.good*n.cycle/(n.planned*60);return {metrics:[m("OEE",oee*100,"%"),m("Availability",a*100,"%"),m("Performance",p===null?"Not defined":p*100,p===null?"":"%"),m("Quality",q===null?"Not defined":q*100,q===null?"":"%"),m("Good throughput",n.good/(n.planned/60),"units/h"),m("Observed run throughput",n.run>0?n.total/(n.run/60):"Not defined",n.run>0?"units/h":""),m("Ideal planned output",n.planned*60/n.cycle,"units")],note:"OEE uses the direct good-count formula even when zero production makes individual factors undefined."};}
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
