'use client';
import { useState } from 'react';
import { compareCommutes, type Commute, type CommuteAssumptions } from './commuteModel';
import { panel, eyebrow } from '@/lib/fileTools/ui';
import { ToolActions, ToolAssumptions, ToolCopy, ToolExample, ToolInputGroup, ToolMethodology, ToolNotice, ToolNumberField, ToolPresets, ToolPrivacy, ToolReset, ToolResult, ToolResultJump, ToolSummary } from '@/app/components/tools/ToolUX';
import { describePresetChanges, readToolNumber } from '@/lib/tool-ux';
import { trackToolAction } from '@/lib/analytics';

type Draft = Record<keyof Commute,string>;
type Assumptions = Record<keyof CommuteAssumptions,string>;
const original:Draft={miles:'10',minutes:'20',days:'240',mpg:'30',fees:'0'};
const newTrip:Draft={miles:'25',minutes:'40',days:'240',mpg:'30',fees:'0'};
const assumptions:Assumptions={fuel:'3.50',wear:'0.10',tax:'25'};
const specs:{key:keyof Commute;label:string;min:number;max:number;integer?:boolean}[]=[
  {key:'miles',label:'One-way miles',min:0,max:1000},{key:'minutes',label:'One-way door-to-door minutes',min:0,max:720},{key:'days',label:'Actual commute days per year',min:0,max:366,integer:true},{key:'mpg',label:'Fuel economy (US MPG)',min:1,max:500},{key:'fees',label:'Round-trip tolls + parking ($/day)',min:0,max:1000},
];
const shared:{key:keyof CommuteAssumptions;label:string;min:number;max:number}[]=[{key:'fuel',label:'Fuel price ($/US gallon)',min:0,max:50},{key:'wear',label:'Mileage-related nonfuel allowance ($/mile)',min:0,max:10},{key:'tax',label:'Estimated marginal tax on extra salary (%)',min:0,max:90}];
const presets = [
  {id:'longer-drive',label:'Longer drive: same schedule',description:'10 versus 25 one-way miles, both at 240 office days. Original fuel, wear and tax assumptions.',a:original,b:newTrip,common:assumptions},
  {id:'hybrid-longer-drive',label:'Longer drive: fewer office days',description:'Same distances and daily travel times, but the proposed route has 96 office days per year. Original cost assumptions.',a:original,b:{...newTrip,days:'96'},common:assumptions},
] as const;
const formula='Annual miles = 2 × one-way miles × commute days\nAnnual hours = 2 × one-way minutes × commute days / 60\nAnnual fuel = annual miles / US MPG × fuel price\nAnnual cost = annual fuel + annual miles × nonfuel allowance + daily round-trip fees × commute days\nCost difference = proposed annual cost - current annual cost\nGross salary equivalent = cost difference / (1 - marginal tax rate / 100)';
const usd=(value:number)=>value.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const fmt=(value:number)=>value.toLocaleString('en-US',{maximumFractionDigits:1});
const precise=(value:number)=>value.toLocaleString('en-US',{maximumSignificantDigits:8});
const anchor='commute-cost-calculator';
function readCommute(draft:Draft):Commute|null{const numbers=specs.map(s=>readToolNumber(draft[s.key],s).value);if(numbers.some(n=>n===null))return null;return Object.fromEntries(specs.map((s,i)=>[s.key,numbers[i]])) as Commute;}
function readAssumptions(draft:Assumptions):CommuteAssumptions|null{const numbers=shared.map(s=>readToolNumber(draft[s.key],s).value);if(numbers.some(n=>n===null))return null;return Object.fromEntries(shared.map((s,i)=>[s.key,numbers[i]])) as CommuteAssumptions;}
function delta(value:number,format:(v:number)=>string,unit:string){return Math.abs(value)<1e-8?`No change${unit?' in '+unit:''}`:`${format(Math.abs(value))}${unit?' '+unit:''} ${value>0?'more':'less'}`;}
function flatten(a:Draft,b:Draft,common:Assumptions):Record<string,string>{return Object.fromEntries([...specs.map(s=>[`a-${s.key}`,a[s.key]]),...specs.map(s=>[`b-${s.key}`,b[s.key]]),...shared.map(s=>[`common-${s.key}`,common[s.key]])]);}
const presetFields=[...specs.map(s=>({key:`a-${s.key}`,label:`Current: ${s.label}`})),...specs.map(s=>({key:`b-${s.key}`,label:`Proposed: ${s.label}`})),...shared.map(s=>({key:`common-${s.key}`,label:s.label}))];
export default function CommuteCostCalculator(){
 const [a,setA]=useState<Draft>({...original}),[b,setB]=useState<Draft>({...newTrip}),[inputs,setInputs]=useState<Assumptions>({...assumptions}),[note,setNote]=useState(''),[revision,setRevision]=useState(0);
 const current=readCommute(a),proposed=readCommute(b),common=readAssumptions(inputs);
 const result=current&&proposed&&common?compareCommutes(current,proposed,common):null;
 function reset(){const before=flatten(a,b,inputs),after=flatten(original,newTrip,assumptions);setA({...original});setB({...newTrip});setInputs({...assumptions});setNote('');setRevision(r=>r+1);if(presetFields.some(s=>before[s.key]!==after[s.key]))trackToolAction('tool_reset',anchor);}
 function load(id:string){const p=presets.find(p=>p.id===id);if(!p)return;setNote(describePresetChanges(flatten(a,b,inputs),flatten(p.a,p.b,p.common),presetFields));setA({...p.a});setB({...p.b});setInputs({...p.common});setRevision(r=>r+1);}
 const summary=result?`Annual commute comparison (proposed minus current; USD)\nEstimated fuel, tolls, parking and mileage allowance: ${delta(result.cost,usd,'')}\nImmediate spending: ${delta(result.cash,usd,'')}\nAnnual miles: ${delta(result.miles,fmt,'miles')}\nAnnual time: ${delta(result.hours,fmt,'hours')}\nGross salary equivalent at entered marginal tax assumption: ${delta(result.gross,usd,'')}\nEstimated marginal tax: ${common?.tax}%\nTime is not priced in the total. Fixed vehicle costs and benefits excluded.`:'';
 return <section id="commute-cost-calculator" className={panel}><p className={eyebrow}>Commute Cost Comparison Calculator</p><h2 className="text-2xl font-semibold">Compare two driving commutes.</h2><p className="leading-7 text-[var(--muted)]">Replace the example inputs with your own estimates. Enter actual annual office days after holidays, leave and remote days. Both trips use the same fuel price and nonfuel allowance; use this for comparable gasoline vehicles.</p>
 <ToolResultJump target={`${anchor}-results`} preview={result ? `Estimated annual cost change: ${usd(result.cost)}` : "Check the entered values."}/>
 <ToolPresets presets={presets} onLoad={load} notice={note}/>
 <div className="grid min-w-0 gap-4 sm:grid-cols-2">{([{title:'Current commute',draft:a,update:setA},{title:'Proposed commute',draft:b,update:setB}]).map(group=><ToolInputGroup key={group.title} title={group.title} columns={1}>{specs.map(s=><ToolNumberField key={s.key} label={s.label} value={group.draft[s.key]} rules={s} onChange={value=>{group.update(prev=>({...prev,[s.key]:value}));setNote('');setRevision(r=>r+1);}}/>)}</ToolInputGroup>)}</div>
 <ToolInputGroup title="Shared cost assumptions" columns={3} note="The nonfuel allowance is your estimate of added wear, maintenance, tires and mileage-related depreciation. Set it to zero for fuel and daily fees only; do not use a bundled rate and count fuel again.">{shared.map(s=><ToolNumberField key={s.key} label={s.label} value={inputs[s.key]} rules={s} onChange={value=>{setInputs(prev=>({...prev,[s.key]:value}));setNote('');setRevision(r=>r+1);}}/>)}</ToolInputGroup>
 <ToolResult id={`${anchor}-results`} ready={Boolean(result)}>{result?<>
 <ToolNotice live><h3 className="text-lg font-semibold">Annual difference: {delta(result.cost,usd,'')} in estimated commuting costs</h3><p className="mt-2">{delta(result.hours,fmt,'hours')} traveling per year. {delta(result.cash,usd,'')} in fuel and daily fees.</p><p className="mt-2">Gross salary equivalent: {delta(result.gross,usd,'')} per year at your entered marginal tax assumption. This is only the commuting-cost equivalent, not a complete job-offer comparison.</p></ToolNotice>
 <div className="overflow-x-auto"><table className="w-full text-left text-sm"><caption className="sr-only">Annual comparison in US dollars, miles and hours</caption><thead><tr className="border-b border-[var(--border)]"><th scope="col" className="p-2">Annual estimate</th><th scope="col" className="p-2">Current</th><th scope="col" className="p-2">Proposed</th></tr></thead><tbody>{([{label:'Miles',key:'miles',format:fmt},{label:'Hours',key:'hours',format:fmt},{label:'Fuel',key:'fuel',format:usd},{label:'Parking and tolls',key:'fees',format:usd},{label:'Mileage allowance',key:'wear',format:usd},{label:'Total annual cost',key:'total',format:usd}] as const).map(row=><tr className="border-b border-[var(--border)]" key={row.key}><th scope="row" className="p-2 font-medium">{row.label}</th><td className="p-2 tabular-nums">{row.format(result.current[row.key])}</td><td className="p-2 tabular-nums">{row.format(result.proposed[row.key])}</td></tr>)}</tbody></table></div>
 <ToolSummary text={summary}/></>:<ToolNotice tone="warning" live>Complete the valid numeric inputs to see a comparison.</ToolNotice>}</ToolResult>
 <ToolPrivacy><p>This calculator keeps inputs in page memory. The summary includes entered assumptions and calculated amounts; copy only if you want them on your clipboard.</p></ToolPrivacy>
 <ToolActions>{result&&<ToolCopy key={revision} text={summary} anchor={anchor}/>}<ToolReset onReset={reset}/></ToolActions>
 <ToolAssumptions><p>Defaults are editable illustrative US estimates, not live fuel or tax data. Both routes use the same fuel price, nonfuel allowance and marginal tax assumption.</p><p>Time is separate from money. Fixed ownership costs, reimbursements, tax credits, benefits, transit and EV charging are excluded. Your actual marginal tax and driving costs may differ.</p></ToolAssumptions>
 <ToolMethodology><p className="whitespace-pre-wrap break-words">{formula}</p>{result&&current&&proposed&&common&&<div className="space-y-1"><p className="font-semibold">Using your inputs (approximate display)</p><p>Current annual miles: 2 × {precise(current.miles)} × {current.days} = {precise(result.current.miles)}.</p><p>Proposed annual miles: 2 × {precise(proposed.miles)} × {proposed.days} = {precise(result.proposed.miles)}.</p><p>Annual cost difference: {precise(result.proposed.total)} − {precise(result.current.total)} ≈ {usd(result.cost)}.</p><p>Results use unrounded values internally; displayed dollar results round to whole dollars.</p></div>}<ToolCopy kind="formula" text={formula}/></ToolMethodology>
 <ToolExample><p>At 240 commuting days, 10 versus 25 one-way miles adds 7,200 miles. At 30 MPG and $3.50 per gallon, the additional fuel is $840; $0.10 per mile adds $720 of nonfuel cost. Total additional cost: $1,560.</p><p>At a 25% marginal tax assumption, the gross salary equivalent is $2,080. The difference in travel time is 160 hours, not included in the cost.</p></ToolExample></section>;
}
