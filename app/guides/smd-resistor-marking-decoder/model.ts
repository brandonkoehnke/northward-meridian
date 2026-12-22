import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "mark",
    "label": "Resistor marking",
    "default": "472",
    "kind": "text",
    "maxLength": 100,
    "optional": false,
    "note": "Examples: 472, 1001, 4R7, R47. EIA-96 is not supported."
  },
  {
    "key": "known",
    "label": "Tolerance known",
    "default": "no",
    "kind": "select",
    "options": [
      {
        "value": "no",
        "label": "Unknown"
      },
      {
        "value": "yes",
        "label": "Use entered tolerance"
      }
    ],
    "note": ""
  },
  {
    "key": "tol",
    "label": "Entered resistor tolerance",
    "default": "1",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 50,
      "integer": false
    },
    "unit": "%",
    "note": "",
    "when": {
      "key": "known",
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
 const s=input.mark.trim().toUpperCase();let value:number;
 if(/^\d{3,4}$/.test(s))value=Number(s.slice(0,-1))*10**Number(s.slice(-1));else if(/^(?:\d+R\d*|R\d+)$/.test(s))value=Number(s.replace("R","."));else throw Error("Unsupported code. Enter three/four digits or an R decimal marking.");
 if(!Number.isFinite(value)||value>1e12)throw Error("Resistance outside supported range.");const known=input.known==="yes";
 return {metrics:[m("Nominal resistance",value,"Ω"),m("Equivalent kilohms",value/1000,"kΩ"),m("Tolerance",known?n.tol:"Unknown","%"),m("Minimum resistance",known?value*(1-n.tol/100):"Unknown","Ω"),m("Maximum resistance",known?value*(1+n.tol/100):"Unknown","Ω")],note:"Zero codes can designate jumpers; actual jumper resistance and ratings are separate specifications."};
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
