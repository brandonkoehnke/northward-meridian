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
    "label": "Forward ownership months",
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
    "key": "residual",
    "label": "Contractual buyout price",
    "default": "19000",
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
    "label": "Buyout taxes and fees",
    "default": "1000",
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
    "key": "market",
    "label": "Current private-market value estimate",
    "default": "21000",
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
    "key": "bd",
    "label": "Buyout cash down",
    "default": "5000",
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
    "label": "Buyout annual note rate",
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
    "key": "bt",
    "label": "Buyout loan term",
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
    "key": "bo",
    "label": "Buyout annual running costs",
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
    "key": "bs",
    "label": "Buyout resale at horizon",
    "default": "12000",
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
    "key": "return",
    "label": "Return mileage, wear and disposition charges",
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
    "key": "price",
    "label": "Alternative vehicle out-the-door price",
    "default": "26000",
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
    "key": "rd",
    "label": "Alternative cash down",
    "default": "5000",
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
    "key": "rr",
    "label": "Alternative annual note rate",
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
    "key": "rt",
    "label": "Alternative loan term",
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
    "key": "ro",
    "label": "Alternative annual running costs",
    "default": "1700",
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
    "key": "rs",
    "label": "Alternative resale at horizon",
    "default": "17000",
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
 const p=n.residual+n.fees,a=loan(p-n.bd,n.br,n.bt,n.months),b=loan(n.price-n.rd,n.rr,n.rt,n.months),y=n.months/12;
 const buy=n.bd+a.paid+a.balance+n.bo*y-n.bs,ret=n.return+n.rd+b.paid+b.balance+n.ro*y-n.rs;
 return {metrics:[m('Buyout forward net cost',buy,'USD'),m('Return and replace net cost',ret,'USD'),m('Return minus buyout cost',ret-buy,'USD'),m('All-in buyout quote',p,'USD'),m('Market value minus all-in buyout',n.market-p,'USD'),m('Buyout upfront cash',n.bd,'USD'),m('Return and replacement upfront cash',n.return+n.rd,'USD'),m('Buyout ending loan',a.balance,'USD'),m('Replacement ending loan',b.balance,'USD')]};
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
