import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "w1",
    "label": "A average operating power",
    "default": "40",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 2000,
      "integer": false
    },
    "unit": "W",
    "note": ""
  },
  {
    "key": "h1",
    "label": "A hours per day",
    "default": "24",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 24,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "f1",
    "label": "A replacement filter cost",
    "default": "60",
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
    "key": "i1",
    "label": "A filter interval",
    "default": "6",
    "kind": "number",
    "rules": {
      "min": 0.25,
      "max": 120,
      "integer": false
    },
    "unit": "months",
    "note": ""
  },
  {
    "key": "p1",
    "label": "A purchase price",
    "default": "200",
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
    "key": "w2",
    "label": "B average operating power",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 2000,
      "integer": false
    },
    "unit": "W",
    "note": ""
  },
  {
    "key": "h2",
    "label": "B hours per day",
    "default": "24",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 24,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "f2",
    "label": "B replacement filter cost",
    "default": "40",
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
    "key": "i2",
    "label": "B filter interval",
    "default": "6",
    "kind": "number",
    "rules": {
      "min": 0.25,
      "max": 120,
      "integer": false
    },
    "unit": "months",
    "note": ""
  },
  {
    "key": "p2",
    "label": "B purchase price",
    "default": "300",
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
    "key": "rate",
    "label": "Electricity rate",
    "default": "0.2",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10,
      "integer": false
    },
    "unit": "USD/kWh",
    "note": ""
  },
  {
    "key": "years",
    "label": "Comparison horizon",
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
 const a=n.w1*n.h1*365/1000,b=n.w2*n.h2*365/1000,fa=n.f1*12/n.i1,fb=n.f2*12/n.i2,ca=a*n.rate+fa,cb=b*n.rate+fb,ha=n.p1+ca*n.years,hb=n.p2+cb*n.years;
 return {metrics:[m('A annual operating cost',ca,'USD'),m('B annual operating cost',cb,'USD'),m('A annual electricity',a,'kWh'),m('B annual electricity',b,'kWh'),m('A annualized filters',fa,'USD'),m('B annualized filters',fb,'USD'),m('A horizon cost',ha,'USD'),m('B horizon cost',hb,'USD'),m('B minus A horizon cost',hb-ha,'USD')]};}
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
