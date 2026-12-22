'use client';
import {ToolMetric,ToolMethodology,ToolExample,ToolAssumptions,ToolActions,ToolCopy,ToolSummary,ToolPrivacy} from './ToolUX';
import type {ReactNode} from 'react';
export const techNum=(n:number,digits=2)=>new Intl.NumberFormat('en-US',{maximumFractionDigits:digits}).format(n);
const compactScreen: Record<string,string> = {
 'No feasible effective resistance interval':'No window',
 'At least one entered tolerance limit exceeds the modeled window':'Exceeds limit',
 'Entered tolerance interval within modeled limits':'Within limits',
 'Outside at least one entered receiver mismatch limit':'Outside limits',
 'Within entered receiver mismatch limits':'Within limits',
 'Entered current or power limit exceeded':'Limit exceeded',
 'Current may fall to zero at low supply':'May reach zero',
 'Within entered steady-state bounds only':'Within limits',
};
export function TechTable({title,headers,rows,locale="en"}: {title:string;headers:readonly string[];rows:readonly (readonly string[])[];locale?:"en"|"es"}) {
 return <section className="min-w-0 space-y-2 rounded-xl border border-[var(--border)] p-3"><h3 className="font-semibold">{title}</h3><p className="text-xs text-[var(--muted)] sm:hidden">{locale==="es"?"Desliza horizontalmente si necesitas ver más columnas.":"Scroll horizontally if needed. Short screen labels refer only to the entered model limits."}</p><div tabIndex={0} role="region" aria-label={title} className="relative w-full min-w-0 max-w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-[var(--accent)]"><table className="w-full text-left text-sm tabular-nums"><caption className="sr-only">{title}</caption><thead><tr>{headers.map(h=><th key={h} scope="col" className="p-2">{h}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={i} className="border-t border-[var(--border)]">{row.map((v,j)=>j===0?<th key={j} scope="row" className="p-2 font-normal">{v}</th>:<td key={j} className="relative p-2 whitespace-nowrap">{locale==="en"&&compactScreen[v]?<><span aria-hidden="true" className="sm:hidden">{compactScreen[v]}</span><span className="sr-only sm:not-sr-only sm:whitespace-normal">{v}</span></>:v}</td>)}</tr>)}</tbody></table></div></section>;
}
export function RangeScreen({title,unit,allowed,actual}: {title:string;unit:string;allowed:[number,number];actual:[number,number]}) {
 const lo=Math.min(...allowed,...actual),hi=Math.max(...allowed,...actual),span=hi-lo||1;
 return <section className="min-w-0 space-y-3 rounded-xl border border-[var(--border)] p-4"><h3 className="font-semibold">{title}</h3>{([{label:'Entered limit window',range:allowed},{label:'Modeled interval',range:actual}]).map(({label,range})=><div key={label} className="space-y-1"><p className="flex flex-wrap justify-between gap-1 text-sm"><span>{label}</span><strong>{techNum(range[0],4)} to {techNum(range[1],4)} {unit}</strong></p>{range[0]<=range[1]?<div aria-hidden="true" className="relative h-3 rounded bg-slate-100"><div className="absolute h-3 rounded bg-[var(--accent)]" style={{left:`${100*(range[0]-lo)/span}%`,width:`${100*(range[1]-range[0])/span}%`,minWidth:2}}/></div>:<p className="text-sm font-semibold text-amber-900">No feasible interval</p>}</div>)}<p className="text-xs text-[var(--muted)]">Common linear scale: {techNum(lo,4)} to {techNum(hi,4)} {unit}. Numeric endpoints govern the screen.</p></section>;
}
export function TechUtilization({items}: {items:readonly {label:string;percent:number}[]}) {
 return <section className="space-y-3 rounded-xl border border-[var(--border)] p-4"><h3 className="font-semibold">Independent rating utilization</h3>{items.map(item=><div key={item.label}><p className="flex flex-wrap justify-between gap-1 text-sm"><span>{item.label}</span><strong>{techNum(item.percent)}%</strong></p><div aria-hidden="true" className="mt-1 h-3 rounded bg-slate-100"><div className={`h-3 rounded ${item.percent>100?'bg-amber-700':'bg-[var(--accent)]'}`} style={{width:`${Math.min(100,item.percent)}%`}}/></div></div>)}<p className="text-xs text-[var(--muted)]">Bars stop at 100%; numerical labels retain overload values.</p></section>;
}
export function TechExplanation({formula,substitution,example,limits,summary,anchor,children}: {formula:string;substitution?:string;example:string;limits:string;summary:string;anchor:string;children?:ReactNode}) {
 return <div className="space-y-3"><ToolMethodology><p className="break-words font-mono">{formula}</p>{substitution&&<p className="break-words">{substitution}</p>}{children}</ToolMethodology><ToolExample>{example}</ToolExample><ToolAssumptions>{limits}</ToolAssumptions><ToolActions><ToolCopy text={summary} anchor={anchor}/><ToolCopy text={formula+(substitution?'\n'+substitution:'')} kind="formula"/></ToolActions><ToolSummary text={summary}/><ToolPrivacy>Calculations run locally. Copying is explicit; do not share sensitive values.</ToolPrivacy></div>;
}
export function TechMetric({label,value}: {label:string;value:string}){return <div data-metric={label} className="min-w-0"><ToolMetric label={label} value={value}/></div>;}
