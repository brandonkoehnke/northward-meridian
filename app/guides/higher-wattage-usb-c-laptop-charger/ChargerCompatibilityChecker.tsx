"use client";
import { useState } from 'react';
import { evaluateCharger, type ChargerInput, type Evidence } from './chargerModel';
import { panel, eyebrow, field, secondary } from '@/lib/fileTools/ui';
const defaults: ChargerInput = {usbCharging:'unknown',pd:'unknown',profile:'unknown',approved:'unknown',laptopWatts:'',portWatts:'',cableWatts:''};
const checks: { key: 'usbCharging'|'pd'|'profile'|'approved'; label:string; help:string }[] = [
  {key:'usbCharging',label:'Does this laptop port accept USB-C charging?',help:'Check the laptop manual; some USB-C ports are data or video only.'},
  {key:'pd',label:'Does the charger support the required USB Power Delivery standard?',help:'Use documented output specifications, not just the connector shape.'},
  {key:'profile',label:'Does the charger provide a supported voltage/current profile for this laptop?',help:'Check the documented profile and cable current requirements; total watts alone are insufficient.'},
  {key:'approved',label:'Does the laptop manufacturer support this charger/cable configuration?',help:'Check proprietary charging, high-power modes, and any adapter restrictions.'},
];
const ratings: {key:'laptopWatts'|'portWatts'|'cableWatts';label:string;help:string}[]=[
  {key:'laptopWatts',label:'Recommended laptop adapter (W)',help:'Use the manufacturer recommendation for normal operation.'},
  {key:'portWatts',label:'Available charger-port rating (W)',help:'Use the actual port allocation when other devices are connected, not the total charger label.'},
  {key:'cableWatts',label:'Documented cable rating (W)',help:'Verify the appropriate voltage/current profile and cable rating. Do not guess.'},
];
export default function ChargerCompatibilityChecker(){
  const [input,setInput]=useState<ChargerInput>(defaults);
  const result=evaluateCharger(input);
  return <section id="charger-compatibility-checker" className={panel}><p className={eyebrow}>Charger Compatibility Checker</p><h2 className="text-2xl font-semibold">Check the laptop, charger port and cable.</h2><p className="leading-7 text-[var(--muted)]">For USB-C Power Delivery only. Enter verified specifications; this tool does not identify hardware or measure charging power.</p>
  <div className="grid gap-4 sm:grid-cols-2">{checks.map(c=><label className="block text-sm font-semibold" key={c.key}>{c.label}<select className={field} value={input[c.key]} onChange={e=>setInput(prev=>({...prev,[c.key]:e.target.value as Evidence}))}><option value="unknown">Not verified</option><option value="yes">Yes — confirmed</option><option value="no">No</option></select><span className="mt-1 block font-normal text-[var(--muted)]">{c.help}</span></label>)}</div>
  <div className="grid gap-4 sm:grid-cols-3">{ratings.map(c=><label className="block text-sm font-semibold" key={c.key}>{c.label}<input className={field} type="number" inputMode="decimal" min="1" max="500" step="any" value={input[c.key]} onChange={e=>setInput(prev=>({...prev,[c.key]:e.target.value}))} placeholder="Unknown"/><span className="mt-1 block font-normal text-[var(--muted)]">{c.help}</span></label>)}</div>
  <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-5" role="status"><p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">Screening result</p><h3 className="mt-2 text-lg font-semibold">{result.title}</h3>{result.ceiling!==null&&<p className="mt-3">Port/cable rating ceiling: <strong>{result.ceiling.toLocaleString()} W</strong> (not negotiated or measured power).</p>}<p className="mt-3 text-sm leading-6">{result.guidance}</p></div><button type="button" className={secondary} onClick={()=>setInput(defaults)}>Reset</button><p className="text-sm text-[var(--muted)]">Do not use damaged, unverified, modified or incompatible charging equipment. Follow the laptop manufacturer&apos;s instructions; this checker cannot certify a charger.</p></section>;
}
