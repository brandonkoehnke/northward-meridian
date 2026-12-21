import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "basis",
    "label": "Specified encoder number means",
    "default": "cycles",
    "kind": "select",
    "options": [
      {
        "value": "cycles",
        "label": "Cycles per encoder revolution"
      },
      {
        "value": "counts",
        "label": "Already decoded counts per encoder revolution"
      }
    ],
    "note": ""
  },
  {
    "key": "number",
    "label": "Specified encoder number",
    "default": "1024",
    "kind": "number",
    "rules": {
      "min": 1,
      "max": 1000000000.0,
      "integer": true
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "decode",
    "label": "Edges counted per channel cycle",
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
        "label": "x4 quadrature"
      }
    ],
    "note": ""
  },
  {
    "key": "ratio",
    "label": "Encoder revolutions per output revolution",
    "default": "2",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "rev/rev",
    "note": ""
  },
  {
    "key": "travel",
    "label": "Linear travel per output revolution",
    "default": "200",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": ""
  },
  {
    "key": "rpm",
    "label": "Encoder shaft speed",
    "default": "1200",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 10000000.0,
      "integer": false
    },
    "unit": "rpm",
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
 const factor=Number(input.decode),counts=input.basis==="cycles"?n.number*factor:n.number,cycles=input.basis==="cycles"?n.number:n.number/factor;if(!Number.isInteger(cycles))throw Error("Decoded counts must be divisible by the selected edge factor.");const perOut=counts*n.ratio;
 return {metrics:[m("Decoded counts per encoder revolution",counts),m("Counts per output revolution",perOut),m("Nominal linear increment",n.travel/perOut,"mm"),m("Nominal output angle per count",360/perOut,"degrees"),m("Channel cycle frequency",n.rpm*cycles/60,"Hz"),m("Decoded count rate",n.rpm*counts/60,"counts/s"),m("Output shaft speed",n.rpm/n.ratio,"rpm")],note:"A fractional count/revolution can be a nominal ratio; the receiver observes discrete integer edges. This is not positioning accuracy."};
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
