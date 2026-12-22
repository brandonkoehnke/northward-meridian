import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "ip",
    "label": "IPv6 address",
    "default": "2001:db8:abcd:1234::42",
    "kind": "text",
    "maxLength": 80,
    "note": "Compressed or expanded hexadecimal; optional embedded IPv4.",
    "optional": false
  },
  {
    "key": "prefix",
    "label": "Parent prefix length",
    "default": "56",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 128,
      "integer": true
    },
    "unit": "bits",
    "note": ""
  },
  {
    "key": "child",
    "label": "Child prefix length",
    "default": "64",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 128,
      "integer": true
    },
    "unit": "bits",
    "note": ""
  },
  {
    "key": "index",
    "label": "Child subnet index (zero-based)",
    "default": "3",
    "kind": "text",
    "maxLength": 40,
    "note": "Decimal integer, including very large indices.",
    "optional": false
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

function parseIPv6(raw:string):bigint{
 let text=raw.trim().toLowerCase();if(text.includes('.')){const at=text.lastIndexOf(':');const oct=text.slice(at+1).split('.');if(at<0||oct.length!==4||oct.some(x=>!/^(?:0|[1-9]\d{0,2})$/.test(x)||Number(x)>255))throw Error('Invalid embedded IPv4 address.');const v=oct.map(Number);text=text.slice(0,at+1)+(v[0]*256+v[1]).toString(16)+':'+(v[2]*256+v[3]).toString(16);}
 const split=text.split('::');if(split.length>2)throw Error('Only one compressed zero run is allowed.');const left=split[0]?split[0].split(':'):[],right=split.length===2&&split[1]?split[1].split(':'):[];
 if([...left,...right].some(x=>!/^[0-9a-f]{1,4}$/.test(x)))throw Error('Enter a valid IPv6 hexadecimal address.');const missing=8-left.length-right.length;if(split.length===1?missing!==0:missing<1)throw Error('IPv6 must expand to eight groups.');return [...left,...Array<string>(missing).fill('0'),...right].reduce((v,x)=>(v<<BigInt(16))+BigInt(parseInt(x,16)),BigInt(0));
}
function ipv6(v:bigint):string{const g=Array.from({length:8},(_,i)=>Number((v>>BigInt(16*(7-i)))&BigInt(65535)).toString(16));let best=0,at=-1;for(let i=0;i<8;){if(g[i]!=='0'){i++;continue;}let j=i;while(j<8&&g[j]==='0')j++;if(j-i>best){best=j-i;at=i;}i=j;}return best>=2?g.slice(0,at).join(':')+'::'+g.slice(at+best).join(':'):g.join(':');}

function evaluate(n:Record<string,number>,input:Inputs):Result{
 const ip=parseIPv6(input.ip);if(n.child<n.prefix)throw Error('Child prefix cannot be shorter than the parent.');
 const size=BigInt(1)<<BigInt(128-n.prefix),childSize=BigInt(1)<<BigInt(128-n.child),start=ip/size*size,end=start+size-BigInt(1),count=size/childSize;
 if(!/^\d{1,39}$/.test(input.index.trim()))throw Error('Enter a nonnegative whole child index.');
 const index=BigInt(input.index.trim());if(index>=count)throw Error('Child index is outside the parent prefix.');
 const selected=start+index*childSize;
 return {metrics:[m('Canonical input address',ipv6(ip)),m('Parent network',ipv6(start)+'/'+n.prefix),m('Last parent address',ipv6(end)),m('Exact parent address count',size.toString()),m('Exact child prefix count',count.toString()),m('Selected child network',ipv6(selected)+'/'+n.child),m('Last selected child address',ipv6(selected+childSize-BigInt(1))),m('Addresses per child',childSize.toString())],note:'IPv6 has no broadcast address. Address count is not a count of assignable hosts under every network policy.'};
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
