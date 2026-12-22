import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "vin",
    "label": "Input voltage",
    "default": "5",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000,
      "integer": false
    },
    "unit": "V",
    "note": ""
  },
  {
    "key": "r1",
    "label": "Upper resistor",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "kΩ",
    "note": ""
  },
  {
    "key": "r2",
    "label": "Lower resistor",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "kΩ",
    "note": ""
  },
  {
    "key": "loadMode",
    "label": "Load connection",
    "default": "loaded",
    "kind": "select",
    "options": [
      {
        "value": "loaded",
        "label": "Resistive load"
      },
      {
        "value": "open",
        "label": "Unloaded output"
      }
    ],
    "note": ""
  },
  {
    "key": "load",
    "label": "Load resistance",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "kΩ",
    "note": "",
    "when": {
      "key": "loadMode",
      "values": [
        "loaded"
      ]
    }
  },
  {
    "key": "t1",
    "label": "Upper resistor tolerance",
    "default": "1",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 50,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "t2",
    "label": "Lower resistor tolerance",
    "default": "1",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 50,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "tl",
    "label": "Load resistance tolerance",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 50,
      "integer": false
    },
    "unit": "%",
    "note": "",
    "when": {
      "key": "loadMode",
      "values": [
        "loaded"
      ]
    }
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
 const load=n.load??1,tl=n.tl??0;const par=(a:number,b:number)=>a*b/(a+b),lower=(b:number,l:number)=>input.loadMode==="loaded"?par(b,l):b;
 const out=(a:number,b:number,l:number)=>n.vin*lower(b,l)/(a+lower(b,l)),unloaded=n.vin*n.r2/(n.r1+n.r2),v=out(n.r1,n.r2,load);
 const low=out(n.r1*(1+n.t1/100),n.r2*(1-n.t2/100),load*(1-tl/100)),high=out(n.r1*(1-n.t1/100),n.r2*(1+n.t2/100),load*(1+tl/100));
 return {metrics:[m("Loaded output",v,"V"),m("Unloaded output",unloaded,"V"),m("Minimum corner output",low,"V"),m("Maximum corner output",high,"V"),m("Loading reduction",unloaded-v,"V"),m("Nominal source current",n.vin/(n.r1+lower(n.r2,load)),"mA"),m("Unloaded output resistance",par(n.r1,n.r2),"kΩ")],note:"Tolerance corners assume independent bounded resistances and fixed input voltage, not a statistical confidence interval."};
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
