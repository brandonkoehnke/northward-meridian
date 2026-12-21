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
    "key": "price",
    "label": "Same home purchase price",
    "default": "300000",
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
    "key": "cash",
    "label": "Available liquid cash before closing",
    "default": "90000",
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
    "label": "Desired cash reserve after closing",
    "default": "20000",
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
    "key": "term",
    "label": "Common mortgage term",
    "default": "360",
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
    "key": "months",
    "label": "Comparison horizon",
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
    "key": "a",
    "label": "A down payment",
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
    "key": "ar",
    "label": "A annual note rate",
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
    "key": "afee",
    "label": "A closing costs paid in cash",
    "default": "8000",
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
    "key": "apmi",
    "label": "A monthly mortgage insurance",
    "default": "120",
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
    "key": "apm",
    "label": "A quoted mortgage insurance months",
    "default": "60",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 600,
      "integer": true
    },
    "unit": "months",
    "note": ""
  },
  {
    "key": "b",
    "label": "B down payment",
    "default": "60000",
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
    "label": "B annual note rate",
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
    "key": "bfee",
    "label": "B closing costs paid in cash",
    "default": "8000",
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
    "key": "bpmi",
    "label": "B monthly mortgage insurance",
    "default": "0",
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
    "key": "bpm",
    "label": "B quoted mortgage insurance months",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": 0,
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
function evaluate(n:Record<string,number>):Result{
 if(n.a>n.price||n.b>n.price)throw Error('Down payment cannot exceed purchase price.');const a=loan(n.price-n.a,n.ar,n.term,n.months),b=loan(n.price-n.b,n.br,n.term,n.months),ca=n.cash-n.a-n.afee,cb=n.cash-n.b-n.bfee,pa=n.price===n.a?0:n.apmi*Math.min(n.apm,n.months,n.term),pb=n.price===n.b?0:n.bpmi*Math.min(n.bpm,n.months,n.term),ac=a.interest+n.afee+pa,bc=b.interest+n.bfee+pb;
 return {metrics:[m('A liquid cash after closing',ca,'USD'),m('B liquid cash after closing',cb,'USD'),m('A reserve shortfall',Math.max(0,n.floor-ca),'USD'),m('B reserve shortfall',Math.max(0,n.floor-cb),'USD'),m('A initial principal, interest and mortgage insurance',a.payment+(n.apm>0&&n.price>n.a?n.apmi:0),'USD'),m('B initial principal, interest and mortgage insurance',b.payment+(n.bpm>0&&n.price>n.b?n.bpmi:0),'USD'),m('A horizon mortgage insurance',pa,'USD'),m('B horizon mortgage insurance',pb,'USD'),m('A horizon borrowing and closing cost',ac,'USD'),m('B horizon borrowing and closing cost',bc,'USD'),m('B borrowing cost savings',ac-bc,'USD'),m('A ending loan balance',a.balance,'USD'),m('B ending loan balance',b.balance,'USD')]};}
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
