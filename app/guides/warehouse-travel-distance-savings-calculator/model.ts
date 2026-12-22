import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "old",
    "label": "Current complete trip distance",
    "default": "120",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "m",
    "note": ""
  },
  {
    "key": "new",
    "label": "Alternative complete trip distance",
    "default": "90",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "m",
    "note": ""
  },
  {
    "key": "oldSpeed",
    "label": "Current observed average travel speed",
    "default": "1.5",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 100,
      "integer": false
    },
    "unit": "m/s",
    "note": ""
  },
  {
    "key": "newSpeed",
    "label": "Alternative observed average travel speed",
    "default": "1.5",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 100,
      "integer": false
    },
    "unit": "m/s",
    "note": ""
  },
  {
    "key": "oldHandling",
    "label": "Current non-travel time per trip",
    "default": "60",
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
    "key": "newHandling",
    "label": "Alternative non-travel time per trip",
    "default": "60",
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
    "key": "trips",
    "label": "Trips per operating day",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 100000000.0,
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
  },
  {
    "key": "labor",
    "label": "Loaded labor cost",
    "default": "30",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000,
      "integer": false
    },
    "unit": "USD/h",
    "note": ""
  },
  {
    "key": "window",
    "label": "Aggregate available labor time per day",
    "default": "8",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 100000.0,
      "integer": false
    },
    "unit": "h",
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


function evaluate(n:Record<string,number>):Result{const old=n.old/n.oldSpeed+n.oldHandling,next=n.new/n.newSpeed+n.newHandling;if(old<=0||next<=0)throw Error("Each complete trip must have positive duration.");const days=n.trips*n.days,oh=old*days/3600,nh=next*days/3600,save=(old-next)*days/3600;return {metrics:[m("Current trip time",old,"s"),m("Alternative trip time",next,"s"),m("Annual labor time saved",save,"h/year"),m("Equivalent annual labor value",save*n.labor,"USD/year"),m("Current ideal trip rate",3600/old,"trips/h"),m("Alternative ideal trip rate",3600/next,"trips/h"),m("Current annual labor time",oh,"h/year"),m("Alternative annual labor time",nh,"h/year"),m("Alternative daily time budget",next*n.trips/3600<=n.window?"Within aggregate entered time":"Exceeds aggregate entered time")]};}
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
