import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "sensor",
    "label": "Nominal sensor at 0 °C",
    "default": "100",
    "kind": "select",
    "options": [
      {
        "value": "100",
        "label": "Pt100 (100 Ω)"
      },
      {
        "value": "1000",
        "label": "Pt1000 (1000 Ω)"
      }
    ],
    "note": ""
  },
  {
    "key": "mode",
    "label": "Conversion direction",
    "default": "temp",
    "kind": "select",
    "options": [
      {
        "value": "temp",
        "label": "Temperature to resistance"
      },
      {
        "value": "ohm",
        "label": "Measured resistance to temperature"
      }
    ],
    "note": ""
  },
  {
    "key": "value",
    "label": "Temperature or measured resistance",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": -200,
      "max": 5000,
      "integer": false
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "lead",
    "label": "Total series lead resistance",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000,
      "integer": false
    },
    "unit": "Ω",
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
 const r0=Number(input.sensor),r=(t:number)=>r0*(1+3.9083e-3*t-5.775e-7*t*t+(t<0?-4.183e-12*(t-100)*t*t*t:0));
 let t:number;
 if(input.mode==="temp"){t=n.value;if(t< -200||t>850)throw Error("Reference temperature must be between −200 and 850 °C.");}else{
  const corrected=n.value-n.lead;if(corrected<r(-200)||corrected>r(850))throw Error("Lead-corrected resistance lies outside the reference curve.");let lo=-200,hi=850;for(let i=0;i<64;i++){const mid=(lo+hi)/2;if(r(mid)<corrected)lo=mid;else hi=mid;}t=corrected===r0?0:(lo+hi)/2;
 }
 return {metrics:[m("Reference temperature",t,"°C"),m("Nominal element resistance",r(t),"Ω"),m("Modeled two-wire resistance",r(t)+n.lead,"Ω"),m("Total entered lead resistance",n.lead,"Ω")],note:"The inverse uses the same monotonic forward curve; no tolerance or calibration uncertainty is implied."};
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
