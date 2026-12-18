'use client';
import { useMemo, useState } from 'react';
import { ToolActions, ToolAssumptions, ToolCopy, ToolExample, ToolInputGroup, ToolMethodology, ToolNotice, ToolNumberField, ToolPresets, ToolPrivacy, ToolReset, ToolResult, ToolResultJump, ToolSummary } from '@/app/components/tools/ToolUX';
import { FinanceDownload, FinanceMetric, useFinanceReady } from '@/app/components/tools/FinanceUX';
import { EnergyTable } from '@/app/components/tools/EnergyUX';
import PublicPresetLinks from '@/app/components/tools/PublicPresetLinks';
import { trackToolAction } from '@/lib/analytics';
import { MAX_INPUT_MONEY, MAX_PERIODS } from '@/lib/finance/common';
import { money, decimal } from '@/lib/finance/forms';
import { calculateRate, frequencyLabel, frequencies, percent, rateDefaults, ratePresets, rateSummary, rateCsv, type RateDraft } from './model';
const anchor='nm-apy-apr-effective-rate-converter';
const detailsClass='min-w-0 rounded-xl border border-[var(--border)] p-3 sm:p-4';
const summaryClass='cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-[var(--accent)]';
const selectClass='min-h-11 w-full rounded-lg border border-[var(--border)] bg-white p-2 focus-visible:outline-2 focus-visible:outline-[var(--accent)]';
const modes=[['nominal','Nominal to effective (APY)'],['effective','Effective to nominal'],['loan','Fixed monthly borrowing yield']] as const;
export default function GuideTool(){
 const [draft,setDraft]=useState<RateDraft>({...rateDefaults});
 const [interacted,setInteracted]=useState(false),[notice,setNotice]=useState('');
 const hydrated=useFinanceReady();
 const {result:r,errors,issue}=useMemo(()=>calculateRate(draft),[draft]);
 const summary=r?rateSummary(r):'';
 function change<K extends keyof RateDraft>(key:K,value:RateDraft[K]){setDraft(previous=>({...previous,[key]:value}));setInteracted(true);setNotice('');}
 function load(id:string){const p=ratePresets.find(item=>item.id===id);if(!p)return;const changed=JSON.stringify(draft)!==JSON.stringify(p.draft);setDraft({...p.draft});setInteracted(true);setNotice(`Loaded ${p.label}. ${changed?'Replaced rate and cash-flow assumptions.':'Inputs already match.'} All figures are synthetic.`);}
 function reset(){if(JSON.stringify(draft)!==JSON.stringify(rateDefaults))trackToolAction('tool_reset',anchor);setDraft({...rateDefaults});setInteracted(false);setNotice('');}
 function field(key:Exclude<keyof RateDraft,'mode'|'placement'|'frequency'>,label:string,min:number,max:number,note?:string,unit?:string,integer=false){return <ToolNumberField key={key} label={label} value={draft[key]} onChange={value=>change(key,value)} rules={{min,max,integer}} prefix={['deposit','proceeds','fee','payment'].includes(key)?'$':undefined} unit={unit} customError={errors[key]} note={note}/>;}
 return <section id="nm-apy-apr-effective-rate-converter" className="scroll-mt-24 mx-auto max-w-4xl px-4 py-12 sm:px-6">
  <div className="border-t border-[var(--border)] pt-10"><p className="text-sm font-semibold uppercase tracking-[0.15em] text-[var(--accent)]">Annual Rate Converter</p>
  <h2 className="mt-4 text-3xl font-semibold tracking-tight">Compare rates on the same annual basis</h2>
  <p className="mt-4 text-base leading-7 text-[var(--muted)]">Convert a nominal rate to effective annual yield, reverse the conversion or estimate the mathematical yield of a fixed monthly loan from its actual cash flows.</p>
  <fieldset disabled={!hydrated} className="mt-7 min-w-0 space-y-5 rounded-2xl border border-[var(--border)] bg-white p-3 sm:p-6"><legend className="sr-only">Rate conversion inputs and results</legend>
   <fieldset className="min-w-0 space-y-2"><legend className="text-sm font-semibold">Calculation mode</legend>{modes.map(([mode,label])=><label key={mode} className="flex min-h-11 items-center gap-3 text-sm"><input type="radio" name="rate-mode" checked={draft.mode===mode} onChange={()=>change('mode',mode)}/>{label}</label>)}</fieldset>
   {draft.mode==='loan'?<><ToolNotice>Borrowing mode calculates a cash-flow yield, not a legally disclosed APR. Use the actual fixed payment including any financed fee. No daily accrual or irregular payment dates.</ToolNotice>
    <ToolInputGroup title="Loan cash flows">
     {field('proceeds','Loan amount before fee',0.01,MAX_INPUT_MONEY,'Amount received or paid on your behalf before the entered fee.')}
     {field('fee','One-time fee',0,MAX_INPUT_MONEY,'Only the fee explicitly included in this example.')}
     <fieldset className="space-y-2 min-w-0"><legend className="text-sm font-semibold">Fee placement</legend>{([['cash','Paid upfront from cash'],['financed','Added to loan balance']] as const).map(([v,label])=><label key={v} className="flex min-h-11 items-center gap-3 text-sm"><input type="radio" name="rate-fee" checked={draft.placement===v} onChange={()=>change('placement',v)}/>{label}</label>)}</fieldset>
     {field('payment','Equal monthly payment',0.01,MAX_INPUT_MONEY,'Enter the complete payment including financing of any fee; all payments are equal.')}
     {field('months','Number of monthly payments',1,MAX_PERIODS,'First payment at the end of month 1. No balloon.','months',true)}
    </ToolInputGroup></>:<>
    <ToolInputGroup title="Rate and compounding frequency">
     {draft.mode==='nominal'?field('nominal','Nominal annual interest rate',0,100,'Annual rate before compounding (0–100%). Do not enter a fee-inclusive borrowing APR.','%'):field('effective','Effective annual yield (APY)',0,200,'Annual yield including compounding (0–200%). A derived nominal rate may exceed the forward input range.','%')}
     <label className="min-w-0 space-y-2 text-sm font-semibold"><span className="block">Compounding frequency</span><select aria-label="Compounding frequency" className={selectClass} value={draft.frequency} onChange={e=>change('frequency',e.target.value)}>{frequencies.map(f=><option key={f} value={f}>{frequencyLabel(f)} ({f} per year)</option>)}</select><span className="block text-xs font-normal text-[var(--muted)]">Equal periods; daily assumes 365 per year.</span></label>
    </ToolInputGroup>
    <ToolInputGroup title="One-year deposit illustration" advanced={{preview:`Starting deposit ${draft.deposit||'not entered'} USD; no additions or withdrawals.`}} invalid={Boolean(errors.deposit)}>{field('deposit','Starting deposit',0,MAX_INPUT_MONEY,'Illustration only; enter zero for a rates-only comparison.')}</ToolInputGroup>
   </>}
   <ToolResultJump target={`${anchor}-results`} preview={r?(r.kind==='loan'?`Modeled effective borrowing yield ${percent(r.effective)}.`:`Effective annual yield ${percent(r.effective)}.`):'Check the inputs.'}/>
   <p role="status" className="text-sm leading-6" data-nm-preset-notice>{notice}</p>
   <ToolResult id={`${anchor}-results`} ready={interacted&&Boolean(r)}><h3 className="text-lg font-semibold">{r?.kind==='loan'?'Modeled borrowing yield (not disclosed APR)':'Your annual rate comparison'}</h3>
    {!interacted&&<ToolNotice>Illustrative figures only. Edit an input or load a public example.</ToolNotice>}
    {!r?<div role="alert"><ToolNotice tone="warning">{issue??'Check the highlighted inputs. No stale result or export is shown.'}</ToolNotice></div>:<>
    {r.kind==='deposit'?<><div className="grid min-w-0 gap-3 sm:grid-cols-2"><FinanceMetric primary label="Effective annual yield" value={percent(r.effective)} note="Modeled annual growth with retained interest."/><FinanceMetric primary label="Nominal annual rate" value={percent(r.nominal)} note="Periodic rate multiplied by periods per year."/><FinanceMetric label="Interest per compounding period" value={percent(r.periodic)}/><FinanceMetric label="Balance after one year" value={money(r.ending)}/><FinanceMetric label="Interest after one year" value={money(r.interest)}/></div>
    <EnergyTable title="Compare compounding frequencies" headers={['Frequency','Effective annual yield','One-year balance']} rows={r.comparison.map(c=>[`${frequencyLabel(c.frequency)}${c.frequency===r.frequency?' (selected)':''}`,percent(c.effective),money(c.ending)])} note="Hold the derived or entered nominal annual rate and deposit fixed, then change compounding frequency. Actual products may use different day counts, terms or rate schedules."/>
    <ToolMethodology><p>Effective annual yield = (1 + nominal annual rate / periods per year)^periods per year − 1. Reverse: nominal annual rate = periods per year × ((1 + effective yield)^(1 / periods per year) − 1).</p><p>Current substitution: (1 + {decimal(r.nominal,10)} / {r.frequency})^{r.frequency} − 1 = {percent(r.effective)}. One-year balance = {money(r.deposit)} × (1 + {decimal(r.effective,10)}) = {money(r.ending)}.</p><p>Values retain full internal precision; percentages display up to six decimals and money to cents. This simplified compounding formula is not a bank disclosure calculation for all account types.</p></ToolMethodology></>:<><div className="grid min-w-0 gap-3 sm:grid-cols-2"><FinanceMetric primary label="Effective annualized borrowing yield" value={percent(r.effective)} note="Twelve equal monthly periods compounded; not an advertised or statutory APR."/><FinanceMetric primary label="Nominal annualized borrowing yield" value={percent(r.nominal)} note="Twelve times the modeled monthly yield; not a legal disclosure."/><FinanceMetric label="Monthly borrowing yield" value={percent(r.monthly)}/><FinanceMetric label="Net proceeds" value={money(r.net)}/><FinanceMetric label="Total scheduled payments" value={money(r.total)}/><FinanceMetric label="Cost above net proceeds" value={money(r.cost)}/></div>
    <EnergyTable title="Loan cash-flow breakdown" headers={['Measure','Amount']} rows={[["Amount before fee",money(r.proceeds)],["One-time fee",money(r.fee)],["Modeled loan balance",money(r.balance)],["Net initial receipt",money(r.net)],["Equal monthly payment",money(r.payment)],["Total payments",money(r.total)],["Total payments minus net receipt",money(r.cost)]]} note={r.draft.placement==='cash'?'Upfront cash fee reduces net receipt; the loan balance is unchanged.':'Financed fee increases modeled debt balance, not initial receipt. Enter payments that already include repayment of that fee.'}/>
    <ToolMethodology><p>Net proceeds = sum of equal payment / (1 + monthly yield)^k for k = 1 through the entered month count. The model solves the unique nonnegative yield within 0–100% monthly and checks the discounted payment sum against net proceeds.</p><p>{money(r.net)} = present value of {r.months} payments of {money(r.payment)} at {percent(r.monthly)} monthly. Nominal annualized yield = 12 × monthly yield; effective annualized yield = (1 + monthly yield)^12 − 1. Forward PV residual (unrounded dollars): {decimal(r.residual,10)}.</p><p>Negative yields, nonpositive receipts, payments below the modeled face balance and yields beyond the bound are not supported. No legal fee classifications or disclosure day-count calculations.</p></ToolMethodology></>}
    <ToolActions><ToolCopy text={summary} anchor={anchor}/><FinanceDownload content={rateCsv(r)} filename="nm-rate-conversion.csv" label="Download rate CSV" anchor={anchor}/><FinanceDownload content={summary} filename="nm-rate-summary.txt" label="Download summary" anchor={anchor} csv={false}/></ToolActions><ToolSummary text={summary}/>
    </>}
   </ToolResult>
   <ToolActions><ToolReset onReset={reset}/></ToolActions>
   <details className={detailsClass}><summary className={summaryClass}>Load or share a public example</summary><div className="mt-4 space-y-4"><ToolPresets presets={ratePresets} onLoad={load}/><PublicPresetLinks path="/guides/apy-apr-effective-rate-converter" examples={ratePresets} onLoad={load}/></div></details>
   <ToolExample>A synthetic 12% nominal rate compounded monthly yields 12.682503% annually. A $10,000 deposit becomes $11,268.25 after one year under these assumptions. A fee-free $1,200 receipt repaid as twelve $100 payments has zero borrowing yield; a $60 upfront cash fee reduces net receipt to $1,140 without changing those payments.</ToolExample>
   <ToolAssumptions>Constant equal-period rates, retained interest, one-year deposit, no taxes or fees in deposit mode. Borrowing uses one positive net receipt and equal end-of-month payments only; maximum 600 months and 100% monthly modeled yield. All rates are mathematical illustrations, not a legal APR or APY disclosure, quote or recommendation.</ToolAssumptions>
   <ToolPrivacy>Inputs remain in page memory. Nothing is uploaded or automatically stored. Public example links contain fixed identifiers only. Explicit copies, prints and downloads contain entered figures; consent-based analytics receives public tool metadata, not financial inputs.</ToolPrivacy>
  </fieldset></div>
 </section>;
}
