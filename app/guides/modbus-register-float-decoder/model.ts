import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "width",
    "label": "Number of registers",
    "default": "2",
    "kind": "select",
    "options": [
      {
        "value": "2",
        "label": "Two registers (32 bits)"
      },
      {
        "value": "4",
        "label": "Four registers (64 bits)"
      }
    ],
    "note": ""
  },
  {
    "key": "mode",
    "label": "Conversion direction and type",
    "default": "decode",
    "kind": "select",
    "options": [
      {
        "value": "decode",
        "label": "Decode entered hexadecimal registers"
      },
      {
        "value": "unsigned",
        "label": "Encode unsigned integer"
      },
      {
        "value": "signed",
        "label": "Encode signed integer"
      },
      {
        "value": "float",
        "label": "Encode IEEE-754 float"
      }
    ],
    "note": ""
  },
  {
    "key": "value",
    "label": "Registers or decimal value",
    "default": "3F80 0000",
    "kind": "text",
    "maxLength": 100,
    "optional": false,
    "note": "Decode: exact four-digit hexadecimal registers separated by spaces. Encode: decimal number."
  },
  {
    "key": "words",
    "label": "Register order",
    "default": "normal",
    "kind": "select",
    "options": [
      {
        "value": "normal",
        "label": "Most significant register first"
      },
      {
        "value": "reverse",
        "label": "Least significant register first"
      }
    ],
    "note": ""
  },
  {
    "key": "bytes",
    "label": "Byte order within register",
    "default": "normal",
    "kind": "select",
    "options": [
      {
        "value": "normal",
        "label": "High byte first"
      },
      {
        "value": "reverse",
        "label": "Low byte first"
      }
    ],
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

import {decodeBits,encodeBits} from "../binary-hex-ieee754-inspector/model.ts";

function evaluate(input:Inputs):Result{
 const count=Number(input.width),mode=input.mode;
 const permute=(a:Uint8Array,wr:boolean,br:boolean):Uint8Array=>{const groups=Array.from({length:count},(_,i)=>Array.from(a.slice(2*i,2*i+2)));if(br)groups.forEach(g=>g.reverse());if(wr)groups.reverse();return Uint8Array.from(groups.flat());};
 const wr=input.words==="reverse",br=input.bytes==="reverse";let raw:Uint8Array,canonical:Uint8Array;
 if(mode==="decode"){
  const s=input.value.trim().split(/\s+/);if(s.length!==count||!s.every(x=>/^(?:0x)?[0-9a-f]{4}$/i.test(x)))throw Error("Enter exactly the selected number of four-digit hexadecimal register values.");
  raw=Uint8Array.from(s.flatMap(x=>{const v=parseInt(x,16);return [v>>8,v&255];}));canonical=permute(raw,wr,br);
 }else{canonical=encodeBits(count*16,mode,input.value);raw=permute(canonical,wr,br);}
 const registerText=(a:Uint8Array)=>Array.from({length:count},(_,i)=>((a[2*i]<<8)|a[2*i+1]).toString(16).toUpperCase().padStart(4,"0")).join(" ");
 return {metrics:[m("Register sequence",registerText(raw)),...decodeBits(canonical)],table:{title:"Alternative interpretations of the same register sequence",headers:["Word order","Byte order","Unsigned integer","Signed integer","IEEE-754 value"],rows:[false,true].flatMap(w=>[false,true].map(b=>{const v=decodeBits(permute(raw,w,b)),get=(name:string)=>String(v.find(x=>x.label===name)?.value??"");return [w?"Reversed":"Normal",b?"Swapped":"Normal",get("Unsigned integer"),get("Signed integer"),get("IEEE-754 value")];}))},note:"The table shows interpretations, not the identity or validity of device data."};
}
export function calculate(input:Inputs):Outcome{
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
   }else if(f.kind==="select"){
    if(!f.options.some(o=>o.value===draft))throw Error(`${f.label}: select a listed option.`);
   }else if(draft.length>f.maxLength||(!f.optional&&!draft.trim()))throw Error(`${f.label}: enter a value within the stated length limit.`);
  }
  const result=evaluate(input);
  if(result.metrics.some(metric=>typeof metric.value==="number"&&!Number.isFinite(metric.value)))throw Error("Result exceeds the supported numerical range.");
  return {result,error:null};
 }catch(e){return {result:null,error:e instanceof Error?e.message:"Enter valid inputs."};}
}
