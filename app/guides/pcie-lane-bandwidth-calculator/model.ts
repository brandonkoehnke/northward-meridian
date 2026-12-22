import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "expectedGen",
    "label": "Expected PCIe generation",
    "default": "4",
    "kind": "select",
    "options": [
      {
        "value": "1",
        "label": "Gen 1"
      },
      {
        "value": "2",
        "label": "Gen 2"
      },
      {
        "value": "3",
        "label": "Gen 3"
      },
      {
        "value": "4",
        "label": "Gen 4"
      },
      {
        "value": "5",
        "label": "Gen 5"
      }
    ],
    "note": ""
  },
  {
    "key": "expectedLanes",
    "label": "Expected lane width",
    "default": "4",
    "kind": "select",
    "options": [
      {
        "value": "1",
        "label": "x1"
      },
      {
        "value": "2",
        "label": "x2"
      },
      {
        "value": "4",
        "label": "x4"
      },
      {
        "value": "8",
        "label": "x8"
      },
      {
        "value": "16",
        "label": "x16"
      }
    ],
    "note": ""
  },
  {
    "key": "actualGen",
    "label": "Negotiated PCIe generation",
    "default": "3",
    "kind": "select",
    "options": [
      {
        "value": "1",
        "label": "Gen 1"
      },
      {
        "value": "2",
        "label": "Gen 2"
      },
      {
        "value": "3",
        "label": "Gen 3"
      },
      {
        "value": "4",
        "label": "Gen 4"
      },
      {
        "value": "5",
        "label": "Gen 5"
      }
    ],
    "note": ""
  },
  {
    "key": "actualLanes",
    "label": "Negotiated lane width",
    "default": "4",
    "kind": "select",
    "options": [
      {
        "value": "1",
        "label": "x1"
      },
      {
        "value": "2",
        "label": "x2"
      },
      {
        "value": "4",
        "label": "x4"
      },
      {
        "value": "8",
        "label": "x8"
      },
      {
        "value": "16",
        "label": "x16"
      }
    ],
    "note": ""
  },
  {
    "key": "efficiency",
    "label": "Additional useful-payload allowance",
    "default": "80",
    "kind": "number",
    "rules": {
      "min": 0.01,
      "max": 100,
      "integer": false
    },
    "unit": "%",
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

function evaluate(n:Record<string,number>,input:Inputs):Result{
 const rate=[0,2.5,5,8,16,32],calc=(g:number,l:number)=>rate[g]*(g<=2?8/10:128/130)*l/8;
 const eg=Number(input.expectedGen),el=Number(input.expectedLanes),ag=Number(input.actualGen),al=Number(input.actualLanes),expected=calc(eg,el),actual=calc(ag,al);
 return {metrics:[m('Expected encoding-adjusted bandwidth',expected,'GB/s'),m('Negotiated encoding-adjusted bandwidth',actual,'GB/s'),m('Negotiated vs. expected',actual/expected*100,'%'),m('Estimated useful one-way bandwidth',actual*n.efficiency/100,'GB/s'),m('Negotiated signaling rate per lane',rate[ag],'GT/s')],note:'Each direction is independent. Do not double one-way bandwidth when evaluating a single sequential read or write.'};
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
  const result=evaluate(n,input);
  if(result.metrics.some(metric=>typeof metric.value==="number"&&!Number.isFinite(metric.value)))throw Error("Result exceeds the supported numerical range.");
  return {result,error:null};
 }catch(e){return {result:null,error:e instanceof Error?e.message:"Enter valid inputs."};}
}
