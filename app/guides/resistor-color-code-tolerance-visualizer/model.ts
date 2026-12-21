import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "mode",
    "label": "Conversion direction",
    "default": "decode",
    "kind": "select",
    "options": [
      {
        "value": "decode",
        "label": "Colors to resistance"
      },
      {
        "value": "encode",
        "label": "Resistance to colors"
      }
    ],
    "note": ""
  },
  {
    "key": "bands",
    "label": "Band count",
    "default": "4",
    "kind": "select",
    "options": [
      {
        "value": "4",
        "label": "Four bands"
      },
      {
        "value": "5",
        "label": "Five bands"
      }
    ],
    "note": ""
  },
  {
    "key": "colors",
    "label": "Color names in order",
    "default": "brown black red gold",
    "kind": "text",
    "maxLength": 100,
    "optional": false,
    "note": "Space-separated; example: brown black red gold.",
    "when": {
      "key": "mode",
      "values": [
        "decode"
      ]
    }
  },
  {
    "key": "ohms",
    "label": "Resistance to encode",
    "default": "1000",
    "kind": "number",
    "rules": {
      "min": 0.01,
      "max": 1000000000000.0,
      "integer": false
    },
    "unit": "Ω",
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "encode"
      ]
    }
  },
  {
    "key": "tolerance",
    "label": "Tolerance for encoding",
    "default": "gold",
    "kind": "select",
    "options": [
      {
        "value": "brown",
        "label": "Brown ±1%"
      },
      {
        "value": "red",
        "label": "Red ±2%"
      },
      {
        "value": "green",
        "label": "Green ±0.5%"
      },
      {
        "value": "blue",
        "label": "Blue ±0.25%"
      },
      {
        "value": "violet",
        "label": "Violet ±0.1%"
      },
      {
        "value": "grey",
        "label": "Grey ±0.05%"
      },
      {
        "value": "gold",
        "label": "Gold ±5%"
      },
      {
        "value": "silver",
        "label": "Silver ±10%"
      }
    ],
    "note": "",
    "when": {
      "key": "mode",
      "values": [
        "encode"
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
 const digits=["black","brown","red","orange","yellow","green","blue","violet","grey","white"],tol:Record<string,number>={brown:1,red:2,green:.5,blue:.25,violet:.1,grey:.05,gold:5,silver:10},multipliers:Record<string,number>={...Object.fromEntries(digits.map((d,i)=>[d,i])),gold:-1,silver:-2};
 const count=Number(input.bands)-2;let colors:string[],value:number,tolerance:number;
 if(input.mode==="decode"){
  colors=input.colors.trim().toLowerCase().replace(/gray/g,"grey").split(/\s+/);if(colors.length!==count+2||colors[0]==="black"||!colors.slice(0,count).every(c=>digits.includes(c))||!Object.hasOwn(multipliers,colors[count])||!Object.hasOwn(tol,colors[count+1]))throw Error("Enter the supported number of valid color names with a nonzero first digit and a valid tolerance band.");
  value=Number(colors.slice(0,count).map(c=>digits.indexOf(c)).join(""))*10**multipliers[colors[count]];tolerance=tol[colors[count+1]];
 }else{
  let exponent=Math.floor(Math.log10(n.ohms))-count+1;let scale=10**exponent,coeff=Math.round(n.ohms/scale);if(coeff===10**count){exponent++;scale=10**exponent;coeff=Math.round(n.ohms/scale);}
  if(exponent< -2||exponent>9||coeff<10**(count-1)||coeff>=10**count||Math.abs(coeff*scale-n.ohms)>Math.abs(n.ohms)*1e-12)throw Error("No exact representation with the selected number of bands and supported multipliers.");
  const mult=exponent===-2?"silver":exponent===-1?"gold":digits[exponent];colors=[...String(coeff).split("").map(d=>digits[Number(d)]),mult,input.tolerance];value=coeff*scale;tolerance=tol[input.tolerance];
 }
 return {metrics:[m("Nominal resistance",value,"Ω"),m("Marked tolerance",tolerance,"%"),m("Minimum nominal resistance",value*(1-tolerance/100),"Ω"),m("Maximum nominal resistance",value*(1+tolerance/100),"Ω"),m("Bands in reading order",colors.join(" "))],bands:colors,note:"Color names, not color appearance alone, identify the results. Verify the physical part and reading direction."};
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
