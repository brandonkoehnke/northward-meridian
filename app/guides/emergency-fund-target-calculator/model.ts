import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "housing",
    "label": "Essential housing and utilities",
    "default": "1600",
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
    "key": "food",
    "label": "Essential food and household costs",
    "default": "600",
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
    "key": "debt",
    "label": "Required debt payments",
    "default": "400",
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
    "key": "other",
    "label": "Other essential monthly costs",
    "default": "400",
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
    "key": "income",
    "label": "Reliable monthly income during disruption",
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
    "key": "cash",
    "label": "Liquid cash reserved for emergencies",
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
    "key": "shock",
    "label": "Separate one-time emergency reserve",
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
    "key": "low",
    "label": "Lower target runway",
    "default": "3",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 120,
      "integer": false
    },
    "unit": "months",
    "note": ""
  },
  {
    "key": "high",
    "label": "Higher target runway",
    "default": "6",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 120,
      "integer": false
    },
    "unit": "months",
    "note": ""
  },
  {
    "key": "save",
    "label": "Monthly contribution to reserve",
    "default": "500",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD/month",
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
 if(n.high<n.low)throw Error('Higher runway target must be at least the lower target.');const essentials=n.housing+n.food+n.debt+n.other,b=Math.max(0,essentials-n.income),a=n.shock+b*n.low,h=n.shock+b*n.high,g=Math.max(0,h-n.cash);
 return {metrics:[m('Higher reserve target',h,'USD'),m('Lower reserve target',a,'USD'),m('Essential monthly expenses',essentials,'USD'),m('Monthly net cash burn',b,'USD'),m('Runway after separate shock reserve',b>0?Math.max(0,n.cash-n.shock)/b:'No modeled recurring draw',b>0?'months':''),m('One-time reserve shortfall',Math.max(0,n.shock-n.cash),'USD'),m('Gap to higher target',g,'USD'),m('Months to higher target',g===0?0:n.save>0?Math.ceil(g/n.save):'No monthly contribution',g===0||n.save>0?'months':'')]};}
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
