import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "cash",
    "label": "Starting liquid cash available for leave",
    "default": "10000",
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
    "key": "floor",
    "label": "Cash floor to retain",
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
    "key": "one",
    "label": "One-time costs paid at leave start",
    "default": "1500",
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
    "key": "w1",
    "label": "First leave phase duration",
    "default": "6",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 104,
      "integer": true
    },
    "unit": "weeks",
    "note": ""
  },
  {
    "key": "w2",
    "label": "Second leave phase duration",
    "default": "6",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 104,
      "integer": true
    },
    "unit": "weeks",
    "note": ""
  },
  {
    "key": "normal",
    "label": "Usual weekly take-home pay of person on leave",
    "default": "1000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "USD/week",
    "note": ""
  },
  {
    "key": "pay1",
    "label": "First phase weekly net leave pay",
    "default": "600",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "USD/week",
    "note": ""
  },
  {
    "key": "pay2",
    "label": "Second phase weekly net leave pay",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "USD/week",
    "note": ""
  },
  {
    "key": "other",
    "label": "Other reliable household weekly net income",
    "default": "500",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "USD/week",
    "note": ""
  },
  {
    "key": "expense1",
    "label": "First phase weekly household expenses including premiums",
    "default": "1100",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "USD/week",
    "note": ""
  },
  {
    "key": "expense2",
    "label": "Second phase weekly household expenses including premiums",
    "default": "1100",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "USD/week",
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
 const start=n.cash-n.one,a=n.pay1+n.other-n.expense1,b=n.pay2+n.other-n.expense2,p1=start+a*n.w1,end=p1+b*n.w2,minimum=Math.min(start,p1,end),gap=Math.max(0,n.floor-minimum),lost=(n.normal-n.pay1)*n.w1+(n.normal-n.pay2)*n.w2;
 return {metrics:[m('Additional starting cash needed to retain floor',gap,'USD'),m('Ending cash after leave',end,'USD'),m('Minimum cash during leave',minimum,'USD'),m('Starting cash after one-time costs',start,'USD'),m('Cash after first phase',p1,'USD'),m('First phase weekly net change',a,'USD'),m('Second phase weekly net change',b,'USD'),m('Modeled lost take-home pay',lost,'USD'),m('Total entered leave duration',n.w1+n.w2,'weeks'),m('Minimum starting cash for selected floor',Math.max(0,n.cash+ n.floor-minimum),'USD')]};}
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
