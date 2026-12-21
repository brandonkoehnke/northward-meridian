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
    "label": "Measured compressor system input power",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100000.0,
      "integer": false
    },
    "unit": "kW",
    "note": ""
  },
  {
    "key": "flow",
    "label": "Delivered standard flow",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "scfm",
    "note": ""
  },
  {
    "key": "rate",
    "label": "Electricity energy rate",
    "default": "0.12",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100,
      "integer": false
    },
    "unit": "USD/kWh",
    "note": ""
  },
  {
    "key": "use",
    "label": "End-use standard flow",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "scfm",
    "note": ""
  },
  {
    "key": "seconds",
    "label": "Duration per event",
    "default": "30",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 86400,
      "integer": false
    },
    "unit": "s",
    "note": ""
  },
  {
    "key": "events",
    "label": "Events per operating day",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": true
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "days",
    "label": "Operating days per year",
    "default": "250",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 366,
      "integer": true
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


function evaluate(n:Record<string,number>):Result{const e=n.kw/(60*n.flow),volume=n.use*n.seconds/60,annual=volume*n.events*n.days,kwh=annual*e;return {metrics:[m("Specific power",100*n.kw/n.flow,"kW/100 scfm"),m("Energy per 1,000 scf",1000*e,"kWh"),m("Energy cost per 1,000 scf",1000*e*n.rate,"USD"),m("Standard volume per event",volume,"scf"),m("Annual standard volume",annual,"scf/year"),m("Allocated annual energy",kwh,"kWh/year"),m("Allocated annual energy cost",kwh*n.rate,"USD/year")],note:n.use>n.flow?"Entered instantaneous use exceeds the measured flow; storage and system capacity are not modeled.":"This allocation is not a marginal savings guarantee."};}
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
