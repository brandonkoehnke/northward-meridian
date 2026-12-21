import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "load",
    "label": "Estimated average backed-up load",
    "default": "1",
    "kind": "number",
    "rules": {
      "min": 0.01,
      "max": 100,
      "integer": false
    },
    "unit": "kW",
    "note": ""
  },
  {
    "key": "hours",
    "label": "Requested outage coverage per event",
    "default": "12",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 720,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "events",
    "label": "Illustrative outage events per year",
    "default": "3",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000,
      "integer": true
    },
    "unit": "events/year",
    "note": ""
  },
  {
    "key": "years",
    "label": "Cost comparison years",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 40,
      "integer": true
    },
    "unit": "years",
    "note": ""
  },
  {
    "key": "bc",
    "label": "Battery installed quote",
    "default": "10000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "usable",
    "label": "Battery usable delivered energy at start",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000,
      "integer": false
    },
    "unit": "kWh",
    "note": ""
  },
  {
    "key": "eff",
    "label": "Grid-to-delivered energy efficiency",
    "default": "90",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 100,
      "integer": false
    },
    "unit": "%",
    "note": ""
  },
  {
    "key": "rate",
    "label": "Grid recharge price",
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
    "key": "bm",
    "label": "Battery annual service cost",
    "default": "50",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD/year",
    "note": ""
  },
  {
    "key": "gc",
    "label": "Generator installed quote",
    "default": "5000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD",
    "note": ""
  },
  {
    "key": "burn",
    "label": "Generator fuel use at entered load",
    "default": "0.5",
    "kind": "number",
    "rules": {
      "min": 0.0001,
      "max": 100,
      "integer": false
    },
    "unit": "gal/h",
    "note": ""
  },
  {
    "key": "fuel",
    "label": "Fuel available per event",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000,
      "integer": false
    },
    "unit": "gal",
    "note": ""
  },
  {
    "key": "fp",
    "label": "Fuel price",
    "default": "3",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 30,
      "integer": false
    },
    "unit": "USD/gal",
    "note": ""
  },
  {
    "key": "gm",
    "label": "Generator annual service cost",
    "default": "200",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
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


function evaluate(n:Record<string,number>):Result{
 const btime=n.usable/n.load,gtime=n.fuel/n.burn,b=btime>=n.hours-1e-10*Math.max(1,n.hours)?n.hours:Math.min(n.hours,btime),g=gtime>=n.hours-1e-10*Math.max(1,n.hours)?n.hours:Math.min(n.hours,gtime),bEvent=b*n.load/(n.eff/100)*n.rate,gEvent=g*n.burn*n.fp;
 const bc=n.bc+n.years*(n.bm+n.events*bEvent),gc=n.gc+n.years*(n.gm+n.events*gEvent);
 return {metrics:[m('Battery unmet hours per event',n.hours-b,'h'),m('Generator unmet hours per event',n.hours-g,'h'),m('Battery modeled maximum runtime',btime,'h'),m('Generator fuel-limited runtime',gtime,'h'),m('Battery served energy per event',b*n.load,'kWh'),m('Generator served energy per event',g*n.load,'kWh'),m('Battery recharge cost per event',bEvent,'USD'),m('Generator fuel cost per event',gEvent,'USD'),m('Battery modeled horizon cost',bc,'USD'),m('Generator modeled horizon cost',gc,'USD'),m('Requested service status',b===n.hours&&g===n.hours?'Both cover requested duration':'At least one has unmet hours')],note:'Costs reflect modeled service actually supplied, not the cost of covering any unmet hours.'};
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
  const result=evaluate(n);
  if(result.metrics.some(metric=>typeof metric.value==="number"&&!Number.isFinite(metric.value)))throw Error("Result exceeds the supported numerical range.");
  return {result,error:null};
 }catch(e){return {result:null,error:e instanceof Error?e.message:"Enter valid inputs."};}
}
