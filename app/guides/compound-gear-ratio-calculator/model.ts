import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "stages",
    "label": "Gear stages: driver teeth, driven teeth, efficiency (%)",
    "default": "20,60,90\n15,30,80",
    "kind": "textarea",
    "maxLength": 2000,
    "optional": false,
    "note": "One external mesh per row, 1–12 rows. Adjacent stages share a shaft. Use measured or assumed efficiency per stage."
  },
  {
    "key": "rpm",
    "label": "Input speed",
    "default": "1200",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "RPM",
    "note": ""
  },
  {
    "key": "torque",
    "label": "Input torque",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "N·m",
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


function evaluate(n:Record<string,number>,input:Inputs):Result{const rows=input.stages.trim().split(/\r?\n/);if(rows.length>12)throw Error("Use at most 12 stages.");let ratio=1,eff=1;const table:string[][]=[];for(const [i,row] of rows.entries()){const a=row.split(",").map(x=>x.trim());if(a.length!==3||!/^\d+$/.test(a[0])||!/^\d+$/.test(a[1])||!/^\d+(?:\.\d+)?$/.test(a[2]))throw Error(`Stage ${i+1}: enter tooth counts and efficiency.`);const [d,f,e]=a.map(Number);if(d<1||f<1||d>100000||f>100000||e<=0||e>100)throw Error(`Stage ${i+1}: unsupported teeth or efficiency.`);ratio*=f/d;eff*=e/100;table.push([String(i+1),fmt(f/d),fmt(n.rpm/ratio),i%2===0?"Opposite":"Same",fmt(n.torque*ratio*eff)]);}return {metrics:[m("Overall reduction ratio",ratio),m("Output speed",n.rpm/ratio,"RPM"),m("Output direction",rows.length%2?"Opposite":"Same"),m("Combined efficiency",eff*100,"%"),m("Modeled output torque",n.torque*ratio*eff,"N·m")],table:{title:"Stage results",headers:["Stage","Ratio","RPM","Direction","N·m"],rows:table}};}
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
