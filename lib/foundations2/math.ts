/** Bounded parsing and arithmetic helpers for FOUNDATIONS-2 mathematical references. */
import {readToolNumber, numberIssueText, type NumberRules} from '../tool-ux.ts';
export type Inputs=Record<string,string>;
type Condition={key:string;values:string[]};
type Base={key:string;label:string;default:string;note:string;when?:Condition};
export type Field=Base&({kind:'number';rules:NumberRules;unit:string}|{kind:'select';options:{value:string;label:string}[]}|{kind:'text'|'textarea';maxLength:number;optional:boolean});
export type Metric={label:string;value:number|string;unit:string};
export type Result={metrics:Metric[];note?:string;table?:{title:string;headers:string[];rows:string[][]};plot?:{title:string;xLabel:string;yLabel:string;series:{name:string;points:[number,number][];dots?:boolean}[]};triangle?:{a:number;b:number;c:number;angleA:number;angleB:number;angleC:number}};
export type Outcome={result:Result;error:null}|{result:null;error:string};
export const when=(key:string,...values:string[]):Condition=>({key,values});
export const num=(key:string,label:string,value:number,min=-1e12,max=1e12,options:{integer?:boolean;unit?:string;note?:string;when?:Condition}={}):Field=>({key,label,default:String(value),kind:'number',rules:{min,max,integer:options.integer},unit:options.unit??'',note:options.note??'',when:options.when});
export const select=(key:string,label:string,value:string,options:readonly (readonly [string,string])[],condition?:Condition,note=''):Field=>({key,label,default:value,kind:'select',options:options.map(([value,label])=>({value,label})),note,when:condition});
export const text=(key:string,label:string,value:string,note='',condition?:Condition,kind:'text'|'textarea'='textarea',maxLength=24000):Field=>({key,label,default:value,note,when:condition,kind,maxLength,optional:false});
export const m=(label:string,value:number|string,unit=''):Metric=>({label,value,unit});
export const visibleField=(field:Field,input:Inputs)=>!field.when||field.when.values.includes(input[field.when.key]);
export function fmt(n:number):string {
 if(n!==0&&(Math.abs(n)<0.00005||Math.abs(n)>=1e12))return n.toExponential(6);
 return new Intl.NumberFormat('en-US',{maximumFractionDigits:6}).format(n===0?0:n);
}
export const formatMetric=(metric:Metric)=>typeof metric.value==='string'?metric.value:fmt(metric.value)+(metric.unit?' '+metric.unit:'');
export function requireThat(condition:unknown,message:string):asserts condition {if(!condition)throw Error(message);}
export function numeric(draft:string,rules:NumberRules={}):number{
 requireThat(typeof draft==='string'&&draft.length<=80,'Enter a finite decimal number (at most 80 characters).');
 const p=readToolNumber(draft,rules);
 if(p.value===null)throw Error(numberIssueText(p.issue,rules)??'Invalid number.');
 // The mantissa is checked separately to catch nonzero text rounded to zero by Number().
 requireThat(p.value!==0||!/[1-9]/.test(draft.trim().split(/[eE]/)[0]),'Number is too small to represent.');
 requireThat(p.value===0||Math.abs(p.value)>=1e-100,'Nonzero magnitude must be at least 1e-100.');
 if(rules.integer)requireThat(Number.isSafeInteger(p.value),'Enter an exactly representable integer.');
 return p.value;
}
export function list(draft:string,maxCount=1000):number[]{
 const value=draft.trim(); requireThat(value.length>0&&value.length<=24000,'Enter a bounded list of numbers.');
 // Whitespace separates observations; a comma also separates observations but empty comma fields are errors.
 const groups=value.split(',');requireThat(groups.every(g=>g.trim()),'Empty comma-separated value; correct the list.');
 const tokens=groups.flatMap(g=>g.trim().split(/\s+/));requireThat(tokens.length<=maxCount,`Enter at most ${maxCount} numbers.`);
 return tokens.map((t,i)=>{try{return numeric(t,{min:-1e12,max:1e12});}catch{throw Error(`Invalid number at position ${i+1}. Use decimal numbers separated by commas or whitespace.`);}});
}
/** Neumaier compensated summation, including opposite-sign terms. */
export function sum(values:readonly number[]):number{let s=0,c=0;for(const v of values){const t=s+v;c+=Math.abs(s)>=Math.abs(v)?(s-t)+v:(v-t)+s;s=t;}return s+c;}
export function centered(values:readonly number[]){
 const origin=values[0],offset=sum(values.map(v=>v-origin))/values.length;
 return {mean:sum(values)/values.length,deviations:values.map(v=>(v-origin)-offset)};
}
export function define(fields:readonly Field[],evaluate:(n:Record<string,number>,i:Inputs)=>Result){
 const defaults:Inputs=Object.fromEntries(fields.map(f=>[f.key,f.default]));
 const calculate=(input:Inputs):Outcome=>{
  try{const n:Record<string,number>={};for(const f of fields){if(!visibleField(f,input))continue;const d=input[f.key];requireThat(typeof d==='string',`${f.label}: enter a value.`);if(f.kind==='number'){try{n[f.key]=numeric(d,f.rules);}catch(e){throw Error(`${f.label}: ${e instanceof Error?e.message:'Invalid number.'}`);}}else if(f.kind==='select')requireThat(f.options.some(o=>o.value===d),`${f.label}: choose a listed option.`);else requireThat(d.length<=f.maxLength&&(f.optional||d.trim()),`${f.label}: enter a value within the stated length limit.`);}
   const result=evaluate(n,input);requireThat(result.metrics.every(x=>typeof x.value==='string'||Number.isFinite(x.value)),'Result exceeds the supported numerical range.');
   requireThat(!result.plot||result.plot.series.every(s=>s.points.every(p=>p.every(Number.isFinite))),'Plot exceeds the supported numerical range.');
   return {result,error:null};
  }catch(e){return {result:null,error:e instanceof Error?e.message:'Enter valid inputs.'};}
 };
 return {defaults,calculate};
}
export const confidenceOptions=[['90','90%'],['95','95%'],['99','99%']] as const;
export function zCritical(level:string){const v:Record<string,number>={'90':1.6448536269514722,'95':1.959963984540054,'99':2.5758293035489004};requireThat(Object.hasOwn(v,level),'Unsupported confidence level.');return v[level];}
