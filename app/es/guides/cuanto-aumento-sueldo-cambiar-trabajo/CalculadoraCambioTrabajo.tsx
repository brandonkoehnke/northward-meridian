"use client";

import PublicPresetLinks from "@/app/components/tools/PublicPresetLinks";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { calculateRaise, raiseDefaults, publicRaiseExamples, type RaiseInputs } from "./raiseModel";

const fields = [
  { key: "current", label: "Sueldo anual actual", min: 0.01, max: 1e12, step: "0.01" },
  { key: "offer", label: "Sueldo anual de la oferta", min: 0, max: 1e12, step: "0.01" },
  { key: "benefits", label: "Diferencia anual de beneficios (nuevo menos actual)", min: -1e12, max: 1e12, step: "0.01" },
  { key: "commute", label: "Diferencia mensual de transporte (nuevo menos actual)", min: -1e12, max: 1e12, step: "0.01" },
  { key: "other", label: "Otros gastos mensuales adicionales (nuevo menos actual)", min: -1e12, max: 1e12, step: "0.01" },
  { key: "once", label: "Gastos únicos del cambio", min: 0, max: 1e12, step: "0.01" },
  { key: "years", label: "Años previstos en el nuevo empleo", min: 0.25, max: 20, step: "0.25" },
  { key: "hours", label: "Horas adicionales de traslado por semana", min: -168, max: 168, step: "0.1" },
  { key: "weeks", label: "Semanas de traslado por año", min: 0, max: 52, step: "1" },
  { key: "hourValue", label: "Valor de una hora de su tiempo (opcional)", min: 0, max: 1e12, step: "0.01" },
  { key: "premium", label: "Mejora económica anual deseada (% del sueldo actual)", min: 0, max: 100, step: "0.1" },
] as const;
const currencyNames = [["USD", "USD — dólar estadounidense"], ["MXN", "MXN — peso mexicano"], ["EUR", "EUR — euro"], ["COP", "COP — peso colombiano"], ["ARS", "ARS — peso argentino"], ["CLP", "CLP — peso chileno"], ["PEN", "PEN — sol peruano"], ["OTHER", "Otra moneda (unidades)"]] as const;
const fmt = (n: number) => new Intl.NumberFormat("es-US", { maximumFractionDigits: 2 }).format(Math.abs(n) < 0.005 ? 0 : n);

export default function CalculadoraCambioTrabajo() {
  const [input, setInput] = useState<RaiseInputs>(raiseDefaults);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "error">("idle");
  const calculation = calculateRaise(input), r = hasInteracted ? calculation.result : undefined;
  const money = (n: number) => `${fmt(n)} ${input.currency === "OTHER" ? "u." : input.currency}`;
  const metrics = r ? [
    ["Sueldo anual de equilibrio", money(r.breakEven)],
    ["Sueldo anual objetivo", money(r.target)],
    ["Diferencia económica anual recurrente", money(r.annualDifference)],
    ["Diferencia económica mensual recurrente", money(r.monthlyDifference)],
    ["Balance del primer año (sin valorar el tiempo)", money(r.firstYearDifference)],
    ["Diferencia anual ajustada por tiempo", money(r.adjustedDifference)],
    ["Balance del plazo elegido (incluye tiempo y gastos únicos)", money(r.horizonDifference)],
    ["Horas adicionales de traslado al año", `${fmt(r.annualTimeHours)} h`],
    ["Recuperación económica de gastos únicos (sin valorar el tiempo)", r.paybackMonths === null ? "Sin recuperación" : `${fmt(r.paybackMonths)} meses`],
  ] as const : [];
  const summary = r ? `Northward Meridian — Cambio de trabajo\nBase salarial: ${input.basis === "gross" ? "bruta (aproximación)" : "neta"}\n${metrics.map(([label, value]) => `${label}: ${value}`).join("\n")}\nNo calcula impuestos ni convierte monedas.\nhttps://www.northwardmeridian.com/es/guides/cuanto-aumento-sueldo-cambiar-trabajo` : hasInteracted ? "Ingrese datos válidos para generar el resumen." : "Ingrese sus cifras para ver la estimación.";
  function activate() { if (!hasInteracted) trackEvent("spanish_job_raise_calculator_started", { tool: "calculadora-aumento-sueldo" }); setHasInteracted(true); }
  function update<K extends keyof RaiseInputs>(key: K, value: RaiseInputs[K]) { activate(); setInput(old => ({ ...old, [key]: value })); setCopyState("idle"); }
  function loadPublic(id:string) { const example=publicRaiseExamples.find(p=>p.id===id); if(!example)return; setInput({...example.draft}); setHasInteracted(true); setCopyState("idle"); }
  async function copy() { try { await navigator.clipboard.writeText(summary); setCopyState("ok"); } catch { setCopyState("error"); } }
  return <section lang="es" id="calculadora-aumento-sueldo" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-6 shadow-sm md:p-9">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Calculadora de cambio de trabajo</p>
      <h2 className="mt-3 text-2xl font-semibold">¿Qué sueldo compensaría el cambio?</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Sustituya las cifras de ejemplo por las suyas. Use una sola moneda, sueldos anuales y la misma base (bruta o neta) para ambos empleos. No mezcle sueldos brutos y netos.</p>
      <div className="mt-6"><PublicPresetLinks path="/es/guides/cuanto-aumento-sueldo-cambiar-trabajo" examples={publicRaiseExamples} onLoad={loadPublic} locale="es" loadButtons/></div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="block min-w-0 text-sm font-semibold">Moneda de todas las cifras
          <select value={input.currency} onChange={e => update("currency", e.target.value as RaiseInputs["currency"])} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal">{currencyNames.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select>
        </label>
        <label className="block min-w-0 text-sm font-semibold">Base salarial de ambas cifras
          <select value={input.basis} onChange={e => update("basis", e.target.value as RaiseInputs["basis"])} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal"><option value="gross">Bruta (antes de impuestos)</option><option value="net">Neta (después de impuestos)</option></select>
        </label>
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">Use valores negativos si el nuevo empleo ofrece menos beneficios, reduce gastos o ahorra horas de traslado. Incluya comidas, estacionamiento o cuidado infantil en otros gastos. Evite contar un costo dos veces. Si no quiere asignar precio al tiempo, deje ese valor en cero.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {fields.map(f => <label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}
          <input type="number" inputMode="decimal" min={f.min} max={f.max} step={f.step} value={input[f.key]} onChange={e => update(f.key, e.target.value)} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal" />
        </label>)}
      </div>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{input.basis === "gross" ? "Con sueldos brutos, restar gastos pagados después de impuestos solo produce una aproximación económica; no calcula el sueldo bruto necesario para cubrirlos después de impuestos." : "Con sueldos netos, no vuelva a restar las deducciones de nómina ya incluidas. Los beneficios no monetarios son estimaciones, no dinero disponible."} Cambiar la moneda solo cambia la etiqueta; no convierte importes.</p>
      <div aria-live="polite" className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5">
        {!hasInteracted ? <><h3 className="text-xl font-semibold">Ingrese sus cifras para ver la estimación.</h3><p className="mt-2 text-sm text-[var(--muted)]">Los datos iniciales son un ejemplo, no una recomendación personal.</p><button type="button" onClick={activate} className="mt-4 rounded-xl border border-[var(--border)] bg-white px-4 py-2 font-semibold">Calcular ejemplo</button></> : r ? <><p className="text-sm font-semibold uppercase tracking-wide text-[var(--accent)]">Su comparación estimada</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{metrics.map(([label, value]) => <div key={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 break-words text-xl font-semibold tabular-nums">{value}</p></div>)}</div>
          <p className="mt-4 text-sm leading-6">El sueldo de equilibrio representa un cambio de {fmt(r.raisePercent)} % sobre su sueldo actual. Incluye los gastos únicos repartidos durante el plazo elegido y el valor del tiempo, si lo indicó. {r.breakEven === 0 ? "El umbral matemático es cero o menor; no implica que trabajar sin sueldo sea viable." : ""} El objetivo añade la mejora económica que eligió.</p>
          <p className="mt-2 text-sm leading-6">{Number(input.offer) >= r.target ? "La oferta alcanza su objetivo económico estimado." : Number(input.offer) >= r.breakEven ? "La oferta cubre el equilibrio estimado, pero no alcanza su objetivo." : "La oferta queda por debajo del equilibrio estimado."} Evalúe también estabilidad, horario y posibilidades de desarrollo.</p></> : <p className="font-semibold">{calculation.error}</p>}
      </div>
      <label htmlFor="resumen-cambio-trabajo" className="mt-7 block text-sm font-semibold">Resumen para copiar (incluye sus estimaciones)</label>
      <textarea id="resumen-cambio-trabajo" readOnly value={summary} rows={7} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 text-sm" />
      <div className="mt-3 flex flex-wrap gap-3"><button type="button" disabled={!r} onClick={copy} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white disabled:opacity-50">Copiar resumen</button><button type="button" onClick={() => { setInput(raiseDefaults); setHasInteracted(false); setCopyState("idle"); }} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Restablecer</button></div>
      <p aria-live="polite" className="mt-3 text-sm text-[var(--muted)]">{copyState === "ok" ? "Resumen copiado." : copyState === "error" ? "No se pudo copiar. Seleccione el texto y cópielo manualmente." : "El cálculo se realiza en su navegador; no se solicitan nombres ni datos de identificación."}</p>
    </div>
  </section>;
}
