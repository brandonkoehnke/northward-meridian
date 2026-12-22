import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "apremium",
    "label": "HDHP annual employee premiums",
    "default": "1200",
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
    "key": "aded",
    "label": "HDHP applicable annual deductible",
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
    "key": "acoins",
    "label": "HDHP member coinsurance after deductible",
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
    "key": "aoop",
    "label": "HDHP applicable annual out-of-pocket maximum",
    "default": "6000",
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
    "key": "afund",
    "label": "HDHP verified employer account funding retained or fully usable",
    "default": "750",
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
    "key": "bpremium",
    "label": "PPO annual employee premiums",
    "default": "3000",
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
    "key": "bded",
    "label": "PPO applicable annual deductible",
    "default": "750",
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
    "key": "bcoins",
    "label": "PPO member coinsurance after deductible",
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
    "key": "boop",
    "label": "PPO applicable annual out-of-pocket maximum",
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
    "key": "bfund",
    "label": "PPO verified employer account funding retained or fully usable",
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
    "key": "allowed",
    "label": "Scenario annual covered in-network allowed charges",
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
    "key": "high",
    "label": "Higher scenario covered in-network allowed charges",
    "default": "30000",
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
 if(n.high<n.allowed)throw Error('Higher spending scenario must be at least the selected scenario.');const calc=(p:string,x:number)=>{const d=n[p+'ded'],o=n[p+'oop'];if(o<d)throw Error('Out-of-pocket maximum must be at least the modeled deductible.');const member=Math.min(o,Math.min(x,d)+n[p+'coins']/100*Math.max(0,x-d)),gross=member+n[p+'premium'];return {member,gross,net:gross-n[p+'fund']};};const a=calc('a',n.allowed),b=calc('b',n.allowed),rows=[['No modeled claims',0],['Selected charges',n.allowed],['Higher charges',n.high]] as [string,number][];
 return {metrics:[m('HDHP selected gross annual cost',a.gross,'USD'),m('PPO selected gross annual cost',b.gross,'USD'),m('HDHP selected net economic cost',a.net,'USD'),m('PPO selected net economic cost',b.net,'USD'),m('PPO minus HDHP selected net cost',b.net-a.net,'USD'),m('HDHP selected member cost',a.member,'USD'),m('PPO selected member cost',b.member,'USD'),m('HDHP premium plus entered OOP maximum',n.apremium+n.aoop,'USD'),m('PPO premium plus entered OOP maximum',n.bpremium+n.boop,'USD')],table:{title:'Illustrative covered-charge scenarios',headers:['Scenario','Allowed charges','HDHP gross cost','PPO gross cost','HDHP net cost','PPO net cost'],rows:rows.map(([label,x])=>[label,formatMetric(m('',x,'USD')),formatMetric(m('',calc('a',x).gross,'USD')),formatMetric(m('',calc('b',x).gross,'USD')),formatMetric(m('',calc('a',x).net,'USD')),formatMetric(m('',calc('b',x).net,'USD'))])}};}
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
