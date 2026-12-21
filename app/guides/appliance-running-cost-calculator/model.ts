import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "mode",
    "label": "Energy calculation method",
    "default": "watts",
    "kind": "select",
    "options": [
      {
        "value": "watts",
        "label": "Power and runtime"
      },
      {
        "value": "meter",
        "label": "Measured kWh"
      }
    ],
    "note": ""
  },
  {
    "key": "watts",
    "label": "Active appliance power",
    "default": "1000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100000,
      "integer": false
    },
    "unit": "W",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "watts"
      ]
    }
  },
  {
    "key": "idle",
    "label": "Inactive power during scheduled hours",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100000,
      "integer": false
    },
    "unit": "W",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "watts"
      ]
    }
  },
  {
    "key": "hours",
    "label": "Scheduled use hours per day",
    "default": "4",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 24,
      "integer": false
    },
    "unit": "h/day",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "watts"
      ]
    }
  },
  {
    "key": "duty",
    "label": "Active duty cycle during scheduled hours",
    "default": "50",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100,
      "integer": false
    },
    "unit": "%",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "watts"
      ]
    }
  },
  {
    "key": "measured",
    "label": "Metered energy",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "kWh",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "meter"
      ]
    }
  },
  {
    "key": "days",
    "label": "Meter observation duration",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0.01,
      "max": 366,
      "integer": false
    },
    "unit": "days",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "meter"
      ]
    }
  },
  {
    "key": "year",
    "label": "Operating days per year",
    "default": "365",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 366,
      "integer": true
    },
    "unit": "days",
    "note": ""
  },
  {
    "key": "off",
    "label": "Base electricity rate",
    "default": "0.15",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10,
      "integer": false
    },
    "unit": "USD/kWh",
    "note": ""
  },
  {
    "key": "peak",
    "label": "Alternate electricity rate",
    "default": "0.3",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10,
      "integer": false
    },
    "unit": "USD/kWh",
    "note": ""
  },
  {
    "key": "share",
    "label": "Share of energy billed at alternate rate",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100,
      "integer": false
    },
    "unit": "%",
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
 const daily=input.mode==='watts'?n.hours*(n.watts*n.duty/100+n.idle*(1-n.duty/100))/1000:n.measured/n.days,annual=daily*n.year,rate=n.off*(1-n.share/100)+n.peak*n.share/100;
 return {metrics:[m('Annual electricity cost',annual*rate,'USD'),m('Average monthly electricity cost',annual*rate/12,'USD'),m('Annual consumption',annual,'kWh'),m('Daily consumption on operating days',daily,'kWh'),m('Average monthly consumption',annual/12,'kWh'),m('Weighted energy rate',rate,'USD/kWh')]};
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
