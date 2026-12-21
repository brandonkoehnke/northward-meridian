import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "x1",
    "label": "Reference value at point 1",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": -1000000000.0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "y1",
    "label": "Instrument indication at point 1",
    "default": "2",
    "kind": "number",
    "rules": {
      "min": -1000000000.0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "x2",
    "label": "Reference value at point 2",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": -1000000000.0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "y2",
    "label": "Instrument indication at point 2",
    "default": "102",
    "kind": "number",
    "rules": {
      "min": -1000000000.0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "mode",
    "label": "Known quantity",
    "default": "correct",
    "kind": "select",
    "options": [
      {
        "value": "correct",
        "label": "Indication: calculate corrected reference"
      },
      {
        "value": "forward",
        "label": "Reference: calculate expected indication"
      }
    ],
    "note": ""
  },
  {
    "key": "value",
    "label": "New reading or reference",
    "default": "52",
    "kind": "number",
    "rules": {
      "min": -1000000000.0,
      "max": 1000000000.0,
      "integer": false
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


function evaluate(n:Record<string,number>,input:Inputs):Result{const dx=n.x2-n.x1,dy=n.y2-n.y1;if(Math.abs(dx)<1e-9||Math.abs(dy)<1e-9)throw Error("Reference and indication spans must each be at least 1e-9 in magnitude.");const slope=dy/dx,offset=n.y1-slope*n.x1,correct=input.mode==="correct",x=correct?n.x1+(n.value-n.y1)/slope:n.value,y=correct?n.value:n.y1+slope*(x-n.x1),lo=Math.min(n.x1,n.x2),hi=Math.max(n.x1,n.x2);return {metrics:[m("Corrected or entered reference",x),m("Expected or entered indication",y),m("Slope (indication/reference)",slope),m("Indication intercept",offset),m("Reference interval status",x>=lo&&x<=hi?"Inside entered interval":"Extrapolation"),m("Inverse gain",1/slope)],table:{title:"Entered reference pairs",headers:["Point","Reference","Indication"],rows:[["1",fmt(n.x1),fmt(n.y1)],["2",fmt(n.x2),fmt(n.y2)],["New",fmt(x),fmt(y)]]}};}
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
  const result=evaluate(n,input);
  if(result.metrics.some(metric=>typeof metric.value==="number"&&!Number.isFinite(metric.value)))throw Error("Result exceeds the supported numerical range.");
  return {result,error:null};
 }catch(e){return {result:null,error:e instanceof Error?e.message:"Enter valid inputs."};}
}
