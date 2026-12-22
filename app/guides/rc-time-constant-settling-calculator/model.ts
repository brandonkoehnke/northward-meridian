import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "r",
    "label": "Resistance",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 1e-09,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "kΩ",
    "note": ""
  },
  {
    "key": "c",
    "label": "Capacitance",
    "default": "0.1",
    "kind": "number",
    "rules": {
      "min": 1e-09,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "µF",
    "note": ""
  },
  {
    "key": "initial",
    "label": "Initial voltage",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": -1000,
      "max": 1000,
      "integer": false
    },
    "unit": "V",
    "note": ""
  },
  {
    "key": "final",
    "label": "Final voltage",
    "default": "5",
    "kind": "number",
    "rules": {
      "min": -1000,
      "max": 1000,
      "integer": false
    },
    "unit": "V",
    "note": ""
  },
  {
    "key": "percent",
    "label": "Target percent of step completed",
    "default": "99",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 99.9999,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "elapsed",
    "label": "Evaluate at elapsed time",
    "default": "1",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000000.0,
      "integer": false
    },
    "unit": "ms",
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
 const tau=n.r*n.c,cutoff=1000/(2*Math.PI*tau),target=-tau*Math.log1p(-n.percent/100),voltage=(t:number)=>n.initial+(n.final-n.initial)*(-Math.expm1(-t/tau));
 const xmax=Math.max(5*tau,target),points=Array.from({length:101},(_,i)=>[xmax*i/100,voltage(xmax*i/100)] as [number,number]);
 return {metrics:[m("Time constant",tau,"ms"),m("Cutoff frequency",cutoff,"Hz"),m("Time to target",target,"ms"),m("Voltage at elapsed time",voltage(n.elapsed),"V"),m("Target voltage",n.initial+(n.final-n.initial)*n.percent/100,"V")],table:{title:"Response at selected time constants",headers:["Time (ms)","Voltage (V)"],rows:[0,1,2,3,4,5].map(k=>[fmt(k*tau),fmt(voltage(k*tau))])},plot:{title:"Ideal step response",xLabel:"Time (ms)",yLabel:"Voltage (V)",series:[{name:"Capacitor voltage",points}]},note:"The response approaches the final voltage asymptotically. A 100% settling target has no finite time."};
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
