import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "voh",
    "label": "Driver VOH minimum",
    "default": "2.9",
    "kind": "number",
    "rules": {
      "min": -100,
      "max": 100,
      "integer": false
    },
    "unit": "V",
    "note": ""
  },
  {
    "key": "vol",
    "label": "Driver VOL maximum",
    "default": "0.4",
    "kind": "number",
    "rules": {
      "min": -100,
      "max": 100,
      "integer": false
    },
    "unit": "V",
    "note": ""
  },
  {
    "key": "vih",
    "label": "Receiver VIH minimum",
    "default": "2",
    "kind": "number",
    "rules": {
      "min": -100,
      "max": 100,
      "integer": false
    },
    "unit": "V",
    "note": ""
  },
  {
    "key": "vil",
    "label": "Receiver VIL maximum",
    "default": "0.8",
    "kind": "number",
    "rules": {
      "min": -100,
      "max": 100,
      "integer": false
    },
    "unit": "V",
    "note": ""
  },
  {
    "key": "verified",
    "label": "Input voltage limits available",
    "default": "yes",
    "kind": "select",
    "options": [
      {
        "value": "yes",
        "label": "Yes, verified from datasheets"
      },
      {
        "value": "no",
        "label": "No, not available"
      }
    ],
    "note": ""
  },
  {
    "key": "driverMin",
    "label": "Driver worst-case pin minimum",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": -100,
      "max": 100,
      "integer": false
    },
    "unit": "V",
    "note": "",
    "when": {
      "key": "verified",
      "values": [
        "yes"
      ]
    }
  },
  {
    "key": "driverMax",
    "label": "Driver worst-case pin maximum",
    "default": "3.3",
    "kind": "number",
    "rules": {
      "min": -100,
      "max": 100,
      "integer": false
    },
    "unit": "V",
    "note": "",
    "when": {
      "key": "verified",
      "values": [
        "yes"
      ]
    }
  },
  {
    "key": "opMin",
    "label": "Receiver operating input minimum",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": -100,
      "max": 100,
      "integer": false
    },
    "unit": "V",
    "note": "",
    "when": {
      "key": "verified",
      "values": [
        "yes"
      ]
    }
  },
  {
    "key": "opMax",
    "label": "Receiver operating input maximum",
    "default": "3.6",
    "kind": "number",
    "rules": {
      "min": -100,
      "max": 100,
      "integer": false
    },
    "unit": "V",
    "note": "",
    "when": {
      "key": "verified",
      "values": [
        "yes"
      ]
    }
  },
  {
    "key": "absMin",
    "label": "Receiver absolute input minimum",
    "default": "-0.3",
    "kind": "number",
    "rules": {
      "min": -100,
      "max": 100,
      "integer": false
    },
    "unit": "V",
    "note": "",
    "when": {
      "key": "verified",
      "values": [
        "yes"
      ]
    }
  },
  {
    "key": "absMax",
    "label": "Receiver absolute input maximum",
    "default": "4",
    "kind": "number",
    "rules": {
      "min": -100,
      "max": 100,
      "integer": false
    },
    "unit": "V",
    "note": "",
    "when": {
      "key": "verified",
      "values": [
        "yes"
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
 if(n.voh<n.vol||n.vih<=n.vil)throw Error("VOH must not be below VOL; VIH must exceed VIL.");
 const high=n.voh-n.vih,low=n.vil-n.vol,threshold=high<0||low<0?"Static logic margin fails":high===0||low===0?"Zero static noise margin":"Positive static noise margins";
 let bounds="Not assessed: voltage limits missing",status=threshold;
 if(input.verified==="yes"){
  if(n.driverMin>n.vol||n.driverMax<n.voh||n.driverMin>n.driverMax||n.absMin>n.opMin||n.absMax<n.opMax||n.opMax<n.opMin||n.vil<n.opMin||n.vih>n.opMax)throw Error("Check driver extrema and the nested receiver operating/absolute limits.");
  bounds=n.driverMin<n.absMin||n.driverMax>n.absMax?"Outside absolute input limits":n.driverMin<n.opMin||n.driverMax>n.opMax?"Outside recommended input range":"Inside entered operating range";
  if(bounds!=="Inside entered operating range")status="Voltage range concern";
 }else if(high>=0&&low>=0)status="Thresholds only; voltage limits unknown";
 return {metrics:[m("Screening result",status),m("High noise margin",high,"V"),m("Low noise margin",low,"V"),m("Voltage range check",bounds)],note:"Even positive margins and limits within range do not establish device compatibility or safe wiring."};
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
