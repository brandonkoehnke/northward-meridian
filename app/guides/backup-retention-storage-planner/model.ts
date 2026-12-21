import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "dataset",
    "label": "Full dataset size",
    "default": "1000",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "GB",
    "note": ""
  },
  {
    "key": "change",
    "label": "Daily changed data",
    "default": "5",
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
    "key": "factor",
    "label": "Stored size vs. original",
    "default": "80",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 200,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "interval",
    "label": "Full backup interval",
    "default": "7",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 90,
      "integer": true
    },
    "unit": "days",
    "note": ""
  },
  {
    "key": "retain",
    "label": "Daily restore points to keep",
    "default": "7",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 365,
      "integer": true
    },
    "unit": "points",
    "note": ""
  },
  {
    "key": "days",
    "label": "Simulation length",
    "default": "21",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 730,
      "integer": true
    },
    "unit": "days",
    "note": ""
  }
];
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

function evaluate(n:Record<string,number>):Result{
 type Point={day:number;size:number;full:boolean};
 let chains:Point[][]=[],peak=0,peakBefore=0,points=0,stored=0;
 const rows:string[][]=[];
 for(let day=1;day<=n.days;day++){
  const full=(day-1)%n.interval===0;
  const point={day,size:n.dataset*n.factor/100*(full?1:n.change/100),full};
  if(full)chains.push([point]);else chains[chains.length-1].push(point);
  const sum=()=>chains.flat().reduce((a,p)=>a+p.size,0);
  peakBefore=Math.max(peakBefore,sum());
  const cutoff=day-n.retain+1;
  chains=chains.filter(c=>c[c.length-1].day>=cutoff);
  stored=sum();points=chains.flat().length;peak=Math.max(peak,stored);
  rows.push([String(day),full?'Full':'Increment',String(points),fmt(stored)+' GB']);
 }
 const requested=Math.min(n.retain,n.days);
 return {metrics:[m('Peak before chain cleanup',peakBefore,'GB'),m('Peak after cleanup',peak,'GB'),m('Storage on final day',stored,'GB'),m('Restore points on final day',points),m('Requested points available',requested)],table:{title:'Daily retention simulation',headers:['Day','Backup','Points kept','Storage after cleanup'],rows},note:'Entire expired chains are removed only after all their points are older than the requested window. The pre-cleanup peak includes the newly created backup.'};
}
export function calculate(input:Inputs):Outcome{
 const n:Record<string,number>={};
 try{
  for(const f of fields){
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
