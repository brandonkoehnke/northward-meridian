"use client";
import { useState } from 'react';
import { agentAdvice, type Place, type Confirmation, type Elapsed } from './agentDelivery';
import { panel, eyebrow, field, secondary } from '@/lib/fileTools/ui';
export default function AgentDeliveryChecker() {
  const [place,setPlace] = useState<Place>('unknown');
  const [confirmation,setConfirmation] = useState<Confirmation>('unknown');
  const [elapsed,setElapsed] = useState<Elapsed>('unknown');
  const [urgent,setUrgent] = useState(false);
  const [copied,setCopied] = useState('');
  const steps=agentAdvice(place,confirmation,elapsed,urgent);
  function reset(){setPlace('unknown');setConfirmation('unknown');setElapsed('unknown');setUrgent(false);setCopied('');}
  async function copy(){try{await navigator.clipboard.writeText(`USPS agent delivery — suggested next steps\n${steps.map((s,i)=>`${i+1}. ${s}`).join('\n')}\nGeneral guidance, not confirmation of delivery.`);setCopied('Next steps copied.');}catch{setCopied('Could not copy automatically. Select the steps and copy them manually.');}}
  return <section id="agent-delivery-checker" className={panel}>
    <p className={eyebrow}>Agent Delivery Checker</p><h2 className="text-2xl font-semibold">Work out who to contact first.</h2><p className="leading-7 text-[var(--muted)]">Use this when the latest USPS tracking status says Delivered to Agent or Delivered to Agent for Final Delivery. We cannot see your tracking record.</p>
    <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Where was it addressed?<select className={field} value={place} onChange={e=>{setPlace(e.target.value as Place);setCopied('');}}><option value="unknown">Not sure</option><option value="home">House or private mailbox</option><option value="managed">Apartment, dorm, office or managed mailroom</option><option value="forwarder">Forwarding or third-party receiving service</option></select></label>
    <label className="text-sm font-semibold">Has the expected receiving party confirmed receipt?<select className={field} value={confirmation} onChange={e=>{setConfirmation(e.target.value as Confirmation);setCopied('');}}><option value="unknown">Not checked / unknown</option><option value="yes">Yes</option><option value="no">No, they say it is missing</option></select></label>
    <label className="text-sm font-semibold">Time since delivered scan<select className={field} value={elapsed} onChange={e=>{setElapsed(e.target.value as Elapsed);setCopied('');}}><option value="unknown">Not sure</option><option value="recent">One postal business day or less</option><option value="past">More than one postal business day</option></select></label>
    <label className="flex items-start gap-3 self-end rounded-lg border border-[var(--border)] p-3 text-sm"><input type="checkbox" checked={urgent} onChange={e=>{setUrgent(e.target.checked);setCopied('');}} className="mt-1 size-5 accent-[var(--accent)]"/>This item is time-sensitive or essential.</label></div>
    <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-5" role="status"><h3 className="font-semibold">Suggested next steps</h3><ol className="mt-3 list-decimal space-y-3 pl-5 text-sm leading-6">{steps.map(s=><li key={s}>{s}</li>)}</ol></div>
    <p className="text-sm">Use the official <a className="font-semibold text-[var(--accent)] underline" href="https://faq.usps.com/articles/FAQ/Where-is-my-package">USPS tracking status guidance</a> for service-request eligibility. This tool does not collect addresses or tracking numbers, file claims, or promise delivery.</p>
    <div className="flex flex-wrap gap-3"><button className={secondary} type="button" onClick={()=>void copy()}>Copy next steps</button><button className={secondary} type="button" onClick={reset}>Reset</button></div>{copied&&<p className="text-sm" role="status">{copied}</p>}
  </section>;
}
