"use client";
import { ToolAssumptions, ToolCopy, ToolDecimalField, ToolExample, ToolMethodology, ToolNotice, ToolPresets, ToolPrivacy, ToolResultJump, ToolSummary } from "@/app/components/tools/ToolUX";
import { describePresetChanges } from "@/lib/tool-ux";
import { decimalError, mortgageHoldingSensitivity } from "@/lib/tool-ux-financial";
import { useState } from "react";
import { trackEvent, trackToolAction } from "@/lib/analytics";
import { calculate, defaults, type Inputs } from "./model";

type Field={key:keyof Inputs;label:string;hint:string;kind?:string;options?:{value:string;label:string}[]};
const fields:Field[]=[{"key": "principal", "label": "Loan amount ($)", "hint": ""}, {"key": "years", "label": "Same loan term (years)", "hint": ""}, {"key": "rateA", "label": "Quote A note rate (%)", "hint": ""}, {"key": "rateB", "label": "Quote B note rate (%)", "hint": ""}, {"key": "costA", "label": "Quote A net upfront cost ($)", "hint": "Points and relevant nonrefundable fees minus credits. May be negative."}, {"key": "costB", "label": "Quote B net upfront cost ($)", "hint": "Cash only; do not finance points here."}, {"key": "months", "label": "Common holding period (months)", "hint": ""}];
const metrics=[["paymentA", "Quote A monthly principal and interest", "money", ""], ["paymentB", "Quote B monthly principal and interest", "money", ""], ["monthly", "Monthly payment reduction B vs A", "money", ""], ["costDiff", "Extra upfront cost B vs A", "money", ""], ["rough", "Simple payment-only break-even", "maybe", " months"], ["interestA", "Interest through exit: A", "money", ""], ["interestB", "Interest through exit: B", "money", ""], ["balanceA", "Remaining principal: A", "money", ""], ["balanceB", "Remaining principal: B", "money", ""], ["net", "Cost savings B through common exit", "money", ""]] as const;
const fmtNum=(x:number,digits:number)=>new Intl.NumberFormat("en-US",{maximumFractionDigits:digits}).format(Math.abs(x)<0.5*10**-digits?0:x);
const fmtMoney=(x:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(Math.abs(x)<0.005?0:x);
function format(value:number|string|null,kind:string,suffix:string){
  if(value===null)return "No positive crossover";
  if(typeof value==="string")return value;
  return (kind==="money"||kind==="moneyOrStr"?fmtMoney(value):fmtNum(value,kind==="prec"?4:2))+suffix;
}
const presets = [
  {id:'short-exit',label:'Exit after 12 months',description:'Same example quotes; compare a one-year holding period.',draft:{...defaults,months:'12'}},
  {id:'long-exit',label:'Exit after 120 months',description:'Same example quotes; compare a ten-year holding period.',draft:{...defaults,months:'120'}},
];
const formula='Monthly rate r = note rate (%) / 1200; term n = years × 12. Payment = principal × r / (1 - (1+r)^(-n)), or principal / n at zero rate. Each month: interest = remaining principal × r; new balance = old balance + interest - payment. Net savings B = upfront cost A + cumulative interest A - upfront cost B - cumulative interest B. Simple payment-only break-even = extra upfront cost / monthly payment reduction (when applicable).';
function fieldError(key:keyof Inputs,input:Inputs){
  const bounds:Record<keyof Inputs,[number,number,boolean?]>={principal:[1,1e8],years:[1,50,true],rateA:[0,30],rateB:[0,30],costA:[-1e7,1e7],costB:[-1e7,1e7],months:[0,Number.isFinite(Number(input.years))&&Number(input.years)>=1&&Number(input.years)<=50?Number(input.years)*12:600,true]};
  return decimalError(input[key],...bounds[key]);
}

export default function GuideTool(){
  const [input,setInput]=useState<Inputs>(defaults),[active,setActive]=useState(false),[notice,setNotice]=useState(''),[revision,setRevision]=useState(0);

  const output=calculate(input),r=active?output.result:undefined;
  function activate(){if(!active)trackEvent("guide_tool_started",{tool:"nm-mortgage-discount-points-break-even"});setActive(true);}
  function change(key:keyof Inputs,value:string){setInput(old=>({...old,[key]:value}));setNotice('');setRevision(v=>v+1);activate();}
  function reset(){if(active)trackToolAction("tool_reset", "nm-mortgage-discount-points-break-even");setInput(defaults);setActive(false);setNotice('');setRevision(v=>v+1);}
  function load(id:string){const p=presets.find(p=>p.id===id);if(!p)return;setNotice(describePresetChanges(input,p.draft,fields));setInput({...p.draft});setRevision(v=>v+1);activate();}
  const summary=r?[`Fixed-rate quote comparison; common exit: ${input.months} months; USD. Positive savings favor B. No discounting or taxes.`,...metrics.map(([key,label,kind,suffix])=>`${label}: ${format(r[key],kind,suffix)}`)].join('\n'):'';
  return <section id="nm-mortgage-discount-points-break-even" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10"><div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{"Mortgage Points Quote Comparison"}</p>
    <h2 className="mt-3 text-2xl font-semibold">{"Compare total cost at the same payoff date."}</h2>
    <p className="mt-3 leading-7 text-[var(--muted)]">Example values are editable. Replace them with confirmed information from your own situation.</p>

    <div className="mt-5 space-y-3"><ToolResultJump target="nm-mortgage-discount-points-break-even-results" preview={r?`Signed savings for B: ${fmtMoney(r.net)}`:'Run the example or enter your values.'}/><ToolPresets presets={presets} onLoad={load} notice={notice}/></div>
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">{fields.map(f=>f.options?<label key={f.key} className="block text-sm font-semibold">{f.label}<select aria-label={f.label} aria-describedby={`mortgage-discount-points-break-even-${f.key}-hint`} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block min-h-11 w-full rounded-lg border border-[var(--border)] bg-white p-2">{f.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select><span id={`mortgage-discount-points-break-even-${f.key}-hint`} className="block text-xs font-normal text-[var(--muted)]">{f.hint}</span></label>:<ToolDecimalField key={f.key} label={f.label} value={input[f.key]} onChange={value=>change(f.key,value)} note={f.hint} error={active?fieldError(f.key,input):undefined}/>)}</div>
    <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Evaluate example or inputs</button><button type="button" data-nm-action="reset" onClick={reset} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button></div>
    <div id="nm-mortgage-discount-points-break-even-results" tabIndex={-1} className="scroll-mt-24 focus-visible:outline-2 focus-visible:outline-[var(--accent)] mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite" data-nm-result-scope data-nm-result={r ? "ready" : undefined}>{!active?<p>Enter your values or run the example.</p>:!r?<p role="alert" className="font-semibold">{"error" in output ? output.error : "Enter valid inputs to continue."}</p>:<><h3 className="text-xl font-semibold">Scenario results</h3><ToolNotice tone={r.net<0?'warning':'neutral'}><p>At the entered common exit date, {r.net>0?'quote B has lower modeled cost':r.net<0?'quote A has lower modeled cost':'the modeled costs are equal'}. Signed savings for B: <strong>{fmtMoney(r.net)}</strong>. The result is not a lender quote.</p></ToolNotice>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{metrics.map(([key,label,kind,suffix])=><div key={key} data-metric={label} className={`min-w-0 rounded-xl border bg-white p-4 ${label==='Cost savings B through common exit'?'border-[var(--accent)]':'border-[var(--border)]'}`}><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-lg font-semibold [overflow-wrap:anywhere]">{format(r[key],kind,suffix)}</p></div>)}</div><section className="mt-5 space-y-2"><h4 className="font-semibold">Holding-period sensitivity</h4><p className="text-sm text-[var(--muted)]">All other inputs are held constant. Positive values favor B; negative values favor A.</p><div className="overflow-x-auto"><table className="w-full text-left text-sm"><caption className="sr-only">Savings at alternative common exit months</caption><thead><tr><th scope="col" className="p-2">Exit month</th><th scope="col" className="p-2">Signed savings B</th></tr></thead><tbody>{mortgageHoldingSensitivity(input).map(row=><tr key={row.month} className="border-t border-[var(--border)]"><th scope="row" className="p-2 font-normal">{row.month}{row.month===Number(input.months)?' (selected)':''}</th><td className="p-2 tabular-nums break-words">{fmtMoney(row.net)}</td></tr>)}</tbody></table></div></section></>}</div>
    <div className="mt-5 space-y-4">
      {r&&<><ToolSummary text={summary}/><ToolCopy key={revision} text={summary} anchor="nm-mortgage-discount-points-break-even"/></>}
      <ToolAssumptions><p>{"Same loan principal and term, cash-paid costs, fixed rates, on-time monthly payments, no taxes, prepayments or discounting. Signed savings favor B when positive."}</p></ToolAssumptions>
      <ToolMethodology><p className="break-words">{formula}</p>{r&&<p>Current inputs: {fmtMoney(r.interestA)} + {fmtMoney(Number(input.costA))} − {fmtMoney(r.interestB)} − {fmtMoney(Number(input.costB))} ≈ {fmtMoney(r.net)}. Calculations use unrounded values; displayed dollars round to cents.</p>}<ToolCopy kind="formula" text={formula}/></ToolMethodology>
      <ToolExample><p>At zero interest on both $200,000 loans, an additional $4,000 cash upfront cost for B yields −$4,000 net savings at every common exit date. Monthly payments are identical; no positive payment-only crossover exists.</p></ToolExample>
      <ToolPrivacy><p>Inputs stay in page memory. Copy only if you want the displayed figures on your clipboard.</p></ToolPrivacy>
    </div>
  </div></section>;
}
