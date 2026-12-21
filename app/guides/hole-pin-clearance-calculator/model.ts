import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "hmin",
    "label": "Minimum hole diameter",
    "default": "10.02",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": "Plain decimal millimeters; at most six decimal places."
  },
  {
    "key": "hmax",
    "label": "Maximum hole diameter",
    "default": "10.05",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": "Plain decimal millimeters; at most six decimal places."
  },
  {
    "key": "pmin",
    "label": "Minimum pin diameter",
    "default": "9.98",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": "Plain decimal millimeters; at most six decimal places."
  },
  {
    "key": "pmax",
    "label": "Maximum pin diameter",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": "Plain decimal millimeters; at most six decimal places."
  }
];
export function visibleField(field:Field,input:Inputs):boolean{return !field.when||field.when.values.includes(input[field.when.key]);}
export const defaults:Inputs=Object.fromEntries(fields.map(f=>[f.key,f.default]));
export function fmt(n:number):string{
 const a=Math.abs(n);
 if(a!==0&&(a<0.00000005||a>=1e15))return n.toExponential(4);
 return new Intl.NumberFormat("en-US",{maximumFractionDigits:7}).format(n===0?0:n);
}
export function formatMetric(metric:Metric):string{
 const {value,unit}=metric;
 if(typeof value==="string")return value;
 if(unit==="USD")return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(value);
 return fmt(value)+(unit?" "+unit:"");
}
function m(label:string,value:number|string,unit=""):Metric{return {label,value,unit};}


function dimension(s:string,allowNegative=false):number{
 if(!/^[+-]?(?:\d+(?:\.\d{0,6})?|\.\d{1,6})$/.test(s.trim()))throw Error("Use plain decimal dimensions with at most six decimal places.");
 const v=Number(s),scaled=Math.round(v*1e6);if(!Number.isSafeInteger(scaled)||Math.abs(v)>1e6||(!allowNegative&&scaled<0))throw Error("Dimension outside the supported range.");return scaled;
}

function evaluate(input:Inputs):Result{const h0=dimension(input.hmin),h1=dimension(input.hmax),p0=dimension(input.pmin),p1=dimension(input.pmax);if(h0<=0||p0<=0||h0>h1||p0>p1)throw Error("Enter positive ordered minimum and maximum diameters.");const lo=h0-p1,hi=h1-p0,label=lo>0?"Clearance throughout":hi<0?"Interference throughout":lo===0&&hi===0?"Line-to-line only":lo===0?"Clearance or line-to-line":hi===0?"Interference or line-to-line":"Transition: both possible";return {metrics:[m("Minimum diametral clearance",lo/1e6,"mm"),m("Maximum diametral clearance",hi/1e6,"mm"),m("Fit interval classification",label),m("Minimum concentric radial gap",lo/2e6,"mm"),m("Maximum concentric radial gap",hi/2e6,"mm")]};}
export function calculate(input:Inputs):Outcome{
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
   }else if(f.kind==="select"){
    if(!f.options.some(o=>o.value===draft))throw Error(`${f.label}: select a listed option.`);
   }else if(draft.length>f.maxLength||(!f.optional&&!draft.trim()))throw Error(`${f.label}: enter a value within the stated length limit.`);
  }
  const result=evaluate(input);
  if(result.metrics.some(metric=>typeof metric.value==="number"&&!Number.isFinite(metric.value)))throw Error("Result exceeds the supported numerical range.");
  return {result,error:null};
 }catch(e){return {result:null,error:e instanceof Error?e.message:"Enter valid inputs."};}
}
