import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "unit",
    "label": "Signal unit",
    "default": "mA",
    "kind": "select",
    "options": [
      {
        "value": "mA",
        "label": "Milliamps"
      },
      {
        "value": "V",
        "label": "Volts"
      }
    ],
    "note": ""
  },
  {
    "key": "sig0",
    "label": "Signal at 0 percent",
    "default": "4",
    "kind": "number",
    "rules": {
      "min": -1000000.0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "sig1",
    "label": "Signal at 100 percent",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": -1000000.0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "raw0",
    "label": "Raw count at 0 percent",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": -1000000000.0,
      "max": 1000000000.0,
      "integer": true
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "raw1",
    "label": "Raw count at 100 percent",
    "default": "27648",
    "kind": "number",
    "rules": {
      "min": -1000000000.0,
      "max": 1000000000.0,
      "integer": true
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "eng0",
    "label": "Engineering value at 0 percent",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": -1000000000.0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "eng1",
    "label": "Engineering value at 100 percent",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": -1000000000.0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "engUnit",
    "label": "Engineering unit label",
    "default": "bar",
    "kind": "text",
    "maxLength": 24,
    "optional": false,
    "note": "Enter the unit for the engineering quantity; same unit at both endpoints."
  },
  {
    "key": "mode",
    "label": "Convert from",
    "default": "signal",
    "kind": "select",
    "options": [
      {
        "value": "signal",
        "label": "Signal value"
      },
      {
        "value": "raw",
        "label": "Raw count"
      },
      {
        "value": "eng",
        "label": "Engineering value"
      }
    ],
    "note": ""
  },
  {
    "key": "value",
    "label": "Value to convert",
    "default": "12",
    "kind": "number",
    "rules": {
      "min": -1000000000.0,
      "max": 1000000000.0,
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


function evaluate(n:Record<string,number>,input:Inputs):Result{
 const spanS=n.sig1-n.sig0,spanR=n.raw1-n.raw0,spanE=n.eng1-n.eng0;if(spanS===0||spanR===0||spanE===0)throw Error("Each entered range must have distinct endpoints.");
 if(input.mode==="raw"&&!Number.isSafeInteger(n.value))throw Error("Enter a whole raw count.");const f=input.mode==="signal"?(n.value-n.sig0)/spanS:input.mode==="raw"?(n.value-n.raw0)/spanR:(n.value-n.eng0)/spanE;
 const raw=n.raw0+f*spanR,signal=n.sig0+f*spanS,eng=n.eng0+f*spanE;
 if(!Number.isSafeInteger(Math.round(raw)))throw Error("Extrapolated count is outside the exact whole-number range.");
 return {metrics:[m("Percent of entered span",100*f,"%"),m("Signal value",signal,input.unit),m("Ideal raw count",raw),m("Nearest whole raw count",Math.round(raw)),m("Engineering value",eng,input.engUnit),m("Range status",f<0||f>1?"Outside entered span: extrapolated":"Inside entered span")],table:{title:"Five-point linear loop check",headers:["Span (%)",`Signal (${input.unit})`,"Ideal raw count",`Engineering (${input.engUnit})`],rows:[0,.25,.5,.75,1].map(p=>[fmt(p*100),fmt(n.sig0+p*spanS),fmt(n.raw0+p*spanR),fmt(n.eng0+p*spanE)])},note:"The example raw scale is user-editable. Nearest count uses ties toward positive infinity. No fault codes, saturation or safety behavior are inferred."};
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
