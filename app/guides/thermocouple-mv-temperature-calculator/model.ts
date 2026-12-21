import {readToolNumber,numberIssueText,type NumberRules} from "../../../lib/tool-ux.ts";
export type Inputs=Record<string,string>;
type FieldBase={key:string;label:string;default:string;note:string;when?:{key:string;values:string[]}};
export type Field=FieldBase&({kind:"number";rules:NumberRules;unit:string}|{kind:"select";options:{value:string;label:string}[]}|{kind:"text"|"textarea";maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];table?:{title:string;headers:string[];rows:string[][]};note?:string;plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};bands?:string[]};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const fields:readonly Field[]=[
  {
    "key": "type",
    "label": "Thermocouple type",
    "default": "K",
    "kind": "select",
    "options": [
      {
        "value": "K",
        "label": "Type K"
      },
      {
        "value": "J",
        "label": "Type J"
      }
    ],
    "note": ""
  },
  {
    "key": "mode",
    "label": "Conversion direction",
    "default": "temp",
    "kind": "select",
    "options": [
      {
        "value": "temp",
        "label": "Hot-junction temperature to measured mV"
      },
      {
        "value": "mv",
        "label": "Measured mV to hot-junction temperature"
      }
    ],
    "note": ""
  },
  {
    "key": "value",
    "label": "Hot temperature or measured mV",
    "default": "100",
    "kind": "number",
    "rules": {
      "min": -200,
      "max": 1000,
      "integer": false
    },
    "unit": "",
    "note": ""
  },
  {
    "key": "cj",
    "label": "Cold-junction temperature",
    "default": "0",
    "kind": "number",
    "rules": {
      "min": -50,
      "max": 100,
      "integer": false
    },
    "unit": "°C",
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


function poly(c:readonly number[],t:number):number{let y=0;for(let i=c.length-1;i>=0;i--)y=y*t+c[i];return y;}
export function emf(type:string,t:number):number{
 if(t===0)return 0;
 if(type==="J")return poly([0,.050381187815,.00003047583693,-.00000008568106572,.00000000013228195295,-.00000000000017052958337,.00000000000000020948090697,-.00000000000000000012538395336,.000000000000000000000015631725697],t);
 // NIST Monograph 175 Table 7.3.1: coefficients here in microvolts; convert output to millivolts.
 if(t<0)return poly([0,39.450128025,2.3622373598e-2,-3.2858906784e-4,-4.9904828777e-6,-6.7509059173e-8,-5.7410327428e-10,-3.1088872894e-12,-1.0451609365e-14,-1.9889266878e-17,-1.6322697486e-20],t)/1000;
 return (poly([-17.600413686,38.921204975,1.8558770032e-2,-9.9457592874e-5,3.1840945719e-7,-5.6072844889e-10,5.6075059059e-13,-3.2020720003e-16,9.7151147152e-20,-1.2104721275e-23],t)+118.5976*Math.exp(-1.183432e-4*(t-126.9686)**2))/1000;
}

function evaluate(n:Record<string,number>,input:Inputs):Result{
 const type=input.type,upper=type==="K"?1000:760,lower=-200;
 const cold=emf(type,n.cj);let hot:number;
 if(input.mode==="temp"){hot=n.value;if(hot<lower||hot>upper)throw Error(`Temperature is outside the supported ${type} reference interval.`);}else{
  const target=n.value+cold;if(target<emf(type,lower)||target>emf(type,upper))throw Error("Compensated voltage lies outside the supported reference interval.");let lo=lower,hi=upper;for(let i=0;i<64;i++){const mid=(lo+hi)/2;if(emf(type,mid)<target)lo=mid;else hi=mid;}hot=target===0?0:(lo+hi)/2;
 }
 const ref=emf(type,hot);return {metrics:[m("Hot-junction reference temperature",hot,"°C"),m("Measured thermocouple voltage",ref-cold,"mV"),m("Hot-junction EMF at 0 °C reference",ref,"mV"),m("Cold-junction reference EMF",cold,"mV")],note:"Reference curve values are not measurement accuracy. Check the cold-junction measurement and sensor ratings separately."};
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
