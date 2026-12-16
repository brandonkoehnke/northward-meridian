"use client";
import { ToolAssumptions, ToolCopy, ToolDecimalField, ToolExample, ToolMethodology, ToolNotice, ToolPresets, ToolPrivacy, ToolResultJump, ToolSummary } from "@/app/components/tools/ToolUX";
import { describePresetChanges } from "@/lib/tool-ux";
import { decimalError } from "@/lib/tool-ux-financial";
import { useState } from "react";
import { trackEvent, trackToolAction } from "@/lib/analytics";
import { calculate, defaults, type Inputs } from "./model";

type Field={key:keyof Inputs;label:string;hint:string;kind?:string;options?:{value:string;label:string}[]};
const fields:Field[]=[{"key": "balance", "label": "Interest-bearing principal during interval ($)", "hint": "Assume constant balance; exclude previously charged interest if not interest-bearing."}, {"key": "apr", "label": "Annual percentage rate (%)", "hint": ""}, {"key": "basis", "label": "Issuer daily rate divisor", "hint": "Use the agreement; do not infer from calendar year.", "options": [{"value": "365", "label": "365 days"}, {"value": "360", "label": "360 days"}]}, {"key": "days", "label": "Days from statement close to payment posting", "hint": ""}, {"key": "extra", "label": "Posting sensitivity days", "hint": ""}];
const metrics=[["dailyRate", "Daily periodic rate", "prec", "%"], ["daily", "Modeled interest per day", "money", ""], ["estimate", "Estimated trailing interest", "money", ""], ["low", "Estimate at fewer posting days", "money", ""], ["high", "Estimate at more posting days", "money", ""]] as const;
const fmtNum=(x:number,digits:number)=>new Intl.NumberFormat("en-US",{maximumFractionDigits:digits}).format(Math.abs(x)<0.5*10**-digits?0:x);
const fmtMoney=(x:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(Math.abs(x)<0.005?0:x);
function format(value:number|string|null,kind:string,suffix:string){
  if(value===null)return "No positive crossover";
  if(typeof value==="string")return value;
  return (kind==="money"||kind==="moneyOrStr"?fmtMoney(value):fmtNum(value,kind==="prec"?4:2))+suffix;
}
const presets = [
  {id:'short-posting',label:'Payoff posts in 5 days',description:'Original balance and APR; five posting days.',draft:{...defaults,days:'5'}},
  {id:'long-posting',label:'Payoff posts in 25 days',description:'Original balance and APR; twenty-five posting days.',draft:{...defaults,days:'25'}},
];
const formula='Daily periodic rate = APR (%) / 100 / issuer day basis. Daily interest = constant interest-bearing principal × daily rate. Estimated interest = daily interest × posting days. Sensitivity uses max(0, days - extra) and days + extra.';
function fieldError(key:keyof Inputs,input:Inputs){
  if(key==='basis')return ['360','365'].includes(input.basis)?undefined:'Select the issuer divisor.';
  const bounds:Record<Exclude<keyof Inputs,'basis'>,[number,number,boolean?]>={balance:[0,1e7],apr:[0,100],days:[0,366,true],extra:[0,30,true]};
  return decimalError(input[key],...bounds[key]);
}

export default function GuideTool(){
  const [input,setInput]=useState<Inputs>(defaults),[active,setActive]=useState(false),[notice,setNotice]=useState(''),[revision,setRevision]=useState(0);

  const output=calculate(input),r=active?output.result:undefined;
  function activate(){if(!active)trackEvent("guide_tool_started",{tool:"nm-credit-card-interest-after-paying-off-balance"});setActive(true);}
  function change(key:keyof Inputs,value:string){setInput(old=>({...old,[key]:value}));setNotice('');setRevision(v=>v+1);activate();}
  function reset(){if(active)trackToolAction("tool_reset", "nm-credit-card-interest-after-paying-off-balance");setInput(defaults);setActive(false);setNotice('');setRevision(v=>v+1);}
  function load(id:string){const p=presets.find(p=>p.id===id);if(!p)return;setNotice(describePresetChanges(input,p.draft,fields));setInput({...p.draft});setRevision(v=>v+1);activate();}
  const summary=r?[`Simple noncompounding interest estimate; APR ${input.apr}%; ${input.days} days; divisor ${input.basis}; USD. Not an issuer payoff quote.`,...metrics.map(([key,label,kind,suffix])=>`${label}: ${format(r[key],kind,suffix)}`)].join('\n'):'';
  return <section id="nm-credit-card-interest-after-paying-off-balance" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10"><div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{"Trailing Interest Estimate"}</p>
    <h2 className="mt-3 text-2xl font-semibold">{"Estimate the interest between statement and payoff."}</h2>
    <p className="mt-3 leading-7 text-[var(--muted)]">Example values are editable. Replace them with confirmed information from your own situation.</p>

    <div className="mt-5 space-y-3"><ToolResultJump target="nm-credit-card-interest-after-paying-off-balance-results" preview={r?`Estimate: ${fmtMoney(r.estimate)}`:'Run the example or enter your values.'}/><ToolPresets presets={presets} onLoad={load} notice={notice}/></div>
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">{fields.map(f=>f.options?<label key={f.key} className="block text-sm font-semibold">{f.label}<select aria-label={f.label} aria-describedby={`credit-card-interest-after-paying-off-balance-${f.key}-hint`} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block min-h-11 w-full rounded-lg border border-[var(--border)] bg-white p-2">{f.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select><span id={`credit-card-interest-after-paying-off-balance-${f.key}-hint`} className="block text-xs font-normal text-[var(--muted)]">{f.hint}</span></label>:<ToolDecimalField key={f.key} label={f.label} value={input[f.key]} onChange={value=>change(f.key,value)} note={f.hint} error={active?fieldError(f.key,input):undefined}/>)}</div>
    <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Evaluate example or inputs</button><button type="button" data-nm-action="reset" onClick={reset} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button></div>
    <div id="nm-credit-card-interest-after-paying-off-balance-results" tabIndex={-1} className="scroll-mt-24 focus-visible:outline-2 focus-visible:outline-[var(--accent)] mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite" data-nm-result-scope data-nm-result={r ? "ready" : undefined}>{!active?<p>Enter your values or run the example.</p>:!r?<p role="alert" className="font-semibold">{"error" in output ? output.error : "Enter valid inputs to continue."}</p>:<><h3 className="text-xl font-semibold">Scenario results</h3><ToolNotice><p><strong>{fmtMoney(r.estimate)}</strong> in modeled trailing interest. This is a simple estimate of interest already accruing, not the amount your issuer will necessarily bill. Confirm the payoff with your issuer.</p></ToolNotice><div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{metrics.map(([key,label,kind,suffix])=><div key={key} data-metric={label} className={`min-w-0 rounded-xl border bg-white p-4 ${label==='Estimated trailing interest'?'border-[var(--accent)]':'border-[var(--border)]'}`}><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-lg font-semibold [overflow-wrap:anywhere]">{format(r[key],kind,suffix)}</p></div>)}</div></>}</div>
    <div className="mt-5 space-y-4">
      {r&&<><ToolSummary text={summary}/><ToolCopy key={revision} text={summary} anchor="nm-credit-card-interest-after-paying-off-balance"/></>}
      <ToolAssumptions><p>{"Simple noncompounding estimate for one constant interest-bearing balance. Excludes fees, new transactions, compounding, issuer methods and grace-period determination."}</p></ToolAssumptions>
      <ToolMethodology><p className="break-words">{formula}</p>{r&&<p>Current inputs: {fmtMoney(Number(input.balance))} × ({input.apr} ÷ 100 ÷ {input.basis}) × {input.days} ≈ {fmtMoney(r.estimate)}. Calculation uses unrounded daily interest; display rounds to cents.</p>}<ToolCopy kind="formula" text={formula}/></ToolMethodology>
      <ToolExample><p>A $2,000 constant balance at 24% APR, divided by 365 days, accrues about $1.3151 per day. Over 15 days, estimated interest is $19.73; at 13 and 17 days, the estimates are $17.10 and $22.36.</p></ToolExample>
      <ToolPrivacy><p>Inputs stay in page memory. Copy only if you want the displayed figures on your clipboard.</p></ToolPrivacy>
    </div>
  </div></section>;
}
