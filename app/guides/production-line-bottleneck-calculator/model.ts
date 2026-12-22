import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "stations",
    "label": "Stations: label, cycle seconds, parallel units, availability (%)",
    "default": "Cut,30,1,90\nAssembly,60,2,80\nPack,20,1,95",
    "kind": "textarea",
    "maxLength": 2000,
    "optional": false,
    "note": "One sequential stage per line, up to 20. Every item visits every stage once; each parallel machine uses the stated cycle time and availability."
  },
  {
    "key": "hours",
    "label": "Planning window",
    "default": "8",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 8760,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "demand",
    "label": "Required units in window",
    "default": "700",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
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


function evaluate(n:Record<string,number>,input:Inputs):Result{const rows=input.stations.trim().split(/\r?\n/);if(rows.length>20)throw Error("Use at most 20 stations.");const used=new Set<string>();const stages=rows.map((row,i)=>{const a=row.split(",").map(s=>s.trim());if(a.length!==4||!a[0]||a[0].length>50||used.has(a[0].toLowerCase())||!a.slice(1).every(v=>/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(v)))throw Error(`Station ${i+1}: enter a unique label and three numbers.`);used.add(a[0].toLowerCase());const [cycle,parallel,avail]=a.slice(1).map(Number);if(cycle<.001||cycle>86400||!Number.isSafeInteger(parallel)||parallel<1||parallel>10000||avail<0||avail>100)throw Error(`Station ${i+1}: check cycle, count and availability.`);return {name:a[0],rate:3600/cycle*parallel*avail/100};});const rate=Math.min(...stages.map(s=>s.rate)),ties=stages.filter(s=>Math.abs(s.rate-rate)<=1e-10*Math.max(1,rate)).map(s=>s.name),demandRate=n.demand/n.hours;return {metrics:[m("Modeled line capacity",rate,"units/h"),m("Limiting stage(s)",ties.join(", ")),m("Modeled window output",rate*n.hours,"units"),m("Demand rate",demandRate,"units/h"),m("Capacity headroom",rate*n.hours-n.demand,"units"),m("Demand status",rate>=demandRate?"At or above entered demand":"Below entered demand")],table:{title:"Stage capacity comparison",headers:["Stage","Units/h","Excess over line rate"],rows:stages.map(s=>[s.name,fmt(s.rate),fmt(s.rate-rate)])}};}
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
