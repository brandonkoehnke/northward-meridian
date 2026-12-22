import { levelPayment } from "../../../lib/finance/amortization.ts";
import { amortizeLevelTerm } from "../../../lib/finance/fixed-term.ts";
import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "months",
    "label": "Comparison horizon",
    "default": "48",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 120,
      "integer": true
    },
    "unit": "months",
    "note": ""
  },
  {
    "key": "new",
    "label": "New car out-the-door price",
    "default": "35000",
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
    "key": "nd",
    "label": "New car cash down",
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
    "key": "nr",
    "label": "New car annual note interest rate",
    "default": "0",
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
    "key": "nt",
    "label": "New car loan term",
    "default": "60",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 120,
      "integer": true
    },
    "unit": "months",
    "note": ""
  },
  {
    "key": "no",
    "label": "New car annual running costs",
    "default": "2000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD/year",
    "note": ""
  },
  {
    "key": "nrepair",
    "label": "New car extra repair allowance over horizon",
    "default": "0",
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
    "key": "ns",
    "label": "New car resale at horizon",
    "default": "22000",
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
    "key": "used",
    "label": "Used car out-the-door price",
    "default": "23000",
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
    "key": "ud",
    "label": "Used car cash down",
    "default": "7000",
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
    "key": "ur",
    "label": "Used car annual note interest rate",
    "default": "0",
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
    "key": "ut",
    "label": "Used car loan term",
    "default": "60",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 120,
      "integer": true
    },
    "unit": "months",
    "note": ""
  },
  {
    "key": "uo",
    "label": "Used car annual running costs",
    "default": "2400",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD/year",
    "note": ""
  },
  {
    "key": "urepair",
    "label": "Used car extra repair allowance over horizon",
    "default": "2000",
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
    "key": "us",
    "label": "Used car resale at horizon",
    "default": "14000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD",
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


function loan(principal:number,ratePercent:number,term:number,months:number){
 if(principal<0)throw Error('Down payment cannot exceed the purchase price.');
 const raw=ratePercent/1200,rate=raw<1e-250?0:raw;
 const payment=levelPayment(principal,rate,term);
 const s=amortizeLevelTerm({principal,rate,term,periods:months,extra:0,events:[]});
 return {payment,interest:s.interest,paid:s.paid,balance:s.balance,rows:s.rows};
}

function evaluate(n:Record<string,number>):Result{
 const a=loan(n.new-n.nd,n.nr,n.nt,n.months),b=loan(n.used-n.ud,n.ur,n.ut,n.months),y=n.months/12;
 const x=n.nd+a.paid+a.balance+n.no*y+n.nrepair-n.ns,z=n.ud+b.paid+b.balance+n.uo*y+n.urepair-n.us;
 return {metrics:[m('New car total net cost',x,'USD'),m('Used car total net cost',z,'USD'),m('New minus used cost',x-z,'USD'),m('New monthly payment',a.payment,'USD'),m('Used monthly payment',b.payment,'USD'),m('New ending loan',a.balance,'USD'),m('Used ending loan',b.balance,'USD'),m('New interest through horizon',a.interest,'USD'),m('Used interest through horizon',b.interest,'USD')]};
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
