import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "rates",
    "label": "Spring rates in N/mm",
    "default": "20\n30",
    "kind": "textarea",
    "maxLength": 500,
    "optional": false,
    "note": "One positive rate per line; 1–20 springs."
  },
  {
    "key": "layout",
    "label": "Arrangement",
    "default": "series",
    "kind": "select",
    "options": [
      {
        "value": "series",
        "label": "Series"
      },
      {
        "value": "parallel",
        "label": "Parallel"
      }
    ],
    "note": ""
  },
  {
    "key": "mode",
    "label": "Known quantity",
    "default": "force",
    "kind": "select",
    "options": [
      {
        "value": "force",
        "label": "Applied force (N)"
      },
      {
        "value": "deflection",
        "label": "Assembly deflection (mm)"
      }
    ],
    "note": ""
  },
  {
    "key": "value",
    "label": "Known force or deflection",
    "default": "120",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100000000.0,
      "integer": false
    },
    "unit": "",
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


function evaluate(n:Record<string,number>,input:Inputs):Result{const rates=input.rates.trim().split(/\r?\n/).map(x=>{if(!/^\d+(?:\.\d+)?$|^\.\d+$/.test(x.trim()))throw Error("Enter one positive decimal spring rate per line.");const v=Number(x);if(v<.000001||v>1e9)throw Error("Spring rate outside supported range.");return v;});if(rates.length>20)throw Error("Use at most 20 springs.");const series=input.layout==="series",k=series?1/rates.reduce((a,b)=>a+1/b,0):rates.reduce((a,b)=>a+b,0),force=input.mode==="force"?n.value:n.value*k,deflection=force/k;return {metrics:[m("Equivalent spring rate",k,"N/mm"),m("Assembly force",force,"N"),m("Assembly deflection",deflection,"mm"),m("Ideal stored energy",force*deflection/2000,"J")],table:{title:"Individual spring results",headers:["Spring","Rate (N/mm)","Force (N)","Deflection (mm)"],rows:rates.map((r,i)=>[String(i+1),fmt(r),fmt(series?force:r*deflection),fmt(series?force/r:deflection)])}};}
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
