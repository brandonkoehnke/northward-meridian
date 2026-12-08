"use client";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { accessOptions, buildingOptions, timeOptions, lockerDecision, lockerDefaults, type LockerInputs } from "./lockerModel";
const fields: { key: keyof LockerInputs; label: string; options: readonly (readonly [string,string])[] }[] = [
  { key: "access", label: "¿Qué falta o no funciona?", options: accessOptions },
  { key: "building", label: "¿Hay administración o sala de correo en el edificio?", options: buildingOptions },
  { key: "elapsed", label: "¿Ha pasado más de un día hábil postal desde Delivered?", options: timeOptions },
];
export default function ListaCasillero() {
  const [input, setInput] = useState<LockerInputs>(lockerDefaults);
  const [active, setActive] = useState(false);
  const [message, setMessage] = useState("");
  const r = lockerDecision(input);
  function activate() { if (!active) trackEvent("guide_tool_started", { tool: "lista-casillero-usps" }); setActive(true); }
  async function copy() { try { await navigator.clipboard.writeText(r.summary); setMessage("Mensaje copiado."); } catch { setMessage("No se pudo copiar. Seleccione el texto y cópielo manualmente."); } }
  return <section id="lista-casillero-usps" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Lista de pasos para USPS</p>
      <h2 className="mt-3 text-2xl font-semibold">¿Cómo recuperar el acceso a su paquete?</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Identifique el problema y prepare un mensaje breve en inglés para la oficina postal o la administración. Esta herramienta no rastrea paquetes ni envía solicitudes.</p>
      <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">{fields.map(f => <label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}<select aria-label={f.label} value={input[f.key]} onChange={e => { const value = e.currentTarget.value; activate(); setMessage(""); setInput(old => ({ ...old, [f.key]: value })); }} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal">{f.options.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>)}</div>
      <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Ver pasos</button><button type="button" onClick={() => { setInput(lockerDefaults); setActive(false); setMessage(""); }} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Restablecer</button></div>
      <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite">
        {!active ? <p>Seleccione su situación o consulte los pasos iniciales.</p> : <><h3 className="text-xl font-semibold">{r.heading}</h3><ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6">{r.steps.map(step => <li key={step}>{step}</li>)}</ol><p className="mt-4"><a className="font-semibold text-[var(--accent)] underline" href="https://es.usps.com/help/contact-us.htm">Contacto oficial de USPS en español</a></p>
          <label htmlFor="locker-message-en" className="mt-5 block text-sm font-semibold">Mensaje en inglés para copiar</label><textarea id="locker-message-en" lang="en" readOnly value={r.summary} rows={6} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-sm" /><button type="button" onClick={copy} className="mt-3 rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Copiar mensaje</button><p role="status" className="mt-2 text-sm text-[var(--muted)]">{message}</p></>}
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">No introduzca números de rastreo, dirección, códigos ni datos personales aquí. Facilite la información necesaria solo por canales oficiales.</p>
    </div>
  </section>;
}
