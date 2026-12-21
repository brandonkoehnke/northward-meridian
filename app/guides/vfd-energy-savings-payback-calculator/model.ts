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
    "label": "Comparison method",
    "default": "measured",
    "kind": "select",
    "options": [
      {
        "value": "measured",
        "label": "Measured input kW profiles"
      },
      {
        "value": "ideal",
        "label": "Ideal centrifugal cube-law illustration"
      }
    ],
    "note": ""
  },
  {
    "key": "profiles",
    "label": "Operating periods: baseline kW, proposed kW, annual hours",
    "default": "15,10,2000\n5,3,1000",
    "kind": "textarea",
    "maxLength": 2000,
    "optional": false,
    "note": "For measured mode: one matching duty period per line, up to 12. Include idle and part-load states.",
    "when": {
      "key": "mode",
      "values": [
        "measured"
      ]
    }
  },
  {
    "key": "power",
    "label": "Baseline power for ideal illustration",
    "default": "15",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100000,
      "integer": false
    },
    "unit": "kW",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "ideal"
      ]
    }
  },
  {
    "key": "speed",
    "label": "Proposed speed relative to baseline",
    "default": "80",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 100,
      "integer": false
    },
    "unit": "%",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "ideal"
      ]
    }
  },
  {
    "key": "hours",
    "label": "Annual operating time for ideal illustration",
    "default": "2000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 8760,
      "integer": false
    },
    "unit": "h",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "ideal"
      ]
    }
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
    "key": "capital",
    "label": "Incremental installed cost",
    "default": "5000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "annual",
    "label": "Additional recurring annual cost",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100000000.0,
      "integer": false
    },
    "unit": "USD/year",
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


function evaluate(n:Record<string,number>,input:Inputs):Result{let base=0,proposed=0,hours=0;const table:string[][]=[];if(input.mode==="ideal"){base=n.power*n.hours;proposed=base*(n.speed/100)**3;hours=n.hours;table.push(["Ideal illustration",fmt(n.power),fmt(n.power*(n.speed/100)**3),fmt(hours)]);}else{const rows=input.profiles.trim().split(/\r?\n/);if(rows.length>12)throw Error("Use at most 12 operating periods.");for(const [i,row] of rows.entries()){const a=row.split(",").map(s=>s.trim());if(a.length!==3||!a.every(s=>/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)))throw Error(`Period ${i+1}: enter baseline kW, proposed kW, hours.`);const [b,p,h]=a.map(Number);if(b>100000||p>100000||h>8760)throw Error("Operating period exceeds the supported range.");base+=b*h;proposed+=p*h;hours+=h;table.push([String(i+1),fmt(b),fmt(p),fmt(h)]);}}if(hours>8760)throw Error("Annual operating hours exceed 8,760; do not overlap duty periods.");const savings=(base-proposed)*n.rate,net=savings-n.annual;return {metrics:[m("Baseline annual energy",base,"kWh/year"),m("Proposed annual energy",proposed,"kWh/year"),m("Annual energy savings",base-proposed,"kWh/year"),m("Gross annual energy cost savings",savings,"USD/year"),m("Net annual savings",net,"USD/year"),m("Simple payback",net>0?n.capital/net:"No positive annual savings",net>0?"years":"")],table:{title:"Matched operating periods",headers:["Period","Baseline kW","Proposed kW","Hours/year"],rows:table},note:input.mode==="ideal"?"Illustrative cube-law scenario only; verify service and efficiency with measured input power.":"No demand charges or financing effects included."};}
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
