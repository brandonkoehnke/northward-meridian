import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "baseline",
    "label": "Current annual energy spending affected by project",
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
    "key": "seal",
    "label": "Air sealing net project quote",
    "default": "1200",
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
    "key": "ss",
    "label": "Air sealing-only annual savings estimate",
    "default": "180",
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
    "key": "ins",
    "label": "Insulation net project quote",
    "default": "3500",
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
    "key": "is",
    "label": "Insulation-only annual savings estimate",
    "default": "350",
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
    "key": "joint",
    "label": "Combined net project quote",
    "default": "4300",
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
    "key": "js",
    "label": "Combined annual savings estimate",
    "default": "450",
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
    "key": "years",
    "label": "Comparison horizon",
    "default": "15",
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
 if([n.ss,n.is,n.js].some(v=>v>n.baseline))throw Error('Annual savings cannot exceed the entered affected energy spending.');
 const rows:[string,number,number][]=[['Air sealing only',n.seal,n.ss],['Insulation only',n.ins,n.is],['Combined project',n.joint,n.js]],metrics:Metric[]=[];
 for(const [label,c,s] of rows){metrics.push(m(label+' payback',c===0?0:s>0?c/s:'No positive savings',c===0||s>0?'years':''),m(label+' horizon net savings',s*n.years-c,'USD'));}
 return {metrics:[...metrics,m('Combined minus sum of separate savings',n.js-n.ss-n.is,'USD/year'),m('Combined savings share of affected spending',n.baseline===0?'No affected spending':100*n.js/n.baseline,n.baseline===0?'':'%')],table:{title:'Entered project scopes',headers:['Scope','Net outlay','Annual savings','Horizon net savings'],rows:rows.map(([label,c,s])=>[label,formatMetric(m('',c,'USD')),formatMetric(m('',s,'USD')),formatMetric(m('',s*n.years-c,'USD'))])}};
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
