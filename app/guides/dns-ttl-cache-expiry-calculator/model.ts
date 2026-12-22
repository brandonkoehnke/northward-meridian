import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;timeline?:{label:string;start:number;end:number}[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "old",
    "label": "Original TTL",
    "default": "3600",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 2147483647,
      "integer": true
    },
    "unit": "s",
    "note": ""
  },
  {
    "key": "age",
    "label": "Age of current cached answer",
    "default": "900",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 2147483647,
      "integer": true
    },
    "unit": "s",
    "note": ""
  },
  {
    "key": "wait",
    "label": "Delay from now until record change",
    "default": "1800",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 2147483647,
      "integer": true
    },
    "unit": "s",
    "note": ""
  },
  {
    "key": "newTTL",
    "label": "Reduced or new TTL",
    "default": "300",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 2147483647,
      "integer": true
    },
    "unit": "s",
    "note": ""
  },
  {
    "key": "stage",
    "label": "TTL timing",
    "default": "before",
    "kind": "select",
    "options": [
      {
        "value": "before",
        "label": "Set new TTL now, then change record"
      },
      {
        "value": "at",
        "label": "Set new TTL at the record change"
      }
    ],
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

function evaluate(n:Record<string,number>,input:Inputs):Result{
 if(n.age>n.old)throw Error('Cached-answer age cannot exceed its original TTL in this model.');const remaining=n.old-n.age,current=Math.max(0,remaining-n.wait);
 const refreshTTL=input.stage==='before'&&n.wait>0?n.newTTL:n.old;
 const worst=Math.max(current,refreshTTL,input.stage==='before'?Math.max(0,n.old-n.wait):0);
 return {metrics:[m('Current cache remaining now',remaining,'s'),m('Current cache after record change',current,'s'),m('Pre-change fresh-cache TTL',refreshTTL,'s'),m('Conservative old-answer exposure after change',worst,'s'),m('Additional staging to exhaust original TTL',input.stage==='before'?Math.max(0,n.old-n.wait):n.old,'s')],timeline:[{label:'Current cache until expiry',start:0,end:remaining},{label:'Staging until record change',start:0,end:n.wait},{label:'Conservative old-answer exposure',start:n.wait,end:n.wait+worst}],note:'A resolver may have cached the old answer immediately before the record changes. Existing caches are not retroactively shortened by a TTL edit.'};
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
  const result=evaluate(n,input);
  if(result.metrics.some(metric=>typeof metric.value==="number"&&!Number.isFinite(metric.value)))throw Error("Result exceeds the supported numerical range.");
  return {result,error:null};
 }catch(e){return {result:null,error:e instanceof Error?e.message:"Enter valid inputs."};}
}
