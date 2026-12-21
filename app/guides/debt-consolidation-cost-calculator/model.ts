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
    "key": "a",
    "label": "Existing debt A balance",
    "default": "6000",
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
    "key": "ar",
    "label": "Debt A annual note rate",
    "default": "12",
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
    "key": "at",
    "label": "Debt A remaining term",
    "default": "24",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 600,
      "integer": true
    },
    "unit": "months",
    "note": ""
  },
  {
    "key": "b",
    "label": "Existing debt B balance",
    "default": "4000",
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
    "key": "br",
    "label": "Debt B annual note rate",
    "default": "18",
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
    "key": "bt",
    "label": "Debt B remaining term",
    "default": "24",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 600,
      "integer": true
    },
    "unit": "months",
    "note": ""
  },
  {
    "key": "nr",
    "label": "New annual note rate",
    "default": "8",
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
    "label": "New loan term",
    "default": "36",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 600,
      "integer": true
    },
    "unit": "months",
    "note": ""
  },
  {
    "key": "cashfee",
    "label": "New fees paid in cash",
    "default": "100",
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
    "key": "roll",
    "label": "New fees financed",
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
    "key": "mode",
    "label": "New payment scenario",
    "default": "quote",
    "kind": "select",
    "options": [
      {
        "value": "quote",
        "label": "Quoted required payment"
      },
      {
        "value": "matched",
        "label": "At least existing initial combined payment"
      }
    ],
    "note": ""
  },
  {
    "key": "months",
    "label": "Comparison horizon",
    "default": "24",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 600,
      "integer": true
    },
    "unit": "months",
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

function loan(principal:number,ratePercent:number,term:number,months:number,extra=0){if(principal<0)throw Error('The loan principal cannot be negative.');const rate=ratePercent/1200;const stable=rate<1e-250?0:rate;const payment=levelPayment(principal,stable,term);const s=amortizeLevelTerm({principal,rate:stable,term,periods:months,extra,events:[]});return {...s,payment};}
function evaluate(n:Record<string,number>,input:Inputs):Result{
 const a=loan(n.a,n.ar,n.at,n.months),b=loan(n.b,n.br,n.bt,n.months),p=n.a+n.b+n.roll,base=loan(p,n.nr,n.nt,n.months),initial=a.payment+b.payment,extra=input.mode==='matched'?Math.max(0,initial-base.payment):0,c=extra>0?loan(p,n.nr,n.nt,n.months,extra):base,oldcost=a.interest+b.interest,newcost=c.interest+n.roll+n.cashfee;
 return {metrics:[m('Consolidation borrowing cost savings',oldcost-newcost,'USD'),m('Existing initial monthly payment',initial,'USD'),m('New required monthly payment',base.payment,'USD'),m('New modeled monthly payment',base.payment+extra,'USD'),m('Existing horizon interest',oldcost,'USD'),m('New horizon interest and fees',newcost,'USD'),m('Existing ending debt',a.balance+b.balance,'USD'),m('New ending debt',c.balance,'USD'),m('Existing cash paid',a.paid+b.paid,'USD'),m('New cash paid including upfront fees',c.paid+n.cashfee,'USD'),m('Total new fees',n.roll+n.cashfee,'USD')]};}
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
