import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "paid",
    "label": "Currently paid seats",
    "default": "50",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 1000000.0,
      "integer": true
    },
    "unit": "seats",
    "note": ""
  },
  {
    "key": "active",
    "label": "Active seats needed today",
    "default": "32",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": true
    },
    "unit": "seats",
    "note": ""
  },
  {
    "key": "buffer",
    "label": "Additional seats needed for expected growth",
    "default": "3",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": true
    },
    "unit": "seats",
    "note": ""
  },
  {
    "key": "minimum",
    "label": "Contract minimum paid seats",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": true
    },
    "unit": "seats",
    "note": ""
  },
  {
    "key": "rate",
    "label": "Price per paid seat per month",
    "default": "15",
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
    "key": "locked",
    "label": "Months before seat reduction is permitted",
    "default": "3",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 120,
      "integer": true
    },
    "unit": "months",
    "note": ""
  },
  {
    "key": "change",
    "label": "One-time verified change cost",
    "default": "25",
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
 if(n.active>n.paid)throw Error('Active seats cannot exceed current paid seats.');if(n.minimum>n.paid)throw Error('Current paid seats must meet the entered contract minimum.');const target=Math.max(n.minimum,n.active+n.buffer),remove=Math.max(0,n.paid-target),effective=Math.min(n.locked,n.months),current=n.paid*n.rate*n.months,revised=n.paid*n.rate*effective+target*n.rate*(n.months-effective)+(effective<n.months&&target!==n.paid?n.change:0);return {metrics:[m('Modeled right-sizing net savings',current-revised,'USD'),m('Current seat utilization',100*n.active/n.paid,'%'),m('Target paid seats after lock',target,'seats'),m('Potential removable seats',remove,'seats'),m('Current horizon cost',current,'USD'),m('Revised horizon cost',revised,'USD'),m('Current monthly cost per active seat',n.active>0?n.paid*n.rate/n.active:'No active seats',n.active>0?'USD':''),m('Monthly savings after lock',(n.paid-target)*n.rate,'USD')]};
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
