import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "mode",
    "label": "Inspection mode",
    "default": "csv",
    "kind": "select",
    "options": [
      {
        "value": "text",
        "label": "Plain text"
      },
      {
        "value": "json",
        "label": "JSON"
      },
      {
        "value": "csv",
        "label": "Comma-separated records"
      }
    ],
    "note": ""
  },
  {
    "key": "text",
    "label": "Paste sample text",
    "default": "id,value\n1,cat\n2,dog\n",
    "kind": "textarea",
    "maxLength": 100000,
    "note": "Synthetic example. Input is a decoded text sample, not original file bytes.",
    "optional": true
  },
  {
    "key": "rows",
    "label": "Projected CSV data records",
    "default": "1000",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
      "integer": true
    },
    "unit": "rows",
    "note": "Only used in CSV mode."
  },
  {
    "key": "header",
    "label": "First CSV record is a header",
    "default": "yes",
    "kind": "select",
    "options": [
      {
        "value": "yes",
        "label": "Yes"
      },
      {
        "value": "no",
        "label": "No"
      }
    ],
    "note": "Only used in CSV mode."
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

function csvRecords(s:string):string[]{
 const out:string[]=[];let start=0,state:'start'|'bare'|'quoted'|'closed'='start';
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(state==='quoted'){if(c==='"'){if(s[i+1]==='"')i++;else state='closed';}continue;}
  if(c==='\n'){out.push(s.slice(start,i));start=i+1;state='start';continue;}
  if(c===','){state='start';continue;}
  if(c==='"'&&state==='start'){state='quoted';continue;}
  if(c==='"'||state==='closed')throw Error('Invalid comma-separated quoting. Use plain text mode or correct the sample.');
  state='bare';
 }
 if(state==='quoted')throw Error('Unclosed quoted CSV field.');
 if(start<s.length)out.push(s.slice(start));return out;
}

function evaluate(n:Record<string,number>,input:Inputs):Result{
 const text=input.text, lf=text.replace(/\r\n|\r/g,'\n');
 const count=(s:string)=>new TextEncoder().encode(s).length;
 const lines=lf.length?lf.split('\n').length-(lf.endsWith('\n')?1:0):0;
 const metrics=[m('UTF-8 bytes',count(text),'B'),m('Unicode code points',Array.from(text).length),m('Physical lines',lines),m('LF-normalized bytes',count(lf),'B'),m('CRLF-normalized bytes',count(lf.replace(/\n/g,'\r\n')),'B')];
 let note='Sizes describe pasted decoded text re-encoded as UTF-8; the original file may differ.';
 if(input.mode==='json'){
  try{JSON.parse(text);}catch{throw Error('Invalid JSON. Use plain text mode to measure incomplete or non-JSON input.');}
  let out='',inString=false,escaped=false;
  for(const c of text){if(inString){out+=c;if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')inString=false;}else if(c==='"'){out+=c;inString=true;}else if(!' \t\r\n'.includes(c))out+=c;}
  metrics.push(m('JSON without insignificant whitespace',count(out),'B'),m('Whitespace bytes saved',count(text)-count(out),'B'));
  note='JSON syntax is checked; whitespace removal preserves number spelling, key order and duplicate keys. No cleaned text is transmitted or exported.';
 }
 if(input.mode==='csv'){
  const records=csvRecords(lf);
  const hasHeader=input.header==='yes';
  const header=hasHeader&&records.length?count(records[0]+'\n'):0;
  const data=records.slice(hasHeader?1:0);
  metrics.push(m('Logical CSV records',records.length),m('Sample data records',data.length));
  if(data.length){const avg=data.reduce((sum,r)=>sum+count(r+'\n'),0)/data.length;metrics.push(m('Mean LF-terminated data record',avg,'B'),m('Projected UTF-8 bytes',header+avg*n.rows,'B'));}
  else if(n.rows===0)metrics.push(m('Projected UTF-8 bytes',header,'B'));else metrics.push(m('Projected UTF-8 bytes','Need a sample data record'));
  note='CSV projection uses LF-normalized records plus one terminating LF per record, and includes the header once. It measures serialized size, not table consistency or import validity.';
 }
 return {metrics,note};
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
