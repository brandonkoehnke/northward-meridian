import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "miles",
    "label": "Annual miles",
    "default": "12000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 500000,
      "integer": false
    },
    "unit": "mi/year",
    "note": ""
  },
  {
    "key": "city",
    "label": "City share of miles",
    "default": "50",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "gcity",
    "label": "Gas car city MPG",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 300,
      "integer": false
    },
    "unit": "mpg",
    "note": ""
  },
  {
    "key": "ghwy",
    "label": "Gas car highway MPG",
    "default": "30",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 300,
      "integer": false
    },
    "unit": "mpg",
    "note": ""
  },
  {
    "key": "hcity",
    "label": "Hybrid city MPG",
    "default": "40",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 300,
      "integer": false
    },
    "unit": "mpg",
    "note": ""
  },
  {
    "key": "hhwy",
    "label": "Hybrid highway MPG",
    "default": "40",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 300,
      "integer": false
    },
    "unit": "mpg",
    "note": ""
  },
  {
    "key": "fuel",
    "label": "Gasoline price",
    "default": "4",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 30,
      "integer": false
    },
    "unit": "USD/gal",
    "note": ""
  },
  {
    "key": "premium",
    "label": "Hybrid net purchase premium",
    "default": "3000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "extra",
    "label": "Hybrid additional annual non-fuel cost",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": -1000000.0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "USD/year",
    "note": ""
  },
  {
    "key": "years",
    "label": "Ownership horizon",
    "default": "5",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 40,
      "integer": true
    },
    "unit": "years",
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
 const city=n.miles*n.city/100,hwy=n.miles-city,g=city/n.gcity+hwy/n.ghwy,h=city/n.hcity+hwy/n.hhwy,s=(g-h)*n.fuel-n.extra;
 return {metrics:[m('Annual net hybrid savings',s,'USD'),m('Gas car annual gallons',g,'gal'),m('Hybrid annual gallons',h,'gal'),m('Annual fuel savings',(g-h)*n.fuel,'USD'),m('Simple premium payback',n.premium===0?0:s>0?n.premium/s:'No positive annual savings',n.premium===0||s>0?'years':''),m('Net savings after premium over horizon',s*n.years-n.premium,'USD')]};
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
