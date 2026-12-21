import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "value",
    "label": "Vehicle actual cash value estimate",
    "default": "7000",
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
    "key": "loss",
    "label": "One modeled covered loss amount",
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
    "key": "deduct",
    "label": "Applicable deductible",
    "default": "1000",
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
    "key": "premium",
    "label": "Annual premium saved if removing selected coverage",
    "default": "400",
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
    "default": "3",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 40,
      "integer": true
    },
    "unit": "years",
    "note": ""
  },
  {
    "key": "contract",
    "label": "Lender or lease requires this coverage?",
    "default": "unknown",
    "kind": "select",
    "options": [
      {
        "value": "yes",
        "label": "Yes"
      },
      {
        "value": "no",
        "label": "No requirement confirmed"
      },
      {
        "value": "unknown",
        "label": "Not confirmed"
      }
    ],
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


function evaluate(n:Record<string,number>,input:Inputs):Result{
 const pay=Math.max(0,Math.min(n.loss,n.value)-n.deduct),max=Math.max(0,n.value-n.deduct),saved=n.premium*n.years;
 return {metrics:[m('Contract requirement status',input.contract==='yes'?'Required by entered contract':input.contract==='unknown'?'Confirm before considering removal':'No requirement entered'),m('Premium savings over horizon',saved,'USD'),m('Modeled insurer payment forgone',pay,'USD'),m('Net savings after one modeled loss',saved-pay,'USD'),m('Maximum simplified payment',max,'USD'),m('Net savings after modeled full loss',saved-max,'USD'),m('Premium years equal to modeled payment',pay===0?0:n.premium>0?pay/n.premium:'No premium reduction',pay===0||n.premium>0?'years':'')],note:input.contract==='yes'?'Removal is not an available choice under the entered contract. The amounts shown are hypothetical only.':input.contract==='unknown'?'Confirm whether the coverage is required before treating the removal scenario as available.':'This is a single-loss illustration, not a recommendation to remove coverage.'};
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
  const result=evaluate(n,input);
  if(result.metrics.some(metric=>typeof metric.value==="number"&&!Number.isFinite(metric.value)))throw Error("Result exceeds the supported numerical range.");
  return {result,error:null};
 }catch(e){return {result:null,error:e instanceof Error?e.message:"Enter valid inputs."};}
}
