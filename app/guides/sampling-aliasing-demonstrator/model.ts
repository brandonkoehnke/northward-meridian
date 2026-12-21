import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "signal",
    "label": "Input sine frequency",
    "default": "700",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "Hz",
    "note": ""
  },
  {
    "key": "rate",
    "label": "Sample rate",
    "default": "1000",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "Hz",
    "note": ""
  },
  {
    "key": "phase",
    "label": "Initial phase",
    "default": "30",
    "kind": "number",
    "rules": {
      "min": -360,
      "max": 360,
      "integer": false
    },
    "unit": "degrees",
    "note": ""
  },
  {
    "key": "intervals",
    "label": "Sample intervals to display",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 2,
      "max": 32,
      "integer": true
    },
    "unit": "intervals",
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
 const fold0=n.signal%n.rate,fold=fold0>n.rate/2?fold0-n.rate:fold0,phase=n.phase*Math.PI/180;
 const at=(f:number,t:number)=>Math.sin(2*Math.PI*f*t+phase),duration=n.intervals/n.rate;
 const samples=Array.from({length:n.intervals+1},(_,i)=>[i/n.rate,at(fold,i/n.rate)] as [number,number]);
 const curveCount=Math.max(241,Math.ceil(n.signal/n.rate*n.intervals*20)+1);
 const plot=n.signal/n.rate<=12?{title:"Sine input, folded sine and samples",xLabel:"Time (ms)",yLabel:"Normalized amplitude",series:[{name:"Original sine",points:Array.from({length:curveCount},(_,i)=>{const t=duration*i/(curveCount-1);return [t*1000,at(n.signal,t)] as [number,number];})},{name:"Folded sine",points:Array.from({length:321},(_,i)=>{const t=duration*i/320;return [t*1000,at(fold,t)] as [number,number];})},{name:"Samples",points:samples.map(([t,y])=>[t*1000,y] as [number,number]),dots:true}]}:undefined;
 return {metrics:[m("Alias frequency",Math.abs(fold),"Hz"),m("Nyquist frequency",n.rate/2,"Hz"),m("Signed folded frequency",fold,"Hz"),m("Sampling relation",n.signal>n.rate/2?"Above Nyquist: aliased":n.signal===n.rate/2?"At Nyquist: phase sensitive":"Below Nyquist")],table:{title:"Sample values",headers:["Index","Time (ms)","Normalized value"],rows:samples.map(([t,y],i)=>[String(i),fmt(t*1000),fmt(y)])},plot,note:plot?"The folded sine matches the sample positions; that does not identify the original waveform.":"Waveform is too dense to plot reliably at this scale. Numerical alias and sample table remain available."};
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
