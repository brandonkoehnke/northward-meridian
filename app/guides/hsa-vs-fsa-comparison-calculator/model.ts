import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "year",
    "label": "Tax year for entered assumptions",
    "default": "2027",
    "kind": "number",
    "rules": {
      "min": 2020,
      "max": 2100,
      "integer": true
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "spend",
    "label": "Same expected qualified medical spending",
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
    "key": "he",
    "label": "HSA employee contribution",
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
    "key": "hf",
    "label": "HSA verified employer contribution",
    "default": "500",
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
    "key": "hl",
    "label": "HSA verified total contribution limit for your circumstances",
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
    "key": "ht",
    "label": "HSA employee effective marginal tax savings rate",
    "default": "25",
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
    "key": "fe",
    "label": "FSA employee election",
    "default": "2500",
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
    "key": "ff",
    "label": "FSA verified employer funding",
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
    "key": "fl",
    "label": "FSA verified permitted employee election",
    "default": "3000",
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
    "key": "ft",
    "label": "FSA employee effective marginal tax savings rate",
    "default": "25",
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
    "key": "carry",
    "label": "FSA unused amount verified usable later under plan",
    "default": "500",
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
 if(n.he+n.hf>n.hl||n.fe>n.fl)throw Error('Entered contributions exceed the verified limits.');const h=n.he+n.hf,f=n.fe+n.ff,hr=Math.min(n.spend,h),fr=Math.min(n.spend,f),hu=h-hr,fu=f-fr,fc=Math.min(fu,n.carry),forfeit=fu-fc,ht=n.he*n.ht/100,ft=n.fe*n.ft/100,hcash=n.he-ht+n.spend-hr,fcash=n.fe-ft+n.spend-fr,hcost=hcash-hu,fcost=fcash-fc;
 return {metrics:[m('HSA modeled net economic cost',hcost,'USD'),m('FSA modeled net economic cost',fcost,'USD'),m('FSA minus HSA net economic cost',fcost-hcost,'USD'),m('HSA modeled cash cost',hcash,'USD'),m('FSA modeled cash cost',fcash,'USD'),m('HSA employee tax savings',ht,'USD'),m('FSA employee tax savings',ft,'USD'),m('HSA unreimbursed spending',n.spend-hr,'USD'),m('FSA unreimbursed spending',n.spend-fr,'USD'),m('HSA remaining restricted balance',hu,'USD'),m('FSA verified future usable balance',fc,'USD'),m('FSA modeled forfeiture',forfeit,'USD'),m('Entered tax year',String(n.year),'')]};}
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
