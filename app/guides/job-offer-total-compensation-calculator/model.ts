import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "amode",
    "label": "A pay basis",
    "default": "salary",
    "kind": "select",
    "options": [
      {
        "value": "salary",
        "label": "Annual salary"
      },
      {
        "value": "hourly",
        "label": "Hourly rate"
      }
    ],
    "note": ""
  },
  {
    "key": "asalary",
    "label": "A annual base salary",
    "default": "85000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD",
    "note": "",
    "when": {
      "key": "amode",
      "values": [
        "salary"
      ]
    }
  },
  {
    "key": "ahourly",
    "label": "A hourly base rate",
    "default": "40",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000,
      "integer": false
    },
    "unit": "USD/h",
    "note": "",
    "when": {
      "key": "amode",
      "values": [
        "hourly"
      ]
    }
  },
  {
    "key": "aweekly",
    "label": "A paid/standard hours per week",
    "default": "40",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 112,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "aweeks",
    "label": "A paid weeks per year",
    "default": "52",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 52,
      "integer": false
    },
    "unit": "weeks",
    "note": ""
  },
  {
    "key": "apto",
    "label": "A paid days off within paid weeks",
    "default": "15",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 260,
      "integer": false
    },
    "unit": "days",
    "note": ""
  },
  {
    "key": "abonus",
    "label": "A expected annual cash bonus",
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
    "key": "abenefit",
    "label": "A annual employer-paid benefit value",
    "default": "5000",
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
    "key": "atravel",
    "label": "A round-trip commute per working day",
    "default": "60",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1440,
      "integer": false
    },
    "unit": "min",
    "note": ""
  },
  {
    "key": "acommute",
    "label": "A annual commute and work expenses",
    "default": "3000",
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
    "key": "bmode",
    "label": "B pay basis",
    "default": "hourly",
    "kind": "select",
    "options": [
      {
        "value": "salary",
        "label": "Annual salary"
      },
      {
        "value": "hourly",
        "label": "Hourly rate"
      }
    ],
    "note": ""
  },
  {
    "key": "bsalary",
    "label": "B annual base salary",
    "default": "90000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "USD",
    "note": "",
    "when": {
      "key": "bmode",
      "values": [
        "salary"
      ]
    }
  },
  {
    "key": "bhourly",
    "label": "B hourly base rate",
    "default": "45",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000,
      "integer": false
    },
    "unit": "USD/h",
    "note": "",
    "when": {
      "key": "bmode",
      "values": [
        "hourly"
      ]
    }
  },
  {
    "key": "bweekly",
    "label": "B paid/standard hours per week",
    "default": "40",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 112,
      "integer": false
    },
    "unit": "h",
    "note": ""
  },
  {
    "key": "bweeks",
    "label": "B paid weeks per year",
    "default": "50",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 52,
      "integer": false
    },
    "unit": "weeks",
    "note": ""
  },
  {
    "key": "bpto",
    "label": "B paid days off within paid weeks",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 260,
      "integer": false
    },
    "unit": "days",
    "note": ""
  },
  {
    "key": "bbonus",
    "label": "B expected annual cash bonus",
    "default": "2000",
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
    "key": "bbenefit",
    "label": "B annual employer-paid benefit value",
    "default": "3000",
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
    "key": "btravel",
    "label": "B round-trip commute per working day",
    "default": "30",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1440,
      "integer": false
    },
    "unit": "min",
    "note": ""
  },
  {
    "key": "bcommute",
    "label": "B annual commute and work expenses",
    "default": "1500",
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


function evaluate(n:Record<string,number>,input:Inputs):Result{
 const calc=(p:string)=>{const get=(k:string)=>n[p+k],weeks=get('weeks'),days=weeks*5-get('pto');if(days<=0)throw Error('Paid days off must leave at least some working time.');const base=input[p+'mode']==='salary'?get('salary'):get('hourly')*get('weekly')*weeks,cash=base+get('bonus'),gross=cash+get('benefit'),time=days*get('weekly')/5+days*get('travel')/60;return {base,cash,gross,time,value:gross-get('commute'),worked:days*get('weekly')/5};};const a=calc('a'),b=calc('b');
 return {metrics:[m('A modeled annual compensation less work costs',a.value,'USD'),m('B modeled annual compensation less work costs',b.value,'USD'),m('B minus A modeled annual value',b.value-a.value,'USD'),m('A gross cash compensation',a.cash,'USD'),m('B gross cash compensation',b.cash,'USD'),m('A employer-inclusive gross compensation',a.gross,'USD'),m('B employer-inclusive gross compensation',b.gross,'USD'),m('A actual working hours',a.worked,'h'),m('B actual working hours',b.worked,'h'),m('A work and commute hours',a.time,'h'),m('B work and commute hours',b.time,'h'),m('A modeled value per work and commute hour',a.value/a.time,'USD/h'),m('B modeled value per work and commute hour',b.value/b.time,'USD/h')]};}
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
