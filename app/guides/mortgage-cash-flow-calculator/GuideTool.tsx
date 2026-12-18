'use client';
import { useMemo, useState } from 'react';
import { ToolActions, ToolAssumptions, ToolCopy, ToolExample, ToolInputGroup, ToolMethodology, ToolNotice, ToolNumberField, ToolPresets, ToolPrivacy, ToolReset, ToolResult, ToolResultJump, ToolSummary } from '@/app/components/tools/ToolUX';
import { BalanceChart, FinanceDownload, FinanceMetric, FinanceSchedule, useFinanceReady } from '@/app/components/tools/FinanceUX';
import { EnergyTable } from '@/app/components/tools/EnergyUX';
import PublicPresetLinks from '@/app/components/tools/PublicPresetLinks';
import { trackToolAction } from '@/lib/analytics';
import { MAX_INPUT_MONEY } from '@/lib/finance/common';
import { money, decimal, monthCount } from '@/lib/finance/forms';
import { calculateMortgage, mortgageDefaults, mortgagePresets, mortgageSummary, mortgageCsv, type MortgageDraft } from './model';
const anchor='nm-mortgage-cash-flow-calculator';
const detailsClass='min-w-0 rounded-xl border border-[var(--border)] p-3 sm:p-4';
const summaryClass='cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-[var(--accent)]';
const advancedKeys=['pmiMonths','extra','reserve','horizon','upfront','taxGrowth','insuranceGrowth','hoaGrowth','reserveGrowth'];
export default function GuideTool(){
 const [draft,setDraft]=useState<MortgageDraft>({...mortgageDefaults});
 const [interacted,setInteracted]=useState(false),[notice,setNotice]=useState('');
 const hydrated=useFinanceReady();const {result:r,errors,issue}=useMemo(()=>calculateMortgage(draft),[draft]);
 const summary=r?mortgageSummary(r):'';
 const noLoan=draft.mode==='purchase'?draft.price!==''&&draft.down!==''&&Number(draft.price)>0&&Number(draft.price)===Number(draft.down):draft.balance!==''&&Number(draft.balance)===0;
 function change<K extends keyof MortgageDraft>(key:K,value:MortgageDraft[K]){setDraft(previous=>({...previous,[key]:value}));setInteracted(true);setNotice('');}
 function load(id:string){const p=mortgagePresets.find(item=>item.id===id);if(!p)return;const changed=JSON.stringify(draft)!==JSON.stringify(p.draft);setDraft({...p.draft});setInteracted(true);setNotice(`Loaded ${p.label}. ${changed?'Replaced loan and housing-cost assumptions.':'Inputs already match.'} All figures are synthetic.`);}
 function reset(){if(JSON.stringify(draft)!==JSON.stringify(mortgageDefaults))trackToolAction('tool_reset',anchor);setDraft({...mortgageDefaults});setInteracted(false);setNotice('');}
 function field(key:Exclude<keyof MortgageDraft,'mode'>,label:string,min=0,max=MAX_INPUT_MONEY,note?:string,unit?:string,integer=false){return <ToolNumberField key={key} label={label} value={draft[key]} onChange={value=>change(key,value)} rules={{min,max,integer}} prefix={unit?undefined:'$'} unit={unit} customError={errors[key]} note={note}/>;}
 return <section id="nm-mortgage-cash-flow-calculator" className="scroll-mt-24 mx-auto max-w-4xl px-4 py-12 sm:px-6"><div className="border-t border-[var(--border)] pt-10">
  <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[var(--accent)]">Mortgage Payment Calculator</p><h2 className="mt-4 text-3xl font-semibold tracking-tight">Plan the whole housing payment</h2><p className="mt-4 text-base leading-7 text-[var(--muted)]">Calculate fixed principal and interest, add ownership costs, and see how your cash needs change as the loan is repaid.</p>
  <fieldset disabled={!hydrated} className="mt-7 min-w-0 space-y-5 rounded-2xl border border-[var(--border)] bg-white p-3 sm:p-6"><legend className="sr-only">Mortgage cash-flow inputs and results</legend>
   <fieldset className="min-w-0 space-y-2"><legend className="text-sm font-semibold">Loan input mode</legend>{([['purchase','Purchase price and down payment'],['balance','Current or planned loan balance']] as const).map(([mode,label])=><label key={mode} className="flex min-h-11 items-center gap-3 text-sm"><input type="radio" name="mortgage-mode" checked={draft.mode===mode} onChange={()=>change('mode',mode)}/>{label}</label>)}</fieldset>
   <ToolInputGroup title="Mortgage terms">
    {draft.mode==='purchase'?<>{field('price','Home purchase price',0.01,MAX_INPUT_MONEY)}{field('down','Down payment',0,Math.max(0,Number(draft.price)||0),'Enter dollars, not percent. Equal to the price for a cash purchase.')}</>:field('balance','Loan balance',0,MAX_INPUT_MONEY,'Current principal or planned new loan; zero represents no loan.')}
    {!noLoan&&<>{field('annualRate','Annual note interest rate',0,100,'Fixed note rate, not fee-inclusive APR.','%')}{field('term','Remaining loan term (months)',1,600,'360 months = 30 years.','months',true)}</>}
   </ToolInputGroup>
   <ToolInputGroup title="Ownership costs">
    {field('annualTax','Annual property taxes',0,MAX_INPUT_MONEY,'Annual amount divided by 12.')}{field('annualInsurance','Annual homeowners insurance',0,MAX_INPUT_MONEY,'Annual amount divided by 12.')}
    {!noLoan&&field('pmi','Monthly mortgage insurance (PMI)',0,MAX_INPUT_MONEY,'Enter your actual or estimated premium; zero if none.')}{field('hoa','Monthly HOA dues')}
   </ToolInputGroup>
   <ToolResultJump target={`${anchor}-results`} preview={r?`Month 1 cash requirement ${money(r.first.required)}.`:'Check the inputs.'}/>
   <ToolInputGroup title="Extra payments and ownership assumptions" advanced={{preview:`${draft.horizon||'—'} months; ${draft.extra||'0'} extra principal per month, ${draft.reserve||'0'} monthly reserve.`}} invalid={advancedKeys.some(key=>Boolean(errors[key]))}>
    {!noLoan&&<>{field('extra','Monthly extra principal',0,MAX_INPUT_MONEY,'Optional; capped at remaining loan due.')}{Number(draft.pmi)>0&&field('pmiMonths','Last month of PMI',0,600,'Manual assumption. Zero means none; charged through this month or payoff, whichever comes first.','months',true)}</>}
    {field('horizon','Projection horizon (months)',1,600,'Independent of the loan term; ownership costs continue after payoff.','months',true)}{field('upfront','Other upfront cash',0,MAX_INPUT_MONEY,'Enter closing costs or other initial cash separately. Exclude any financed amount.')}{field('reserve','Monthly maintenance reserve',0,MAX_INPUT_MONEY,'Set-aside cash, not assumed maintenance spending.')}
    {field('taxGrowth','Annual property tax change',-99,100,'Step change every 12 months.','%')}{field('insuranceGrowth','Annual insurance change',-99,100,'Step change every 12 months.','%')}{field('hoaGrowth','Annual HOA change',-99,100,undefined,'%')}{field('reserveGrowth','Annual reserve change',-99,100,undefined,'%')}
   </ToolInputGroup>
   <p role="status" className="text-sm leading-6" data-nm-preset-notice>{notice}</p>
   <ToolResult id={`${anchor}-results`} ready={interacted&&Boolean(r)}><h3 className="text-lg font-semibold">Your modeled housing cash flow</h3>
    {!interacted&&<ToolNotice>Illustrative figures only. Edit an input or load a public example.</ToolNotice>}
    {!r?<div role="alert"><ToolNotice tone="warning">{issue??'Check the highlighted inputs. No stale result or export is shown.'}</ToolNotice></div>:<>
     <div className="grid min-w-0 gap-3 sm:grid-cols-2">
      <FinanceMetric primary label="Scheduled principal and interest" value={money(r.payment)} note="Regular fixed payment, excluding escrow and extras. Actual final payment is capped."/>
      <FinanceMetric primary label="Month 1 cash requirement" value={money(r.first.required)} note="All modeled recurring housing cash, including reserve and extra principal."/>
      <FinanceMetric label="Month 1 outflow before reserve" value={money(r.first.outflow)} note="Cash paid rather than set aside in the reserve."/>
      <FinanceMetric label="Initial cash" value={money(r.initialCash)} note={draft.mode==='purchase'?'Down payment plus entered other upfront cash.':'Other entered upfront cash only; unknown historic costs excluded.'}/>
      <FinanceMetric label="Remaining loan" value={money(r.balance)} note={`After ${r.horizon} months.`}/>
      <FinanceMetric label="Modeled payoff" value={r.payoffMonth===null?'Not reached':r.payoffMonth===0?'No loan':monthCount(r.payoffMonth)}/>
     </div>
     <EnergyTable title="First month and first-year cash breakdown" headers={['Cash component','Month 1',`First ${Math.min(12,r.horizon)} months`]} rows={([
      ['Regular P&I','regular'],['Extra principal','extra'],['Property taxes','tax'],['Homeowners insurance','insurance'],['PMI','pmi'],['HOA','hoa'],['Outflow before reserve','outflow'],['Maintenance reserve allocation','reserve'],['Total cash requirement','required']
     ] as const).map(([label,key])=>[label,money(r.first[key]),money(r.firstYear[key])])} note="Annual taxes and insurance are spread evenly over months for planning. HOA and reserve may be separate from the lender payment."/>
     <EnergyTable title="Cumulative results through your horizon" headers={['Measure','Modeled amount']} rows={[["Principal repaid",money(r.totals.principal)],["Interest paid",money(r.totals.interest)],["Ownership expenses and interest",money(r.totals.expense)],["Reserve allocations",money(r.totals.reserve)],["Recurring cash requirement",money(r.totals.required)],["Initial plus recurring cash",money(r.initialCash+r.totals.required)],["Remaining loan",money(r.balance)]]} note="Expense excludes principal, reserve allocation and upfront costs; cash requirement includes them only as explicitly labeled. No home value or maintenance-spending forecast."/>
     <BalanceChart title="Monthly housing cash requirement and debt payments" series={[{label:'Housing cash requirement',points:r.rows.map(row=>({month:row.month,value:row.required}))},{label:'Debt payments',points:r.rows.map(row=>({month:row.month,value:row.regular+row.extra}))}]}/>
     <details className={detailsClass}><summary className={summaryClass}>Annual ownership schedule</summary><div className="mt-4"><EnergyTable title="Annual housing cash and remaining debt" headers={['Year','Months','Debt cash','Taxes + insurance','PMI + HOA','Reserve','Cash requirement','Closing debt']} rows={r.annual.map(y=>[String(y.year),String(y.months),money(y.totals.regular+y.totals.extra),money(y.totals.tax+y.totals.insurance),money(y.totals.pmi+y.totals.hoa),money(y.totals.reserve),money(y.totals.required),money(y.balance)])} note="Final year may be partial. Annual changes apply beginning in month 13 and every 12 months thereafter."/></div></details>
     <details className={detailsClass}><summary className={summaryClass}>Monthly housing schedule</summary><div className="mt-4"><FinanceSchedule title="Monthly housing cash flow" headers={['Month','P&I','Extra','Interest','Principal','Tax','Insurance','PMI','HOA','Reserve','Cash requirement','Closing debt']} rows={r.rows.map(x=>[String(x.month),money(x.regular),money(x.extra),money(x.interest),money(x.principal),money(x.tax),money(x.insurance),money(x.pmi),money(x.hoa),money(x.reserve),money(x.required),money(x.balance)])}/></div></details>
     <ToolMethodology><p>For principal P, monthly note rate r and remaining term n, payment = P × r / [1 − (1+r)^(-n)]. At zero interest, payment = P/n. Current inputs: P = {money(r.principal)}, r = {decimal(r.rate,10)}, n = {r.term} months.</p><p>Each month interest accrues on opening debt. Actual regular and extra payments are capped at debt plus interest. Monthly tax and insurance start at annual inputs / 12, and HOA and reserve start at the monthly inputs. Each rises or falls by its entered annual percentage after each 12-month block. PMI stops after the entered month or payoff; this is an assumption, not a cancellation determination.</p><p>Cash requirement = actual debt cash + taxes + insurance + PMI + HOA + reserve. Expense = interest + tax + insurance + PMI + HOA. Initial cash is separate. Actual taxes, escrow and repairs can be irregular.</p></ToolMethodology>
     <ToolActions><ToolCopy text={summary} anchor={anchor}/><FinanceDownload content={summary} generate={()=>mortgageCsv(r)} filename="nm-mortgage-cash-flow.csv" label="Download mortgage CSV" anchor={anchor}/><FinanceDownload content={summary} filename="nm-mortgage-summary.txt" label="Download summary" anchor={anchor} csv={false}/></ToolActions><ToolSummary text={summary}/>
    </>}
   </ToolResult>
   <ToolActions><ToolReset onReset={reset}/></ToolActions>
   <details className={detailsClass}><summary className={summaryClass}>Load or share a public example</summary><div className="mt-4 space-y-4"><ToolPresets presets={mortgagePresets} onLoad={load}/><PublicPresetLinks path="/guides/mortgage-cash-flow-calculator" examples={mortgagePresets} onLoad={load}/></div></details>
   <ToolExample>For a $240,000 loan at 6% over 360 months, regular principal and interest are $1,438.92. Add $300 tax, $100 insurance, $75 PMI and $50 HOA each month: $1,963.92 before extra principal and reserves. The PMI amount is illustrative; this tool does not determine whether a borrower owes PMI.</ToolExample>
   <ToolAssumptions>Fixed-rate monthly amortization and month-end payments; US dollars; up to 600 months, $100 million per input and $1 trillion per modeled amount. No recasting, daily accrual, actual escrow balances, mortgage insurance eligibility, penalties, utilities, tax effects, home appreciation or irregular repair spending. Review actual lender terms and ownership costs.</ToolAssumptions>
   <ToolPrivacy>Financial inputs stay in page memory. No account or automatic storage of private values. Public links contain fixed example identifiers only. Copies, prints and downloads contain your entered figures; consent-based analytics receives public tool metadata, not those figures.</ToolPrivacy>
  </fieldset>
 </div></section>;
}
