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
    "label": "Energy basis",
    "default": "battery",
    "kind": "select",
    "options": [
      {
        "value": "battery",
        "label": "Battery energy replenished + efficiency"
      },
      {
        "value": "meter",
        "label": "Metered AC energy per session"
      }
    ],
    "note": ""
  },
  {
    "key": "battery",
    "label": "Battery energy replenished per session",
    "default": "20",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000,
      "integer": false
    },
    "unit": "kWh",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "battery"
      ]
    }
  },
  {
    "key": "eff",
    "label": "AC-to-battery energy efficiency",
    "default": "80",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 100,
      "integer": false
    },
    "unit": "%",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "battery"
      ]
    }
  },
  {
    "key": "meter",
    "label": "Metered AC energy per session",
    "default": "25",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000,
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
    "key": "trucks",
    "label": "Fleet trucks",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 100000,
      "integer": true
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "sessions",
    "label": "Sessions per truck per day",
    "default": "1",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100,
      "integer": false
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
  },
  {
    "key": "duration",
    "label": "Observed charger occupancy per session",
    "default": "4",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 24,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "chargers",
    "label": "Available chargers",
    "default": "5",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 100000,
      "integer": true
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "window",
    "label": "Available charger window per day",
    "default": "8",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 24,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "peak",
    "label": "Share of energy at higher tariff",
    "default": "40",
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
    "key": "rate1",
    "label": "Lower tariff",
    "default": "0.1",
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
    "key": "rate2",
    "label": "Higher tariff",
    "default": "0.2",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100,
      "integer": false
    },
    "unit": "USD/kWh",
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


function evaluate(n:Record<string,number>,input:Inputs):Result{const ac=input.mode==="meter"?n.meter:n.battery/(n.eff/100),sessions=n.trucks*n.sessions,daily=ac*sessions,annual=daily*n.days,occupied=sessions*n.duration,available=n.chargers*n.window,rate=n.rate1*(1-n.peak/100)+n.rate2*n.peak/100;return {metrics:[m("AC energy per session",ac,"kWh"),m("Fleet daily AC energy",daily,"kWh/day"),m("Fleet annual AC energy",annual,"kWh/year"),m("Blended energy tariff",rate,"USD/kWh"),m("Annual electricity cost",annual*rate,"USD/year"),m("Daily charger occupancy",occupied,"charger-h"),m("Available charger-hours",available,"charger-h"),m("Aggregate charger-time utilization",100*occupied/available,"%"),m("Aggregate time budget",n.sessions===0?"No sessions":n.duration>n.window?"Session exceeds window":occupied>available?"Insufficient aggregate time":"Within aggregate time only")],note:"Sessions may not fit simultaneously or in sequence; no battery duty or equipment availability guarantee."};}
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
