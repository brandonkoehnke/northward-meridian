import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "disks",
    "label": "Physical disks",
    "default": "8",
    "kind": "number",
    "rules": {
      "min": 2,
      "max": 240,
      "integer": true
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "tb",
    "label": "Capacity per disk",
    "default": "4",
    "kind": "number",
    "rules": {
      "min": 0.001,
      "max": 1000,
      "integer": false
    },
    "unit": "TB",
    "note": ""
  },
  {
    "key": "spares",
    "label": "Reserved spare disks",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 238,
      "integer": true
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "width",
    "label": "Disks per parity group",
    "default": "4",
    "kind": "number",
    "rules": {
      "min": 3,
      "max": 120,
      "integer": true
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "reserve",
    "label": "Planning reserve",
    "default": "10",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 95,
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

function evaluate(n:Record<string,number>):Result{
 const active=n.disks-n.spares;
 if(active<2)throw Error('At least two active disks are needed.');
 const rows:string[][]=[];
 const layouts=[['Two-way mirrors',2,1],['RAIDZ1',n.width,1],['RAIDZ2',n.width,2],['RAIDZ3',n.width,3]] as const;
 for(const [name,width,parity] of layouts){
  const groups=Math.floor(active/width), left=active-groups*width;
  if(groups===0||width<=parity){rows.push([name,'Not feasible','—','—','—','—']);continue;}
  const data=groups*(width-parity)*n.tb;
  rows.push([name,String(groups),String(left),fmt(data)+' TB',fmt(data*1e12/2**40)+' TiB',fmt(data*(1-n.reserve/100))+' TB']);
 }
 const raw=n.disks*n.tb;
 return {metrics:[m('Installed raw capacity',raw,'TB'),m('Active raw capacity',active*n.tb,'TB'),m('Installed raw capacity (binary)',raw*1e12/2**40,'TiB'),m('Reserved spare capacity',n.spares*n.tb,'TB')],table:{title:'Nominal layout comparison',headers:['Layout','Groups','Unused active disks','Nominal data','Nominal binary','After reserve'],rows},note:'Each mirror can tolerate one member loss; each RAIDZ group has its entered parity count. Losing a whole top-level group can lose the pool.'};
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
  const result=evaluate(n);
  if(result.metrics.some(metric=>typeof metric.value==="number"&&!Number.isFinite(metric.value)))throw Error("Result exceeds the supported numerical range.");
  return {result,error:null};
 }catch(e){return {result:null,error:e instanceof Error?e.message:"Enter valid inputs."};}
}
