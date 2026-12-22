import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "old",
    "label": "Reference tire size",
    "default": "265/65R18",
    "kind": "text",
    "maxLength": 25,
    "optional": false,
    "note": "Enter width/aspect ratio R wheel diameter; for example 265/65R18."
  },
  {
    "key": "new",
    "label": "Proposed tire size",
    "default": "275/70R18",
    "kind": "text",
    "maxLength": 25,
    "optional": false,
    "note": "Metric radial notation only, optional P or LT prefix."
  },
  {
    "key": "speed",
    "label": "Speedometer indicated speed",
    "default": "60",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 200,
      "integer": false
    },
    "unit": "mph",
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


function tire(s:string){const match=/^(?:P|LT)?\s*(\d{2,3})\s*\/\s*(\d{2})\s*R\s*(\d{2}(?:\.\d)?)$/i.exec(s.trim());if(!match)throw Error('Enter metric radial tire notation such as 265/65R18.');const w=Number(match[1]),a=Number(match[2]),r=Number(match[3]);if(w<80||w>500||a<15||a>95||r<10||r>30)throw Error('Tire dimensions are outside the supported nominal range.');return {d:r*25.4+2*w*a/100};}

function evaluate(n:Record<string,number>,input:Inputs):Result{
 const a=tire(input.old),b=tire(input.new),ratio=b.d/a.d;
 return {metrics:[m('Nominal diameter change',(ratio-1)*100,'%'),m('Reference diameter',a.d,'mm'),m('Proposed diameter',b.d,'mm'),m('Reference diameter in inches',a.d/25.4,'in'),m('Proposed diameter in inches',b.d/25.4,'in'),m('Reference circumference',Math.PI*a.d,'mm'),m('Proposed circumference',Math.PI*b.d,'mm'),m('Nominal actual speed',n.speed*ratio,'mph'),m('Actual minus indicated speed',n.speed*(ratio-1),'mph'),m('Reference revolutions per mile',1609344/(Math.PI*a.d),'rev/mi'),m('Proposed revolutions per mile',1609344/(Math.PI*b.d),'rev/mi'),m('Nominal radius change',(b.d-a.d)/2,'mm')]};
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
