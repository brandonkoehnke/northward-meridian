import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "rs",
    "label": "Source resistance",
    "default": "10000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "Ω",
    "note": ""
  },
  {
    "key": "rp",
    "label": "Probe input resistance",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "MΩ",
    "note": ""
  },
  {
    "key": "cp",
    "label": "Probe input capacitance",
    "default": "15",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "pF",
    "note": ""
  },
  {
    "key": "f",
    "label": "Signal frequency",
    "default": "1000000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000000.0,
      "integer": false
    },
    "unit": "Hz",
    "note": ""
  },
  {
    "key": "rated",
    "label": "Entered probe and scope bandwidth",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "MHz",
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
 const rp=n.rp*1e6,dc=rp/(n.rs+rp),r=n.rs*rp/(n.rs+rp),tau=r*n.cp*1e-12,relative=1/Math.hypot(1,2*Math.PI*n.f*tau);
 return {metrics:[m("DC amplitude retained",dc*100,"%"),m("Amplitude retained at signal frequency",100*dc*relative,"%"),m("Loading pole",tau===0?"No finite RC pole":1/(2*Math.PI*tau)/1e6,"MHz"),m("Time constant",tau*1e9,"ns"),m("Signal / rated bandwidth",n.f/(n.rated*1e6)*100,"%")],note:"The entered bandwidth is an independent comparison, not an additional cascaded attenuation factor."};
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
