'use client';
import {trackToolAction} from '@/lib/analytics';
import {useState} from 'react';
import {ToolActions,ToolAssumptions,ToolCopy,ToolExample,ToolInputGroup,ToolMethodology,ToolMetric,ToolNotice,ToolNumberField,ToolPresets,ToolPrivacy,ToolReset,ToolResult,ToolResultJump,ToolSummary} from '@/app/components/tools/ToolUX';
import {describePresetChanges} from '@/lib/tool-ux';
import {calculateIdle,idleDefaults,idleFields,idleFormula,idlePriceSensitivity,type IdleInputs} from './idleModel';
const anchor='idle-calculator';
const money=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
const gallons=(n:number)=>`${n.toFixed(Math.abs(n)<0.01?4:2)} gal`;
const presets=[{id:'short',label:'Short parked stops',description:'Five minutes, twice a day; no restart estimate.',draft:idleDefaults},{id:'long',label:'Longer parked stops',description:'Twelve minutes, twice a day; hypothetical restart fuel of 0.001 gallon.',draft:{...idleDefaults,minutes:'12',restart:'0.001'}}];
export default function IdleVsShutdownCalculator(){
 const [input,setInput]=useState<IdleInputs>({...idleDefaults}),[active,setActive]=useState(false),[notice,setNotice]=useState('');
 const r=calculateIdle(input),rows=idlePriceSensitivity(input);
 function load(id:string){const p=presets.find(p=>p.id===id);if(!p)return;setNotice(describePresetChanges(input,p.draft,idleFields));setInput({...p.draft});setActive(true);}
 const summary=r?`Annual idle fuel: ${gallons(r.annualGallons)}\nAnnual idle cost: ${money(r.annualCost)}\nFive-year idle cost: ${money(r.fiveYearCost)}\nFuel-only break-even: ${r.breakEvenSeconds===null?'Not available':r.breakEvenSeconds.toFixed(1)+' seconds'}\nFuel-only illustration; not a shutdown recommendation.`:'';
 return <section id="idle-calculator" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10"><div className="space-y-5 rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-7">
 <h2 className="text-2xl font-semibold">How much fuel are your stops actually using?</h2>
 <p className="leading-7 text-[var(--muted)]">Estimate the fuel and cost of stationary idling. Compare restart fuel only if you have a suitable estimate for your vehicle.</p>
 <ToolPresets presets={presets} onLoad={load} notice={notice}/>
 <ToolResultJump target={`${anchor}-results`} preview={r?<>Annual idle cost: <strong>{money(r.annualCost)}</strong></>:'Check the inputs'}/>
 <ToolInputGroup title="Parked idle assumptions">{idleFields.map(f=><ToolNumberField key={f.key} label={f.label} value={input[f.key]} unit={f.unit} rules={f.rules} optional={f.key==='restart'} note={f.key==='restart'?'Leave blank unless you have an appropriate estimate. This is fuel only.':undefined} customError={(f.key==='minutes'||f.key==='stops')&&Number(input.minutes)*Number(input.stops)>1440?'Combined daily idle duration must not exceed 24 hours.':undefined} onChange={value=>{setInput(old=>({...old,[f.key]:value}));setActive(true);setNotice('');}}/>)}</ToolInputGroup>
 <ToolResult id={`${anchor}-results`} ready={active&&r!==null}>
 {!active&&<ToolNotice>Illustrative example. Edit a field or load an example to activate your estimate.</ToolNotice>}
 {!r?<p role="alert" className="text-amber-900">Enter valid nonnegative values within the displayed limits; daily idle time cannot exceed 24 hours.</p>:<>
 <ToolNotice live>Estimated annual idle fuel cost: {money(r.annualCost)}. This is gross idle fuel, not necessarily achievable savings.</ToolNotice>
 <div className="grid gap-3 sm:grid-cols-2"><ToolMetric primary label="Annual fuel" value={gallons(r.annualGallons)} description={`${money(r.annualCost)} per year`}/><ToolMetric label="Annual idle time" value={`${Math.round(r.annualIdleMinutes/60)} hr`}/><ToolMetric label="Fuel per stop" value={gallons(r.gallonsPerStop)} description={money(r.costPerStop)}/><ToolMetric label="Five-year fuel" value={gallons(r.fiveYearGallons)} description={`${money(r.fiveYearCost)} over five years`}/><ToolMetric label="Fuel-only break-even duration" value={r.breakEvenSeconds===null?'Not available':`${r.breakEvenSeconds.toFixed(1)} sec`} description="Requires an entered restart estimate and a positive idle rate with a finite result."/><ToolMetric label="Modeled annual net fuel difference" value={r.netFuel===null?'Not available':gallons(r.netFuel)} description="Idle fuel minus assumed restart fuel; positive means less modeled fuel with shutdown."/></div>
 <div className="rounded-xl border border-[var(--border)] p-4"><h3 className="font-semibold">Fuel-price sensitivity</h3><p className="text-sm">Only fuel price changes; annual idle fuel is fixed.</p><table className="w-full text-left text-sm"><thead><tr><th scope="col" className="p-2">Price per gallon</th><th scope="col" className="p-2">Annual idle cost</th></tr></thead><tbody>{rows.map(row=><tr key={row.price} className="border-t border-[var(--border)]"><th scope="row" className="p-2 font-normal">{money(row.price)}</th><td className="p-2">{money(row.cost)}</td></tr>)}</tbody></table></div>
 <ToolSummary text={summary}/></>}
 </ToolResult><ToolActions>{r&&<ToolCopy text={summary} anchor={anchor}/>}<ToolReset onReset={()=>{if(active||Object.keys(idleDefaults).some(k=>input[k as keyof IdleInputs]!==idleDefaults[k as keyof IdleInputs]))trackToolAction('tool_reset',anchor);setInput({...idleDefaults});setActive(false);setNotice('');}}/></ToolActions>
 <ToolAssumptions><p>Not a universal shutoff threshold. Only consider stopping an engine when safely parked and permitted by the manufacturer. Traffic, temperature, battery/starter condition, HVAC and start-stop design matter. Restart fuel varies; no wear, emissions, comfort or safety costs are included. The five-year estimate repeats the same schedule and price.</p></ToolAssumptions>
 <ToolMethodology><p className="whitespace-pre-wrap break-words">{idleFormula}</p>{r&&<p>{r.rate} × {r.minutes} ÷ 60 × {r.stops} × {r.days} = {gallons(r.annualGallons)} per year; × {money(r.price)} = {money(r.annualCost)}.</p>}<ToolCopy kind="formula" text={idleFormula}/></ToolMethodology>
 <ToolExample>At 0.30 gal/hr, five minutes twice a day for 250 days uses 12.50 gallons, costing $43.75 at $3.50/gal. A hypothetical 0.001 gallon restart at that rate equals 12 seconds of idling on fuel alone.</ToolExample>
 <ToolPrivacy><p>Inputs remain in page memory; copying puts your summary on the clipboard. Analytics does not receive entered values.</p></ToolPrivacy>
 </div></section>;
}
