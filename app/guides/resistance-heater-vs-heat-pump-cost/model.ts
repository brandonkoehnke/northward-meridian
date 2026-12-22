import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "kw",
    "label": "Resistance heater equivalent heat output",
    "default": "5",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000,
      "integer": false
    },
    "unit": "kW",
    "note": ""
  },
  {
    "key": "hours",
    "label": "Equivalent full-load heating hours per year",
    "default": "1200",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 8760,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "cop",
    "label": "Heat pump seasonal COP excluding backup",
    "default": "3",
    "kind": "number",
    "rules": {
      "min": 0.1,
      "max": 10,
      "integer": false
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "backup",
    "label": "Delivered heat share from resistance backup",
    "default": "20",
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
    "key": "r1",
    "label": "Resistance scenario electricity rate",
    "default": "0.2",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10,
      "integer": false
    },
    "unit": "USD/kWh",
    "note": ""
  },
  {
    "key": "r2",
    "label": "Heat pump scenario electricity rate",
    "default": "0.2",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10,
      "integer": false
    },
    "unit": "USD/kWh",
    "note": ""
  },
  {
    "key": "premium",
    "label": "Additional heat pump installed cost",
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
    "key": "years",
    "label": "Comparison horizon",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 40,
      "integer": true
    },
    "unit": "years",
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
 const q=n.kw*n.hours,b=n.backup/100,e=q*((1-b)/n.cop+b),a=q*n.r1,c=e*n.r2,s=a-c,d=n.r2>0?n.r1/n.r2-b:0;
 const threshold=q===0?'No delivered heat':n.r2===0?'No heat pump energy charge':b===1?'COP does not affect all-backup case':d<=0?'No finite positive threshold':(1-b)/d;
 return {metrics:[m('Annual operating savings',s,'USD'),m('Annual delivered heat',q,'kWh'),m('Heat pump scenario electricity',e,'kWh'),m('Resistance annual cost',a,'USD'),m('Heat pump annual cost',c,'USD'),m('Operating break-even COP',threshold,''),m('Simple premium payback',n.premium===0?0:s>0?n.premium/s:'No positive savings',n.premium===0||s>0?'years':''),m('Horizon net savings',s*n.years-n.premium,'USD')]};}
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
