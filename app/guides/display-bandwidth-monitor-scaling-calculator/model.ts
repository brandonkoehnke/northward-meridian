import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "wa",
    "label": "Screen A width",
    "default": "1920",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 32768,
      "integer": true
    },
    "unit": "px",
    "note": ""
  },
  {
    "key": "ha",
    "label": "Screen A height",
    "default": "1080",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 32768,
      "integer": true
    },
    "unit": "px",
    "note": ""
  },
  {
    "key": "da",
    "label": "Screen A diagonal",
    "default": "24",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 500,
      "integer": false
    },
    "unit": "in",
    "note": ""
  },
  {
    "key": "ra",
    "label": "Screen A refresh",
    "default": "60",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 1000,
      "integer": false
    },
    "unit": "Hz",
    "note": ""
  },
  {
    "key": "sa",
    "label": "Screen A UI scaling",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 25,
      "max": 500,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "wb",
    "label": "Screen B width",
    "default": "3840",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 32768,
      "integer": true
    },
    "unit": "px",
    "note": ""
  },
  {
    "key": "hb",
    "label": "Screen B height",
    "default": "2160",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 32768,
      "integer": true
    },
    "unit": "px",
    "note": ""
  },
  {
    "key": "db",
    "label": "Screen B diagonal",
    "default": "27",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 500,
      "integer": false
    },
    "unit": "in",
    "note": ""
  },
  {
    "key": "rb",
    "label": "Screen B refresh",
    "default": "60",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 1000,
      "integer": false
    },
    "unit": "Hz",
    "note": ""
  },
  {
    "key": "sb",
    "label": "Screen B UI scaling",
    "default": "150",
    "kind": "number",
    "rules": {
      "min": 25,
      "max": 500,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "bits",
    "label": "Effective uncompressed bits per pixel",
    "default": "24",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 128,
      "integer": false
    },
    "unit": "bits",
    "note": ""
  },
  {
    "key": "blank",
    "label": "Extra timing allowance",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 200,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "budget",
    "label": "Entered effective shared link budget",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": 0.01,
      "max": 1000,
      "integer": false
    },
    "unit": "Gbps",
    "note": ""
  }
];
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
 const pa=Math.hypot(n.wa,n.ha)/n.da,pb=Math.hypot(n.wb,n.hb)/n.db;
 const a=n.wa*n.ha*n.ra*n.bits/1e9,b=n.wb*n.hb*n.rb*n.bits/1e9;
 const total=(a+b)*(1+n.blank/100), match=n.sa*pb/pa;
 return {metrics:[m('Screen A pixel density',pa,'PPI'),m('Screen B pixel density',pb,'PPI'),m('Modeled combined timing payload',total,'Gbps'),m('Entered transport margin',n.budget-total,'Gbps'),m('Screen B scale for equal physical UI size',match,'%'),m('Screen B relative physical UI size',100*(n.sb/pb)/(n.sa/pa),'%')],table:{title:'Individual display payload and workspace',headers:['Display','Active pixel payload','With timing allowance','Approx. logical pixels'],rows:[['A',fmt(a)+' Gbps',fmt(a*(1+n.blank/100))+' Gbps',fmt(n.wa*100/n.sa)+' × '+fmt(n.ha*100/n.sa)],['B',fmt(b)+' Gbps',fmt(b*(1+n.blank/100))+' Gbps',fmt(n.wb*100/n.sb)+' × '+fmt(n.hb*100/n.sb)]]},note:total>n.budget?'Modeled payload exceeds the entered effective budget. Change timing, transport or display configuration and verify actual support.':'Modeled payload is within the entered budget only; the interface and device still need to support the exact modes.'};
}
export function calculate(input:Inputs):Outcome{
 const n:Record<string,number>={};
 try{
  for(const f of fields){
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
