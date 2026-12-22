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
    "key": "cash",
    "label": "Cash out-the-door price",
    "default": "30000",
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
    "key": "finance",
    "label": "Financed out-the-door price including financed fees",
    "default": "30000",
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
    "key": "fees",
    "label": "Additional financing fees paid upfront",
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
    "key": "down",
    "label": "Finance cash down payment",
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
    "key": "rate",
    "label": "Annual note interest rate",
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
    "key": "term",
    "label": "Loan term",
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
    "key": "months",
    "label": "Comparison horizon",
    "default": "36",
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
    "key": "growth",
    "label": "Assumed annual effective after-tax cash return",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": -90,
      "max": 100,
      "integer": false
    },
    "unit": "%",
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
 const a=loan(n.finance-n.down,n.rate,n.term,n.months),r=Math.log1p(n.growth/100)/12;
 const retained=n.cash-n.down-n.fees,terminal=retained*Math.exp(r*n.months),futurePayments=a.rows.reduce((sum,row)=>sum+row.paid*Math.exp(r*(n.months-row.period)),0),advantage=n.growth===0?n.cash-n.finance-n.fees-a.interest:terminal-futurePayments-a.balance;
 return {metrics:[m('Finance terminal cash advantage',advantage,'USD'),m('Cash retained at signing by financing',retained,'USD'),m('Monthly finance payment',a.payment,'USD'),m('Interest through horizon',a.interest,'USD'),m('Remaining loan at horizon',a.balance,'USD'),m('Future value of retained cash',terminal,'USD'),m('Future value of financing payments',futurePayments,'USD'),m('Nominal finance cost minus cash price',n.finance+n.fees+a.interest-n.cash,'USD')],note:'Positive terminal advantage means financing retains more modeled cash after settling debt; the assumed return is not guaranteed.'};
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
