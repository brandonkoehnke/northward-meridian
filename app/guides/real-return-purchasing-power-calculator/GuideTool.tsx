'use client';
import { useMemo, useState } from 'react';
import { ToolActions, ToolAssumptions, ToolCopy, ToolExample, ToolInputGroup, ToolMethodology, ToolNotice, ToolNumberField, ToolPresets, ToolPrivacy, ToolReset, ToolResult, ToolResultJump, ToolSummary } from '@/app/components/tools/ToolUX';
import { BalanceChart, FinanceDownload, FinanceMetric, FinanceSchedule, useFinanceReady } from '@/app/components/tools/FinanceUX';
import { EnergyTable } from '@/app/components/tools/EnergyUX';
import PublicPresetLinks from '@/app/components/tools/PublicPresetLinks';
import { trackToolAction } from '@/lib/analytics';
import { MAX_INPUT_MONEY } from '@/lib/finance/common';
import { money, decimal } from '@/lib/finance/forms';
import { calculateReal, percent, realDefaults, realPresets, realSummary, realCsv, type RealDraft } from './model';
const anchor='nm-real-return-purchasing-power-calculator';
const detailsClass='min-w-0 rounded-xl border border-[var(--border)] p-3 sm:p-4';
const summaryClass='cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-[var(--accent)]';
const modes=[['return','Real return and balance growth'],['purchasing','Future purchasing power'],['required','Required nominal return']] as const;
export default function GuideTool(){
 const [draft,setDraft]=useState<RealDraft>({...realDefaults});
 const [interacted,setInteracted]=useState(false),[notice,setNotice]=useState('');
 const hydrated=useFinanceReady();
 const {result:r,errors,issue}=useMemo(()=>calculateReal(draft),[draft]);
 const summary=r?realSummary(r):'';
 function change<K extends keyof RealDraft>(key:K,value:RealDraft[K]){setDraft(previous=>({...previous,[key]:value}));setInteracted(true);setNotice('');}
 function load(id:string){const p=realPresets.find(item=>item.id===id);if(!p)return;const changed=JSON.stringify(draft)!==JSON.stringify(p.draft);setDraft({...p.draft});setInteracted(true);setNotice(`Loaded ${p.label}. ${changed?'Replaced amount, return and inflation assumptions.':'Inputs already match.'} All figures are synthetic.`);}
 function reset(){if(JSON.stringify(draft)!==JSON.stringify(realDefaults))trackToolAction('tool_reset',anchor);setDraft({...realDefaults});setInteracted(false);setNotice('');}
 function field(key:Exclude<keyof RealDraft,'mode'>,label:string,min:number,max:number,note?:string,unit?:string,integer=false){return <ToolNumberField key={key} label={label} value={draft[key]} onChange={value=>change(key,value)} rules={{min,max,integer}} prefix={key==='amount'?'$':undefined} unit={unit} customError={errors[key]} note={note}/>;}
 const purchasing=draft.mode==='purchasing', required=draft.mode==='required';
 return <section id="nm-real-return-purchasing-power-calculator" className="scroll-mt-24 mx-auto max-w-4xl px-4 py-12 sm:px-6"><div className="border-t border-[var(--border)] pt-10">
  <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[var(--accent)]">Inflation and Real Return Calculator</p><h2 className="mt-4 text-3xl font-semibold tracking-tight">See what future dollars can buy</h2><p className="mt-4 text-base leading-7 text-[var(--muted)]">Separate nominal growth from purchasing power, estimate the value of a fixed future amount or solve for the annual nominal return needed to reach a real-return target.</p>
  <fieldset disabled={!hydrated} className="mt-7 min-w-0 space-y-5 rounded-2xl border border-[var(--border)] bg-white p-3 sm:p-6"><legend className="sr-only">Real return and purchasing power inputs and results</legend>
   <fieldset className="min-w-0 space-y-2"><legend className="text-sm font-semibold">Calculation mode</legend>{modes.map(([mode,label])=><label key={mode} className="flex min-h-11 items-center gap-3 text-sm"><input type="radio" name="real-mode" checked={draft.mode===mode} onChange={()=>change('mode',mode)}/>{label}</label>)}</fieldset>
   <ToolInputGroup title="Amount, time and annual assumptions">
    {field('amount',purchasing?'Amount to compare':'Starting amount',0,MAX_INPUT_MONEY,purchasing?'The same dollar amount is evaluated as future cash and as current spending.':'Initial balance in US dollars; enter zero for a rates-only comparison. No later contributions.')}
    {field('years','Years',0,50,'Whole years; zero shows the unchanged starting amount.','years',true)}
    {!purchasing&&(required?field('targetReal','Target real annual return',-99,100,'Desired effective annual growth after inflation.','%'):field('nominal','Nominal annual return',-99,100,'Effective annual rate before inflation; use your own net-of-tax/fee rate if desired. No tax model.','%'))}
    {field('inflation','Assumed annual inflation',-99,100,'Constant annual price change; negative means deflation. Not historical CPI or a forecast.','%')}
   </ToolInputGroup>
   <ToolResultJump target={`${anchor}-results`} preview={r?(purchasing?`Purchasing power ${money(r.power)}.`:required?`Required nominal return ${percent(r.nominal)}.`:`Real annual return ${percent(r.real)}.`):'Check the inputs.'}/>
   <ToolInputGroup title="Inflation sensitivity" advanced={{preview:`Base inflation plus/minus ${draft.spread||'not entered'} percentage points.`}} invalid={Boolean(errors.spread)}>{field('spread','Inflation sensitivity spread',0,50,'Lower and higher inflation use the base minus/plus this spread, clipped at −99% and 100%. Nominal rate is held fixed.','pp')}</ToolInputGroup>
   <p role="status" className="text-sm leading-6" data-nm-preset-notice>{notice}</p>
   <ToolResult id={`${anchor}-results`} ready={interacted&&Boolean(r)}><h3 className="text-lg font-semibold">Your modeled purchasing power</h3>
    {!interacted&&<ToolNotice>Illustrative figures only. Edit an input or load a public example.</ToolNotice>}
    {!r?<div role="alert"><ToolNotice tone="warning">{issue??'Check the highlighted inputs. No stale result or export is shown.'}</ToolNotice></div>:<>
     {purchasing&&<ToolNotice>The nominal amount stays fixed (zero nominal growth). Both directions below use the same amount: what it buys in the future, and the future cash needed to match that amount of spending today.</ToolNotice>}
     {required&&<ToolNotice>The required nominal rate is derived at base inflation, not predicted. Sensitivity holds that solved rate fixed while inflation changes.</ToolNotice>}
     <div className="grid min-w-0 gap-3 sm:grid-cols-2">
      {!purchasing&&<FinanceMetric primary label={required?'Required nominal annual return':'Real annual return'} value={percent(required?r.nominal:r.real)} note={required?'Effective nominal rate needed for the entered real target.':'Exact annual rate after inflation, not simple subtraction.'}/>}
      <FinanceMetric primary label="Purchasing power" value={money(r.power)} note="Ending amount measured in start-period dollars."/>
      <FinanceMetric label={purchasing?'Fixed future amount':'Nominal ending balance'} value={money(r.ending)} note="Future-period dollars before deflation."/>
      <FinanceMetric label="Future amount needed" value={money(r.targetFuture)} note="Future dollars to match the entered amount of spending today."/>
      <FinanceMetric label={required?'Real annual return':'Nominal annual return'} value={percent(required?r.real:r.nominal)}/>
      <FinanceMetric label="Real change in value" value={money(r.power-r.amount)} note="Change in start-period purchasing power."/>
     </div>
     {!purchasing&&<BalanceChart title="Nominal balance and purchasing power" series={[{label:'Nominal balance',points:r.rows.map(row=>({month:row.month,value:row.nominal}))},{label:'Purchasing power',points:r.rows.map(row=>({month:row.month,value:row.real}))}]}/>}
     {purchasing&&<BalanceChart title="Fixed future cash and purchasing power" series={[{label:'Fixed nominal cash',points:r.rows.map(row=>({month:row.month,value:row.nominal}))},{label:'Purchasing power',points:r.rows.map(row=>({month:row.month,value:row.real}))}]}/>}
     <details className={detailsClass}><summary className={summaryClass}>Compare inflation scenarios</summary><div className="mt-4"><EnergyTable title="Hold nominal return fixed; vary inflation" headers={['Scenario','Inflation','Real annual return','Ending purchasing power']} rows={r.scenarios.map(s=>[s.label,percent(s.inflation),percent(s.real),s.power===null?'Outside model bounds':money(s.power)])} note="These are assumed scenarios, not probabilities. At the input limits the spread is clipped, so two scenarios may coincide."/></div></details>
     <details className={detailsClass}><summary className={summaryClass}>Monthly projection schedule</summary><div className="mt-4"><FinanceSchedule title="Nominal and start-period dollars" headers={['Month','Nominal amount','Purchasing power']} rows={r.rows.map(row=>[String(row.month),money(row.nominal),money(row.real)])}/></div></details>
     <ToolMethodology><p>Real return = (1 + nominal return) / (1 + inflation) − 1. Required nominal return = (1 + target real return) × (1 + inflation) − 1.</p><p>Current substitution: (1 + {decimal(r.nominal,10)}) / (1 + {decimal(r.inflation,10)}) − 1 = {percent(r.real)}. Nominal ending amount = {money(r.amount)} × (1 + {decimal(r.nominal,10)})^{r.years} = {money(r.ending)}. Deflate by (1 + {decimal(r.inflation,10)})^{r.years} to obtain {money(r.power)}.</p><p>The future equivalent of a current amount uses the same inflation factor in the opposite direction. Results use constant effective annual rates; monthly schedule uses fractional years. No historical CPI, live rates, tax or fee model.</p></ToolMethodology>
     <ToolActions><ToolCopy text={summary} anchor={anchor}/><FinanceDownload content={realCsv(r)} filename="nm-real-return.csv" label="Download projection CSV" anchor={anchor}/><FinanceDownload content={summary} filename="nm-real-return-summary.txt" label="Download summary" anchor={anchor} csv={false}/></ToolActions><ToolSummary text={summary}/>
    </>}
   </ToolResult>
   <ToolActions><ToolReset onReset={reset}/></ToolActions>
   <details className={detailsClass}><summary className={summaryClass}>Load or share a public example</summary><div className="mt-4 space-y-4"><ToolPresets presets={realPresets} onLoad={load}/><PublicPresetLinks path="/guides/real-return-purchasing-power-calculator" examples={realPresets} onLoad={load}/></div></details>
   <ToolExample>With 6% annual nominal return and 3% inflation, $10,000 grows to $10,600 nominally after one year. The exact real annual return is 2.912621%; purchasing power is $10,291.26 in start-period dollars. For 3% real growth at 2% inflation, the required nominal rate is 5.06%.</ToolExample>
   <ToolAssumptions>US dollars; user-entered constant effective annual rates; whole years up to 50; no contributions, fees, taxes or historical CPI data. Input rates are bounded from −99% through 100%; an inverse can imply a nominal rate outside that input range. Modeled monetary values are bounded to $1 trillion. A derived required rate is arithmetic, not a realistic return forecast.</ToolAssumptions>
   <ToolPrivacy>Numbers remain in page memory. No account or automatic storage. Public examples do not contain private figures. Explicit copies, prints and downloads do; consent-based analytics receives public tool metadata, not financial inputs.</ToolPrivacy>
  </fieldset>
 </div></section>;
}
