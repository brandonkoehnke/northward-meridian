import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "lead",
    "label": "Screw lead",
    "default": "5",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 10000,
      "integer": false
    },
    "unit": "mm/rev",
    "note": ""
  },
  {
    "key": "ratio",
    "label": "Motor turns per screw turn",
    "default": "2",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000,
      "integer": false
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "steps",
    "label": "Full motor steps per revolution",
    "default": "200",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 100000,
      "integer": true
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "micro",
    "label": "Microsteps per full step",
    "default": "16",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 1024,
      "integer": true
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "speed",
    "label": "Requested linear speed",
    "default": "50",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100000,
      "integer": false
    },
    "unit": "mm/s",
    "note": ""
  },
  {
    "key": "distance",
    "label": "Requested travel",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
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


function evaluate(n:Record<string,number>):Result{const travel=n.lead/n.ratio,per=n.steps*n.micro/travel,rpm=n.speed/travel*60,pulses=n.distance*per;if(!Number.isSafeInteger(Math.round(pulses)))throw Error("Requested pulse count exceeds supported integer range.");return {metrics:[m("Travel per motor revolution",travel,"mm/rev"),m("Command increments per mm",per),m("Theoretical increment",1000/per,"µm"),m("Motor speed",rpm,"RPM"),m("Pulse frequency",n.speed*per,"Hz"),m("Nearest whole command increments",Math.round(pulses)),m("Theoretical commanded travel",Math.round(pulses)/per,"mm")],note:"Nearest increment uses positive half-up rounding. Command quantization is not a mechanical error bound."};}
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
