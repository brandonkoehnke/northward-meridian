import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "years",
    "label": "Ownership horizon",
    "default": "5",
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
    "key": "miles",
    "label": "Annual driving distance",
    "default": "12000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 500000,
      "integer": false
    },
    "unit": "mi/year",
    "note": ""
  },
  {
    "key": "ev",
    "label": "EV out-the-door purchase price",
    "default": "35000",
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
    "key": "incentive",
    "label": "Verified EV incentive not in price",
    "default": "0",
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
    "key": "charger",
    "label": "Additional charging equipment cost",
    "default": "1000",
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
    "key": "evend",
    "label": "EV resale at horizon",
    "default": "17000",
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
    "key": "kwh",
    "label": "EV billed energy per 100 miles",
    "default": "30",
    "kind": "number",
    "rules": {
      "min": 0.01,
      "max": 500,
      "integer": false
    },
    "unit": "kWh/100 mi",
    "note": ""
  },
  {
    "key": "public",
    "label": "Share of billed energy at public chargers",
    "default": "20",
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
    "key": "home",
    "label": "Home electricity rate",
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
    "key": "away",
    "label": "Public charging electricity rate",
    "default": "0.4",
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
    "key": "evother",
    "label": "EV annual insurance, maintenance and other costs",
    "default": "1800",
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
    "key": "gas",
    "label": "Gas car out-the-door price",
    "default": "30000",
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
    "key": "gasend",
    "label": "Gas car resale at horizon",
    "default": "14000",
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
    "key": "mpg",
    "label": "Gas car fuel economy",
    "default": "30",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 300,
      "integer": false
    },
    "unit": "mpg",
    "note": ""
  },
  {
    "key": "fuel",
    "label": "Gasoline price",
    "default": "3.5",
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
    "key": "gasother",
    "label": "Gas car annual insurance, maintenance and other costs",
    "default": "2000",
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
 if(n.incentive>n.ev)throw Error('EV incentive exceeds entered purchase price.');
 const energy=n.miles*n.kwh/100,rate=n.home*(1-n.public/100)+n.away*n.public/100,evfuel=energy*rate,gasfuel=n.miles/n.mpg*n.fuel;
 const ev=n.ev-n.incentive+n.charger+n.years*(evfuel+n.evother)-n.evend,gas=n.gas+n.years*(gasfuel+n.gasother)-n.gasend;
 return {metrics:[m('EV ownership cost',ev,'USD'),m('Gas ownership cost',gas,'USD'),m('EV minus gas ownership cost',ev-gas,'USD'),m('Annual EV energy cost',evfuel,'USD'),m('Annual gas fuel cost',gasfuel,'USD'),m('Annual billed EV electricity',energy,'kWh'),m('Blended electricity price',rate,'USD/kWh'),m('Annual operating cost savings with EV',gasfuel+n.gasother-evfuel-n.evother,'USD')]};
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
