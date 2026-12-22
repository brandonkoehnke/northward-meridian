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
    "key": "balance",
    "label": "Mortgage principal",
    "default": "240000",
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
    "key": "r15",
    "label": "15-year annual note rate",
    "default": "5.5",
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
    "key": "r30",
    "label": "30-year annual note rate",
    "default": "6",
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
    "key": "months",
    "label": "Inspect loan balances after this many months",
    "default": "60",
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
    "key": "mode",
    "label": "Payment comparison",
    "default": "required",
    "kind": "select",
    "options": [
      {
        "value": "required",
        "label": "Required payments only"
      },
      {
        "value": "matched",
        "label": "Use higher required payment for both"
      }
    ],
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
 const a=loan(n.balance,n.r15,180,360),b=loan(n.balance,n.r30,360,360),budget=Math.max(a.payment,b.payment),x=input.mode==='matched'?loan(n.balance,n.r15,180,360,budget-a.payment):a,y=input.mode==='matched'?loan(n.balance,n.r30,360,360,budget-b.payment):b,bal=(v:typeof a)=>v.rows[n.months-1]?.closing??0;
 return {metrics:[m('15-year required monthly payment',a.payment,'USD'),m('30-year required monthly payment',b.payment,'USD'),m('15-year contractual lifetime interest',a.interest,'USD'),m('30-year contractual lifetime interest',b.interest,'USD'),m('15-year modeled monthly payment',input.mode==='matched'?budget:a.payment,'USD'),m('30-year modeled monthly payment',input.mode==='matched'?budget:b.payment,'USD'),m('15-year modeled lifetime interest',x.interest,'USD'),m('30-year modeled lifetime interest',y.interest,'USD'),m('15-year balance at selected month',bal(x),'USD'),m('30-year balance at selected month',bal(y),'USD'),m('15-year modeled payoff',x.payoffMonth??'Not paid off',x.payoffMonth===null?'':'months'),m('30-year modeled payoff',y.payoffMonth??'Not paid off',y.payoffMonth===null?'':'months')]};}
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
