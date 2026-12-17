"use client";

import PublicPresetLinks from "@/app/components/tools/PublicPresetLinks";
import { useState } from "react";
import { ToolNumberField, ToolResult, ToolResultJump, ToolMetric, ToolMethodology, ToolExample, ToolAssumptions, ToolCopy, ToolSummary, ToolPrivacy } from "@/app/components/tools/ToolUX";
import { describePresetChanges } from "@/lib/tool-ux";
import { trackToolAction, trackEvent } from "@/lib/analytics";
import { calculateRaise, raiseDefaults, publicRaiseExamples, compareSpanishOffers, spanishRaiseSensitivity, type RaiseInputs } from "./raiseModel";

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
  const [saved, setSaved] = useState<RaiseInputs|null>(null);
  const [notice, setNotice] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "ok" | "error">("idle");
  const calculation = calculateRaise(input), r = hasInteracted ? calculation.result : undefined;
  const comparison = saved && r ? compareSpanishOffers(saved,input) : null;
  const sensitivity = r ? spanishRaiseSensitivity(input) : [];
  const formula = "Diferencia anual = oferta − sueldo actual + diferencia de beneficios − 12 × diferencia mensual de gastos.\nEquilibrio = máximo(0, sueldo actual − beneficios + gastos anuales + valor anual del tiempo + gastos únicos / años).\nObjetivo = máximo(0, equilibrio sin limitar + sueldo actual × porcentaje objetivo / 100).\nBalance del plazo = (diferencia anual − valor del tiempo) × años − gastos únicos.";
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
  const summary = r ? `Northward Meridian — Cambio de trabajo\nBase salarial: ${input.basis === "gross" ? "bruta (aproximación)" : "neta"}\n${metrics.map(([label, value]) => `${label}: ${value}`).join("\n")}${comparison?`\nComparación: balance de A ${money(comparison.first.horizonDifference)}; balance de B ${money(comparison.second.horizonDifference)}; diferencia B menos A ${money(comparison.delta)}.`:""}\nNo calcula impuestos ni convierte monedas.\nhttps://www.northwardmeridian.com/es/guides/cuanto-aumento-sueldo-cambiar-trabajo` : hasInteracted ? "Ingrese datos válidos para generar el resumen." : "Ingrese sus cifras para ver la estimación.";
  function activate() { if (!hasInteracted) trackEvent("spanish_job_raise_calculator_started", { tool: "calculadora-aumento-sueldo" }); setHasInteracted(true); }
  function update<K extends keyof RaiseInputs>(key: K, value: RaiseInputs[K]) { activate(); setInput(old => ({ ...old, [key]: value })); setCopyState("idle"); setNotice(""); }
  function loadPublic(id:string) { const example=publicRaiseExamples.find(p=>p.id===id); if(!example)return; setNotice(describePresetChanges(input,example.draft,[...fields,{key:"currency",label:"Moneda"},{key:"basis",label:"Base salarial"}],"es")); setInput({...example.draft}); setHasInteracted(true); setCopyState("idle"); }
  async function copy() { try { await navigator.clipboard.writeText(summary); setCopyState("ok"); trackToolAction("tool_export","calculadora-aumento-sueldo"); } catch { setCopyState("error"); } }
  return <section lang="es" id="calculadora-aumento-sueldo" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-4 shadow-sm sm:p-6 md:p-9">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Calculadora de cambio de trabajo</p>
      <h2 className="mt-3 text-2xl font-semibold">¿Qué sueldo compensaría el cambio?</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Sustituya las cifras de ejemplo por las suyas. Use una sola moneda, sueldos anuales y la misma base (bruta o neta) para ambos empleos. No mezcle sueldos brutos y netos.</p>
      <div className="mt-6"><PublicPresetLinks path="/es/guides/cuanto-aumento-sueldo-cambiar-trabajo" examples={publicRaiseExamples} onLoad={loadPublic} locale="es" loadButtons/><p role="status" className="mt-2 text-sm" data-nm-preset-notice>{notice}</p></div>
      <div className="mt-4"><ToolResultJump locale="es" target="calculadora-aumento-sueldo-results" preview={r?<>Equilibrio: <strong>{money(r.breakEven)}</strong></>:"Ingrese datos válidos o calcule el ejemplo."}/></div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="block min-w-0 text-sm font-semibold">Moneda de todas las cifras
          <select aria-label="Moneda de todas las cifras" value={input.currency} onChange={e => update("currency", e.target.value as RaiseInputs["currency"])} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal">{currencyNames.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select>
        </label>
        <label className="block min-w-0 text-sm font-semibold">Base salarial de ambas cifras
          <select aria-label="Base salarial de ambas cifras" value={input.basis} onChange={e => update("basis", e.target.value as RaiseInputs["basis"])} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal"><option value="gross">Bruta (antes de impuestos)</option><option value="net">Neta (después de impuestos)</option></select>
        </label>
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">Use valores negativos si el nuevo empleo ofrece menos beneficios, reduce gastos o ahorra horas de traslado. Incluya comidas, estacionamiento o cuidado infantil en otros gastos. Evite contar un costo dos veces. Si no quiere asignar precio al tiempo, deje ese valor en cero.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {fields.map(f => <ToolNumberField key={f.key} label={f.label} locale="es" rules={{min:f.min,max:f.max}} value={input[f.key]} onChange={value=>update(f.key,value)}/>)}
      </div>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{input.basis === "gross" ? "Con sueldos brutos, restar gastos pagados después de impuestos solo produce una aproximación económica; no calcula el sueldo bruto necesario para cubrirlos después de impuestos." : "Con sueldos netos, no vuelva a restar las deducciones de nómina ya incluidas. Los beneficios no monetarios son estimaciones, no dinero disponible."} Cambiar la moneda solo cambia la etiqueta; no convierte importes.</p>
      <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3 sm:p-5"><ToolResult id="calculadora-aumento-sueldo-results" ready={Boolean(r)}>
        {!hasInteracted ? <><h3 className="text-xl font-semibold">Ingrese sus cifras para ver la estimación.</h3><p className="mt-2 text-sm text-[var(--muted)]">Los datos iniciales son un ejemplo, no una recomendación personal.</p><button type="button" onClick={activate} className="mt-4 rounded-xl border border-[var(--border)] bg-white px-4 py-2 font-semibold">Calcular ejemplo</button></> : r ? <><p role="status" className="text-sm font-semibold uppercase tracking-wide text-[var(--accent)]">Su comparación estimada: equilibrio {money(r.breakEven)}</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{metrics.map(([label, value],i) => <ToolMetric key={label} label={label} value={value} primary={i===0}/>)}</div>
          <p className="mt-4 text-sm leading-6">El sueldo de equilibrio representa un cambio de {fmt(r.raisePercent)} % sobre su sueldo actual. Incluye los gastos únicos repartidos durante el plazo elegido y el valor del tiempo, si lo indicó. {r.breakEven === 0 ? "El umbral matemático es cero o menor; no implica que trabajar sin sueldo sea viable." : ""} El objetivo añade la mejora económica que eligió.</p>
          <p className="mt-2 text-sm leading-6">{Number(input.offer) >= r.target ? "La oferta alcanza su objetivo económico estimado." : Number(input.offer) >= r.breakEven ? "La oferta cubre el equilibrio estimado, pero no alcanza su objetivo." : "La oferta queda por debajo del equilibrio estimado."} Evalúe también estabilidad, horario y posibilidades de desarrollo.</p></> : <p role="alert" className="font-semibold">{calculation.error}</p>}
      </ToolResult></div>
      <div className="mt-5 space-y-4">
      {r&&<><section className="min-w-0 space-y-3 rounded-xl border border-[var(--border)] p-3"><h3 className="font-semibold">Comparar dos ofertas</h3><p className="text-sm">Guarde la oferta A y cambie los datos para evaluar la oferta B. Use la misma moneda, base salarial, sueldo actual y plazo. La comparación del balance incluye el valor del tiempo indicado en cada oferta.</p><div className="flex flex-wrap gap-2"><button type="button" className="min-h-11 rounded-lg border border-[var(--border)] p-2 text-sm font-semibold" onClick={()=>setSaved({...input})}>Guardar oferta A</button>{saved&&<button type="button" className="min-h-11 rounded-lg border border-[var(--border)] p-2 text-sm font-semibold" onClick={()=>setSaved(null)}>Borrar oferta A</button>}</div>
      {saved&&!comparison&&<p role="status">Las ofertas deben usar la misma moneda, base salarial, sueldo actual y plazo.</p>}
      {comparison&&saved&&<><ToolMetric label="Diferencia del balance B menos A" value={money(comparison.delta)} primary/><div role="region" aria-label="Comparación de ofertas" tabIndex={0} className="relative min-w-0 max-w-full overflow-x-auto focus-visible:outline-2"><table className="w-full text-left text-sm tabular-nums"><caption className="sr-only">Comparación de ofertas</caption><thead><tr>{["Concepto","Oferta A","Oferta B"].map(x=><th key={x} scope="col" className="p-2">{x}</th>)}</tr></thead><tbody>{[["Sueldo de la oferta",money(Number(saved.offer)),money(Number(input.offer))],["Equilibrio",money(comparison.first.breakEven),money(comparison.second.breakEven)],["Balance del plazo",money(comparison.first.horizonDifference),money(comparison.second.horizonDifference)],["Horas adicionales al año",fmt(comparison.first.annualTimeHours),fmt(comparison.second.annualTimeHours)]].map(row=><tr key={row[0]} className="border-t border-[var(--border)]"><th scope="row" className="p-2 font-normal">{row[0]}</th>{row.slice(1).map((v,i)=><td key={i} className="p-2">{v}</td>)}</tr>)}</tbody></table></div></>}
      </section><section className="min-w-0 space-y-2 rounded-xl border border-[var(--border)] p-3"><h3 className="font-semibold">Sensibilidad al plazo de permanencia</h3><p className="text-sm">Solo cambia el plazo; se mantienen los demás datos. Deslice la tabla si es necesario.</p><div role="region" aria-label="Sensibilidad al plazo" tabIndex={0} className="relative min-w-0 max-w-full overflow-x-auto focus-visible:outline-2"><table className="w-full text-left text-sm tabular-nums"><thead><tr>{["Años","Equilibrio","Objetivo","Balance"].map(x=><th key={x} scope="col" className="p-2">{x}</th>)}</tr></thead><tbody>{sensitivity.map(row=><tr key={row.years} className="border-t border-[var(--border)]"><th scope="row" className="p-2">{fmt(row.years)}</th>{[row.breakEven,row.target,row.horizonDifference].map((n,i)=><td key={i} className="p-2">{money(n)}</td>)}</tr>)}</tbody></table></div></section></>}
      <ToolMethodology locale="es"><p className="whitespace-pre-wrap break-words">{formula}</p>{r&&<p>Con sus datos: {money(Number(input.current))} − ({money(Number(input.benefits))}) + {money(r.annualCosts)} + {money(r.timeValue)} + {money(Number(input.once)/Number(input.years))}; equilibrio = {money(r.breakEven)}.</p>}<ToolCopy locale="es" kind="formula" text={formula}/></ToolMethodology>
      <ToolExample locale="es">Con 60,000 USD de sueldo actual, 1,000 USD menos de beneficios al año, 200 USD más de gastos al mes y 2,000 USD de gastos únicos en dos años, el equilibrio es 64,400 USD sin valorar el tiempo.</ToolExample>
      <ToolAssumptions locale="es">No se estiman impuestos, cambios de moneda, inflación ni riesgo laboral. El valor del tiempo no es un ingreso en efectivo. Los datos de cada oferta deben ser comparables.</ToolAssumptions>
      </div>
      <label htmlFor="resumen-cambio-trabajo" className="mt-7 block text-sm font-semibold">Resumen para copiar (incluye sus estimaciones)</label>
      <textarea id="resumen-cambio-trabajo" readOnly value={summary} rows={7} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 text-sm" />
      <div className="mt-3 flex flex-wrap gap-3"><button type="button" disabled={!r} onClick={copy} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white disabled:opacity-50">Copiar resumen</button><button type="button" onClick={() => { setInput(raiseDefaults); setHasInteracted(false); setCopyState("idle"); setSaved(null); setNotice(""); trackToolAction("tool_reset","calculadora-aumento-sueldo"); }} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Restablecer</button></div>
      <p aria-live="polite" className="mt-3 text-sm text-[var(--muted)]">{copyState === "ok" ? "Resumen copiado." : copyState === "error" ? "No se pudo copiar. Seleccione el texto y cópielo manualmente." : "El cálculo se realiza en su navegador; no se solicitan nombres ni datos de identificación."}</p>
      {r&&<div className="mt-4"><ToolSummary locale="es" text={summary}/></div>}
      <div className="mt-4"><ToolPrivacy locale="es">Las ofertas comparadas solo se conservan en esta página hasta que las borre, restablezca o recargue. Revise el resumen antes de copiar o imprimir.</ToolPrivacy></div>
    </div>
  </section>;
}
