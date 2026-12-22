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
    "label": "Notation mode",
    "default": "embedded",
    "kind": "select",
    "options": [
      {
        "value": "embedded",
        "label": "Embedded decimal resistor notation"
      },
      {
        "value": "si",
        "label": "SI prefix after number"
      }
    ],
    "note": ""
  },
  {
    "key": "value",
    "label": "Value or marking",
    "default": "4k7",
    "kind": "text",
    "maxLength": 100,
    "optional": false,
    "note": "SI mode examples: 4.7 k, 2.2 u, 3 M. Do not append a unit symbol."
  },
  {
    "key": "unit",
    "label": "Base unit",
    "default": "ohm",
    "kind": "select",
    "options": [
      {
        "value": "ohm",
        "label": "Ohms (Ω)"
      },
      {
        "value": "V",
        "label": "Volts (V)"
      },
      {
        "value": "A",
        "label": "Amperes (A)"
      },
      {
        "value": "F",
        "label": "Farads (F)"
      },
      {
        "value": "H",
        "label": "Henrys (H)"
      },
      {
        "value": "Hz",
        "label": "Hertz (Hz)"
      },
      {
        "value": "none",
        "label": "Unitless"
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


function evaluate(input:Inputs):Result{
 const s=input.value.trim(),prefixes:Record<string,number>={Q:30,R:27,Y:24,Z:21,E:18,P:15,T:12,G:9,M:6,k:3,h:2,da:1,"":0,d:-1,c:-2,m:-3,"μ":-6,"µ":-6,u:-6,n:-9,p:-12,f:-15,a:-18,z:-21,y:-24,r:-27,q:-30};
 let coefficient:number,exponent:number;
 if(input.mode==="embedded"){
  if(input.unit!=="ohm")throw Error("Embedded resistor notation requires the ohm base unit.");
  const match=/^(\d*)([RrKkM])(\d*)$/.exec(s);if(!match||(!match[1]&&!match[3]))throw Error("Use a marking such as 4k7, R47 or 1M0.");coefficient=Number((match[1]||"0")+"."+(match[3]||"0"));exponent=match[2]==="M"?6:/[Kk]/.test(match[2])?3:0;
 }else{const match=/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*([A-Za-zμµ]*)$/.exec(s);if(!match||!Object.hasOwn(prefixes,match[2]))throw Error("Enter one number and a recognized case-sensitive SI prefix without the unit symbol.");coefficient=Number(match[1]);if(coefficient===0&&/[1-9]/.test(match[1].split(/[eE]/)[0]))throw Error("Coefficient underflows the supported range.");exponent=prefixes[match[2]];}
 const value=coefficient*10**exponent;if(!Number.isFinite(value)||(coefficient!==0&&value===0))throw Error("Value outside the supported floating-point range.");
 const unit=input.unit==="ohm"?"Ω":input.unit==="none"?"":input.unit;
 return {metrics:[m("Normalized base value",value,unit),m("Decimal multiplier exponent",exponent),m("Coefficient",coefficient)],note:"Display rounding is for readability; compare the same physical units and verify component markings in the datasheet."};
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
