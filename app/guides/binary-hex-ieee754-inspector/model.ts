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
    "label": "Bit width",
    "default": "32",
    "kind": "select",
    "options": [
      {
        "value": "8",
        "label": "8 bits"
      },
      {
        "value": "16",
        "label": "16 bits"
      },
      {
        "value": "32",
        "label": "32 bits"
      },
      {
        "value": "64",
        "label": "64 bits"
      }
    ],
    "note": ""
  },
  {
    "key": "mode",
    "label": "Input representation",
    "default": "hex",
    "kind": "select",
    "options": [
      {
        "value": "hex",
        "label": "Hex bytes"
      },
      {
        "value": "binary",
        "label": "Binary bytes"
      },
      {
        "value": "unsigned",
        "label": "Unsigned decimal"
      },
      {
        "value": "signed",
        "label": "Signed decimal"
      },
      {
        "value": "float",
        "label": "IEEE-754 decimal float"
      }
    ],
    "note": ""
  },
  {
    "key": "value",
    "label": "Input value",
    "default": "3F 80 00 00",
    "kind": "text",
    "maxLength": 100,
    "optional": false,
    "note": "For raw input enter exactly the selected number of bytes. Decimal modes encode a numeric value."
  },
  {
    "key": "order",
    "label": "Raw byte order",
    "default": "big",
    "kind": "select",
    "options": [
      {
        "value": "big",
        "label": "Most significant byte first"
      },
      {
        "value": "little",
        "label": "Least significant byte first"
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


export function hexBytes(bytes:Uint8Array):string{return Array.from(bytes,x=>x.toString(16).padStart(2,"0").toUpperCase()).join(" ");}
export function floatText(value:number):string{return Object.is(value,-0)?"-0":String(value);}
export function decodeBits(bytes:Uint8Array):Metric[]{
 const width=bytes.length*8, unsigned=BigInt("0x"+hexBytes(bytes).replace(/ /g,""));
 const signed=BigInt.asIntN(width,unsigned),v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const out=[m("Canonical hex bytes",hexBytes(bytes)),m("Binary bits",unsigned.toString(2).padStart(width,"0")),m("Unsigned integer",unsigned.toString()),m("Signed integer",signed.toString())];
 if(width===32||width===64){
  const f=width===32?v.getFloat32(0,false):v.getFloat64(0,false),eBits=width===32?8:11,fBits=width-eBits-1;
  const exponent=(unsigned>>BigInt(fBits))&((BigInt(1)<<BigInt(eBits))-BigInt(1)),fraction=unsigned&((BigInt(1)<<BigInt(fBits))-BigInt(1));
  const cls=exponent===((BigInt(1)<<BigInt(eBits))-BigInt(1))?(fraction===BigInt(0)?"Infinity":"NaN"):exponent===BigInt(0)?(fraction===BigInt(0)?"Zero":"Subnormal"):"Normal";
  out.push(m("IEEE-754 value",floatText(f)),m("Float classification",cls),m("Sign bit",(unsigned>>BigInt(width-1)).toString()),m("Stored exponent",exponent.toString()),m("Fraction bits",fraction.toString(2).padStart(fBits,"0")));
 }
 return out;
}
export function encodeBits(width:number,mode:string,draft:string):Uint8Array{
 if(![8,16,32,64].includes(width))throw Error("Unsupported bit width.");
 const bytes=new Uint8Array(width/8),v=new DataView(bytes.buffer),s=draft.trim();
 if(mode==="float"){
  if(width!==32&&width!==64)throw Error("Choose 32 or 64 bits for IEEE-754 encoding.");
  if(!/^(?:[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|[+-]?Infinity|NaN)$/.test(s))throw Error("Enter a decimal float, Infinity, -Infinity or NaN.");
  const value=Number(s);if(!Number.isFinite(value)&&!/^(?:[+-]?Infinity|NaN)$/.test(s))throw Error("Decimal float overflows the supported range.");
  if(width===32){v.setFloat32(0,value,false);if(Number.isFinite(value)&&!Number.isFinite(v.getFloat32(0,false)))throw Error("Value overflows binary32; enter Infinity explicitly if intended.");}
  else v.setFloat64(0,value,false);
 }else{
  if(!/^[+-]?\d+$/.test(s))throw Error("Enter a whole decimal integer.");
  const a=BigInt(s),min=mode==="signed"?-(BigInt(1)<<BigInt(width-1)):BigInt(0),max=mode==="signed"?(BigInt(1)<<BigInt(width-1))-BigInt(1):(BigInt(1)<<BigInt(width))-BigInt(1);
  if(a<min||a>max)throw Error("Integer does not fit the selected width and interpretation.");
  let u=BigInt.asUintN(width,a);for(let i=bytes.length-1;i>=0;i--){bytes[i]=Number(u&BigInt(255));u>>=BigInt(8);}
 }
 return bytes;
}

function evaluate(input:Inputs):Result{
 const width=Number(input.width),mode=input.mode,little=input.order==="little";
 let canonical:Uint8Array,raw:Uint8Array;
 if(mode==="hex"||mode==="binary"){
  const s=input.value.trim().replace(mode==="hex"?/^0[xX]/:/^0[bB]/,"").replace(/\s+/g,""),expected=mode==="hex"?width/4:width;
  if(s.length!==expected||!(mode==="hex"?/^[0-9a-fA-F]+$/:/^[01]+$/).test(s))throw Error("Enter exactly the selected bit width in the chosen radix.");
  const step=mode==="hex"?2:8;raw=Uint8Array.from(s.match(new RegExp(`.{${step}}`,"g"))!.map(x=>parseInt(x,mode==="hex"?16:2)));canonical=raw.slice();if(little)canonical.reverse();
 }else{canonical=encodeBits(width,mode,input.value);raw=canonical.slice();if(little)raw.reverse();}
 return {metrics:[m("Bytes in selected order",hexBytes(raw)),...decodeBits(canonical)],note:"Canonical bytes and binary bits are displayed most significant first. Integer strings retain all bits; a float is an interpretation, not a data-type identification."};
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
