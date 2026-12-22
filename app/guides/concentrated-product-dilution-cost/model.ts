import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "volume",
    "label": "Purchased concentrate volume",
    "default": "1000",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 100000000.0,
      "integer": false
    },
    "unit": "mL",
    "note": ""
  },
  {
    "key": "price",
    "label": "Concentrate purchase price",
    "default": "12",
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
    "key": "con",
    "label": "Concentrate parts in verified label ratio",
    "default": "1",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 10000,
      "integer": false
    },
    "unit": "parts",
    "note": ""
  },
  {
    "key": "water",
    "label": "Water parts in verified label ratio",
    "default": "9",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000,
      "integer": false
    },
    "unit": "parts",
    "note": ""
  },
  {
    "key": "waterPrice",
    "label": "Water cost",
    "default": "0.01",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100,
      "integer": false
    },
    "unit": "USD/L",
    "note": ""
  },
  {
    "key": "loss",
    "label": "Prepared volume discarded or lost",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 99,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "rtuVolume",
    "label": "Ready-to-use package volume",
    "default": "750",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 100000000.0,
      "integer": false
    },
    "unit": "mL",
    "note": ""
  },
  {
    "key": "rtuPrice",
    "label": "Ready-to-use package price",
    "default": "4",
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
 const c=n.volume/1000,w=c*n.water/n.con,prepared=c+w,usable=prepared*(1-n.loss/100),total=n.price+w*n.waterPrice,unit=total/usable,rtu=n.rtuPrice/(n.rtuVolume/1000);return {metrics:[m('Concentrate cost per usable liter',unit,"USD/L"),m('Ready-to-use cost per liter',rtu,"USD/L"),m('Ready-to-use minus concentrate per liter',rtu-unit,"USD/L"),m('Prepared volume',prepared,'L'),m('Usable volume after loss',usable,'L'),m('Total preparation cost',total,'USD'),m('Equal-cost concentrate purchase price',rtu*usable-w*n.waterPrice,'USD')]};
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
