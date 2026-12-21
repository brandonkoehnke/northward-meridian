import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "l",
    "label": "Usable internal length",
    "default": "1200",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": "Plain decimal millimeters; at most six decimal places."
  },
  {
    "key": "w",
    "label": "Usable internal width",
    "default": "1000",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": "Plain decimal millimeters; at most six decimal places."
  },
  {
    "key": "h",
    "label": "Usable stacking height",
    "default": "1000",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": "Plain decimal millimeters; at most six decimal places."
  },
  {
    "key": "a",
    "label": "Box length",
    "default": "400",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": "Plain decimal millimeters; at most six decimal places."
  },
  {
    "key": "b",
    "label": "Box width",
    "default": "250",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": "Plain decimal millimeters; at most six decimal places."
  },
  {
    "key": "c",
    "label": "Box height",
    "default": "200",
    "kind": "number",
    "rules": {
      "min": 1e-06,
      "max": 1000000.0,
      "integer": false
    },
    "unit": "mm",
    "note": "Plain decimal millimeters; at most six decimal places."
  },
  {
    "key": "orientation",
    "label": "Permitted orientation",
    "default": "upright",
    "kind": "select",
    "options": [
      {
        "value": "upright",
        "label": "Keep box height vertical"
      },
      {
        "value": "all",
        "label": "Allow all six orientations"
      }
    ],
    "note": ""
  },
  {
    "key": "quantity",
    "label": "Boxes to place",
    "default": "50",
    "kind": "number",
    "rules": {
      "min": 0,
      "max": 1000000000.0,
      "integer": true
    },
    "unit": "",
    "note": ""
  }
];
export function visibleField(field:Field,input:Inputs):boolean{return !field.when||field.when.values.includes(input[field.when.key]);}
export const defaults:Inputs=Object.fromEntries(fields.map(f=>[f.key,f.default]));
export function fmt(n:number):string{
 const a=Math.abs(n);
 if(a!==0&&(a<0.00000005||a>=1e15))return n.toExponential(4);
 return new Intl.NumberFormat("en-US",{maximumFractionDigits:7}).format(n===0?0:n);
}
export function formatMetric(metric:Metric):string{
 const {value,unit}=metric;
 if(typeof value==="string")return value;
 if(unit==="USD")return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(value);
 return fmt(value)+(unit?" "+unit:"");
}
function m(label:string,value:number|string,unit=""):Metric{return {label,value,unit};}


function dimension(s:string,allowNegative=false):number{
 if(!/^[+-]?(?:\d+(?:\.\d{0,6})?|\.\d{1,6})$/.test(s.trim()))throw Error("Use plain decimal dimensions with at most six decimal places.");
 const v=Number(s),scaled=Math.round(v*1e6);if(!Number.isSafeInteger(scaled)||Math.abs(v)>1e6||(!allowNegative&&scaled<0))throw Error("Dimension outside the supported range.");return scaled;
}

function evaluate(n:Record<string,number>,input:Inputs):Result{const space=[dimension(input.l),dimension(input.w),dimension(input.h)],box=[dimension(input.a),dimension(input.b),dimension(input.c)];if([...space,...box].some(v=>v<=0))throw Error("Dimensions must be positive.");const perms=input.orientation==="upright"?[[0,1,2],[1,0,2]]:[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],rows=perms.map(p=>{const dims=p.map(i=>box[i]),counts=dims.map((v,i)=>Number(BigInt(space[i])/BigInt(v)));const capacity=counts.reduce((a,b)=>a*BigInt(b),BigInt(1));return {dims,counts,capacity};});let best=rows[0];for(const row of rows)if(row.capacity>best.capacity)best=row;const wanted=BigInt(n.quantity),placed=best.capacity<wanted?best.capacity:wanted,volume=n.l*n.w*n.h/1e9,each=n.a*n.b*n.c/1e9,occupied=Number(placed)*each;return {metrics:[m("Best uniform grid capacity",best.capacity.toString()),m("Boxes placed in grid",placed.toString()),m("Boxes not placed",(wanted-placed).toString()),m("Usable volume",volume,"m³"),m("Occupied box volume",occupied,"m³"),m("Cube utilization",100*occupied/volume,"%"),m("Unused cube",Math.max(0,volume-occupied),"m³")],table:{title:"Uniform orientation comparison",headers:["Box L × W × H (mm)","Grid L × W × H","Capacity"],rows:rows.map(r=>[r.dims.map(v=>fmt(v/1e6)).join(" × "),r.counts.join(" × "),r.capacity.toString()])}};}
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
