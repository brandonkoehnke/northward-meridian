import { amortizeEnteredPayment, minimumLevelPayment } from "../../../lib/finance/entered-loan.ts";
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
    "label": "Balance to transfer",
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
    "key": "old",
    "label": "Existing annual interest rate",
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
    "key": "fee",
    "label": "Transfer fee percent",
    "default": "3",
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
    "key": "fixed",
    "label": "Minimum transfer fee",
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
    "key": "promo",
    "label": "Promotional annual interest rate",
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
    "key": "promomonths",
    "label": "Promotional months",
    "default": "12",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 60,
      "integer": true
    },
    "unit": "months",
    "note": ""
  },
  {
    "key": "after",
    "label": "Post-promotion annual interest rate",
    "default": "22",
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
    "key": "pay",
    "label": "Equal monthly payment budget",
    "default": "500",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD/month",
    "note": ""
  },
  {
    "key": "months",
    "label": "Comparison horizon",
    "default": "18",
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

function entered(principal:number,rate:number,payment:number,periods:number){return amortizeEnteredPayment({principal,annualRatePercent:rate,payment,periods,extra:0,events:[]});}
function evaluate(n:Record<string,number>):Result{
 const fee=n.balance===0?0:Math.max(n.fixed,n.balance*n.fee/100),principal=n.balance+fee,p=Math.min(n.promomonths,n.months),old=entered(n.balance,n.old,n.pay,n.months),first=entered(principal,n.promo,n.pay,p),second=n.months>p?entered(first.balance,n.after,n.pay,n.months-p):null,total=fee+first.interest+(second?.interest??0),target=minimumLevelPayment(principal,n.promo,n.promomonths);
 const promoEnd=p===n.promomonths?first.balance:entered(principal,n.promo,n.pay,n.promomonths).balance;let ai=0,bi=fee,crossover:number|string=fee===0?0:'Not reached within horizon';
 for(let i=0;i<n.months;i++){ai+=old.rows[i]?.interest??0;bi+=(i<p?first.rows[i]?.interest:second?.rows[i-p]?.interest)??0;if(typeof crossover==='string'&&ai>=bi)crossover=i+1;}
 return {metrics:[m('Transfer borrowing cost savings',old.interest-total,'USD'),m('Transfer fee',fee,'USD'),m('Existing horizon interest',old.interest,'USD'),m('Transfer horizon interest and fee',total,'USD'),m('Existing ending balance',old.balance,'USD'),m('Transfer ending balance',second?.balance??first.balance,'USD'),m('Balance at promotional deadline',promoEnd,'USD'),m('Payment to clear during promotion',target,'USD'),m('First modeled cost crossover',crossover,typeof crossover==='number'?'months':'')]};}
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
