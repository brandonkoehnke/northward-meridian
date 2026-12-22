import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "pages",
    "label": "Pages in a representative month",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": true
    },
    "unit": "pages",
    "note": ""
  },
  {
    "key": "months",
    "label": "Comparison months",
    "default": "12",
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
    "key": "plan",
    "label": "Monthly subscription price",
    "default": "6",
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
    "key": "included",
    "label": "Included pages per month",
    "default": "50",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": true
    },
    "unit": "pages",
    "note": ""
  },
  {
    "key": "block",
    "label": "Extra pages per charged block",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 1000000.0,
      "integer": true
    },
    "unit": "pages",
    "note": ""
  },
  {
    "key": "blockPrice",
    "label": "Price per extra block",
    "default": "1.5",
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
    "key": "cartridge",
    "label": "Replacement cartridge set price",
    "default": "45",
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
    "key": "yield",
    "label": "Effective usable pages per cartridge set",
    "default": "300",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "pages",
    "note": ""
  },
  {
    "key": "setup",
    "label": "Extra subscription setup/exit costs",
    "default": "0",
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


function evaluate(n:Record<string,number>):Result{
 const blocks=Math.ceil(Math.max(0,n.pages-n.included)/n.block),sub=(n.plan+blocks*n.blockPrice)*n.months+n.setup,cart=n.pages*n.months*n.cartridge/n.yield;return {metrics:[m('Cartridge minus subscription cost',cart-sub,'USD'),m('Subscription horizon cost',sub,'USD'),m('Cartridge horizon consumption cost',cart,'USD'),m('Extra billed blocks per month',blocks,'blocks'),m('Total pages',n.pages*n.months,'pages'),m('Subscription average cost per page',n.pages>0?sub/(n.pages*n.months):'No pages printed',n.pages>0?"USD/page":''),m('Cartridge cost per effective page',n.cartridge/n.yield,"USD/page")]};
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
