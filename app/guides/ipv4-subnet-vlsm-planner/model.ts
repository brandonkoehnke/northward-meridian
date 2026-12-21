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
    "label": "IPv4 address",
    "default": "192.0.2.42",
    "kind": "text",
    "maxLength": 15,
    "note": "Four decimal octets; no ambiguous leading zeros.",
    "optional": false
  },
  {
    "key": "prefix",
    "label": "Parent prefix length",
    "default": "24",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 32,
      "integer": true
    },
    "unit": "bits",
    "note": ""
  },
  {
    "key": "hosts",
    "label": "LAN host requests (comma-separated)",
    "default": "100,50,20",
    "kind": "text",
    "maxLength": 300,
    "note": "Optional; up to 20 positive host counts. Each LAN gets at least /30.",
    "optional": true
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

function parseIPv4(text:string):number{const oct=text.trim().split('.');if(oct.length!==4||oct.some(x=>!/^(?:0|[1-9]\d{0,2})$/.test(x)||Number(x)>255))throw Error('Enter four decimal IPv4 octets from 0 through 255.');return oct.reduce((v,x)=>v*256+Number(x),0);}
function ipv4(v:number):string{return [24,16,8,0].map(shift=>Math.floor(v/2**shift)%256).join('.');}

function evaluate(n:Record<string,number>,input:Inputs):Result{
 const ip=parseIPv4(input.ip),size=2**(32-n.prefix),network=Math.floor(ip/size)*size,last=network+size-1;
 const capacity=n.prefix>=31?size:size-2;
 const metrics=[m('Network prefix',ipv4(network)+'/'+n.prefix),m('Subnet mask',ipv4(2**32-size)),m('Last address',ipv4(last)),m('Broadcast address',n.prefix>=31?'Not applicable':ipv4(last)),m('Host/address count',capacity),m('First usable address',ipv4(n.prefix>=31?network:network+1)),m('Last usable address',ipv4(n.prefix>=31?last:last-1))];
 const requests=input.hosts.trim()?input.hosts.split(',').map((s,i)=>{const t=s.trim();if(!/^[1-9]\d{0,9}$/.test(t)||Number(t)>2**32-2)throw Error('Enter positive LAN host counts up to 4,294,967,294.');return {hosts:Number(t),i};}):[];
 if(requests.length>20)throw Error('Enter no more than 20 LAN requests.');
 requests.sort((a,b)=>b.hosts-a.hosts||a.i-b.i);
 let cursor=network,allocated=0;
 const rows:string[][]=[];
 for(const r of requests){const count=Math.max(4,2**Math.ceil(Math.log2(r.hosts+2)));const start=Math.ceil(cursor/count)*count;
  if(start+count-1>last){rows.push([String(r.i+1),String(r.hosts),'Does not fit','—']);continue;}
  rows.push([String(r.i+1),String(r.hosts),ipv4(start)+'/'+(32-Math.log2(count)),String(count-2)]);cursor=start+count;allocated+=count;}
 if(requests.length)metrics.push(m('Unallocated parent addresses',size-allocated));
 return {metrics,table:rows.length?{title:'Largest-first LAN allocations',headers:['Request','Hosts needed','Allocated block','LAN host capacity'],rows}:undefined,note:n.prefix===31?'A /31 has two addresses for a point-to-point link under RFC 3021; do not assume that on a broadcast LAN.':n.prefix===32?'A /32 identifies one address, not a broadcast LAN.':'LAN allocations reserve network and broadcast addresses; a request that does not fit is explicitly marked.'};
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
