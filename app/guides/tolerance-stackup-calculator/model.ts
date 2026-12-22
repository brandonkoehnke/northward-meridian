import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "rows",
    "label": "Contributors: sign, nominal, minus, plus, sigma (mm)",
    "default": "+,100,0.1,0.2,0.03\n-,60,0.05,0.1,0.02\n-,30,0.1,0.05,0.01",
    "kind": "textarea",
    "maxLength": 2000,
    "optional": false,
    "note": "One row per contributor, five comma-separated fields. Use + or -, nonnegative nominal, nonnegative minus/plus magnitudes, and measured standard deviation (or leave the fifth value empty if unknown). Up to 20 rows."
  },
  {
    "key": "lower",
    "label": "Required minimum gap",
    "default": "9.5",
    "kind": "number",
    "rules": {
      "min": -1000000.0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": ""
  },
  {
    "key": "upper",
    "label": "Required maximum gap",
    "default": "10.5",
    "kind": "number",
    "rules": {
      "min": -1000000.0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": ""
  }
];
export function visibleField(field:Field,input:Inputs):boolean{return !field.when||field.when.values.includes(input[field.when.key]);}
export const defaults:Inputs=Object.fromEntries(fields.map(f=>[f.key,f.default]));
export function fmt(n:number):string{
 const a=Math.abs(n);
 if(a!==0&&(a<0.00000005||a>=1e15))return n.toExponential(4);
 return new Intl.NumberFormat("en-US",{maximumFractionDigits:7}).format(n===0?0:n);
}
export function formatMetric(metric:Metric):string{
 const {value,unit}=metric;
 if(typeof value==="string")return value;
 if(unit==="USD")return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(value);
 return fmt(value)+(unit?" "+unit:"");
}
function m(label:string,value:number|string,unit=""):Metric{return {label,value,unit};}


function dimension(s:string,allowNegative=false):number{
 if(!/^[+-]?(?:\d+(?:\.\d{0,6})?|\.\d{1,6})$/.test(s.trim()))throw Error("Use plain decimal dimensions with at most six decimal places.");
 const v=Number(s),scaled=Math.round(v*1e6);if(!Number.isSafeInteger(scaled)||Math.abs(v)>1e6||(!allowNegative&&scaled<0))throw Error("Dimension outside the supported range.");return scaled;
}

function evaluate(input:Inputs):Result{const rows=input.rows.trim().split(/\r?\n/);if(rows.length<1||rows.length>20)throw Error("Enter 1–20 contributors.");let nominal=0,lo=0,hi=0,variance=0,complete=true;const table:string[][]=[];for(const [i,row] of rows.entries()){const a=row.split(",").map(s=>s.trim());if(a.length!==5||!["+","-"].includes(a[0]))throw Error(`Row ${i+1}: use sign, nominal, minus, plus, sigma.`);const x=dimension(a[1]),minus=dimension(a[2]),plus=dimension(a[3]);if(x<minus)throw Error(`Row ${i+1}: physical dimension cannot be negative.`);const s=a[0]==="+"?1:-1,l=s===1?x-minus:-x-plus,h=s===1?x+plus:-x+minus;nominal+=s*x;lo+=l;hi+=h;if(a[4]==="")complete=false;else variance+=(dimension(a[4])/1e6)**2;table.push([String(i+1),a[0],fmt(s*x/1e6),fmt(l/1e6),fmt(h/1e6)]);}const lower=dimension(input.lower,true),upper=dimension(input.upper,true);if(lower>upper)throw Error("Required minimum must not exceed maximum.");return {metrics:[m("Nominal gap",nominal/1e6,"mm"),m("Worst-case minimum",lo/1e6,"mm"),m("Worst-case maximum",hi/1e6,"mm"),m("Worst-case requirement",lo>=lower&&hi<=upper?"Within entered interval":"Outside entered interval"),m("Independent RSS standard deviation",complete?Math.sqrt(variance):"Not specified",complete?"mm":"")],table:{title:"Signed contributor intervals (mm)",headers:["Row","Sign","Nominal","Minimum","Maximum"],rows:table}};}
export function calculate(input:Inputs):Outcome{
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
   }else if(f.kind==="select"){
    if(!f.options.some(o=>o.value===draft))throw Error(`${f.label}: select a listed option.`);
   }else if(draft.length>f.maxLength||(!f.optional&&!draft.trim()))throw Error(`${f.label}: enter a value within the stated length limit.`);
  }
  const result=evaluate(input);
  if(result.metrics.some(metric=>typeof metric.value==="number"&&!Number.isFinite(metric.value)))throw Error("Result exceeds the supported numerical range.");
  return {result,error:null};
 }catch(e){return {result:null,error:e instanceof Error?e.message:"Enter valid inputs."};}
}
