import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "heat",
    "label": "Annual delivered space heat",
    "default": "60",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000,
      "integer": false
    },
    "unit": "MMBtu/year",
    "note": ""
  },
  {
    "key": "electric",
    "label": "Electricity rate",
    "default": "0.2",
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
    "key": "gas",
    "label": "Natural gas price",
    "default": "1.5",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 30,
      "integer": false
    },
    "unit": "USD/therm",
    "note": ""
  },
  {
    "key": "afue",
    "label": "Gas furnace AFUE",
    "default": "95",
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
    "key": "warm",
    "label": "Milder-condition heat pump COP",
    "default": "3.5",
    "kind": "number",
    "rules": {
      "min": 0.1,
      "max": 10,
      "integer": false
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "cold",
    "label": "Colder-condition heat pump COP",
    "default": "2",
    "kind": "number",
    "rules": {
      "min": 0.1,
      "max": 10,
      "integer": false
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "share",
    "label": "Delivered heat share at colder condition",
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
    "key": "fixed",
    "label": "Annual gas service charge avoided only if service ends",
    "default": "0",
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
 const heat=n.heat*1e6,kwh=heat/3412*((1-n.share/100)/n.warm+n.share/100/n.cold),therms=heat/100000/(n.afue/100),hp=kwh*n.electric,gas=therms*n.gas+n.fixed,eff=1/((1-n.share/100)/n.warm+n.share/100/n.cold),threshold=n.gas>0?n.electric*100000*(n.afue/100)/(3412*n.gas):'No positive gas energy price';
 return {metrics:[m('Annual heat pump energy cost',hp,'USD'),m('Annual gas cost including entered avoidable charge',gas,'USD'),m('Heat pump minus gas annual cost',hp-gas,'USD'),m('Heat pump electricity',kwh,'kWh'),m('Gas input energy',therms,'therms'),m('Effective heat-weighted COP',eff),m('Energy-only break-even COP',threshold),m('Heat pump variable cost per delivered MMBtu',1e6/3412/eff*n.electric,'USD'),m('Gas variable cost per delivered MMBtu',10/(n.afue/100)*n.gas,'USD')]};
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
