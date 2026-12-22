import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "driver",
    "label": "Driver pitch diameter",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": ""
  },
  {
    "key": "driven",
    "label": "Driven pitch diameter",
    "default": "200",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": ""
  },
  {
    "key": "rpm",
    "label": "Driver speed",
    "default": "1200",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "RPM",
    "note": ""
  },
  {
    "key": "center",
    "label": "Center distance",
    "default": "400",
    "kind": "number",
    "rules": {
      "min": 0.001,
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


function evaluate(n:Record<string,number>):Result{if(n.center<(n.driver+n.driven)/2)throw Error("Pitch circles overlap at the entered center distance.");const r=Math.abs(n.driver-n.driven)/2,theta=Math.asin(r/n.center),length=2*Math.sqrt((n.center-r)*(n.center+r))+Math.PI*(n.driver+n.driven)/2+2*r*theta;return {metrics:[m("Driven speed",n.rpm*n.driver/n.driven,"RPM"),m("Reduction ratio",n.driven/n.driver),m("Belt speed",Math.PI*n.driver*n.rpm/60000,"m/s"),m("Ideal open belt pitch length",length,"mm"),m("Small pulley wrap",180-2*theta*180/Math.PI,"°")]};}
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
