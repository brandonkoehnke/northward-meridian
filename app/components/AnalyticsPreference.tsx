"use client";
import { useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { localeForPath } from "@/lib/locales";
import { CONSENT_CHANGE, readAnalyticsPreference, saveAnalyticsPreference, type AnalyticsPreference as Preference } from "@/lib/analytics-consent";

type Snapshot = Preference | "loading";
function snapshot(): Snapshot {
  try { return readAnalyticsPreference(window.localStorage); }
  catch { return "unavailable"; }
}
const serverSnapshot = (): Snapshot => "loading";
function subscribe(listener: () => void) {
  window.addEventListener(CONSENT_CHANGE, listener);
  window.addEventListener("storage", listener);
  window.addEventListener("pageshow", listener);
  return () => {
    window.removeEventListener(CONSENT_CHANGE, listener);
    window.removeEventListener("storage", listener);
    window.removeEventListener("pageshow", listener);
  };
}
const copy = {
  en: {
    heading: "Optional analytics", notice: "We use optional Google Analytics to understand which pages and tools are useful. It may use cookies. Your files and tool inputs are not needed for our custom events. You can decline and use every tool normally.",
    compact: "Optional Google Analytics helps us understand tool use and may use cookies. Custom events do not need your files or tool inputs. Decline to use every tool normally.",
    privacy: "Privacy and analytics preferences", accept: "Accept analytics", decline: "Decline analytics", withdraw: "Withdraw analytics consent",
    unknown: "No preference saved. Analytics is off until you accept.", accepted: "Analytics accepted in this browser, when site settings permit.", declined: "Analytics declined in this browser.", unavailable: "Browser storage is unavailable. Analytics is blocked in this document.",
    failed: "Your choice could not be saved. Analytics is blocked for this document, but the preference may not persist. Use browser privacy controls or clear site storage before returning.",
    reload: "Withdrawing consent stops site analytics and reloads open pages that have loaded its tag. Save any unsaved tool work first. Previously collected data is not deleted.",
    saved: "Preference saved. If analytics was previously blocked for this document, reload when ready.",
  },
  es: {
    heading: "Analítica opcional", notice: "Usamos Google Analytics de forma opcional para saber qué páginas y herramientas son útiles. Puede usar cookies. Nuestros eventos personalizados no necesitan sus archivos ni los datos que introduce. Puede rechazar la analítica y usar todas las herramientas normalmente.",
    compact: "Google Analytics es opcional, ayuda a entender el uso de las herramientas y puede usar cookies. Los eventos personalizados no necesitan sus archivos ni datos. Puede rechazarlo y usar todas las herramientas.",
    privacy: "Privacidad y preferencias de analítica", accept: "Aceptar analítica", decline: "Rechazar analítica", withdraw: "Retirar consentimiento de analítica",
    unknown: "No hay una preferencia guardada. La analítica está desactivada hasta que acepte.", accepted: "Analítica aceptada en este navegador, si la configuración del sitio lo permite.", declined: "Analítica rechazada en este navegador.", unavailable: "El almacenamiento del navegador no está disponible. La analítica está bloqueada en este documento.",
    failed: "No se pudo guardar su elección. La analítica está bloqueada en este documento, pero es posible que la preferencia no se conserve. Use los controles de privacidad del navegador o borre los datos del sitio antes de volver.",
    reload: "Retirar el consentimiento detiene la analítica del sitio y recarga las páginas abiertas que hayan cargado su etiqueta. Guarde primero cualquier trabajo sin guardar. No se eliminan los datos ya recopilados.",
    saved: "Preferencia guardada. Si la analítica estaba bloqueada en este documento, recargue cuando esté listo.",
  },
};
const buttonClass = "min-h-11 rounded-lg border border-[var(--border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--foreground)] hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]";

export default function AnalyticsPreference({ notice = false, language }: { notice?: boolean; language?: "en" | "es" }) {
  const pathname = usePathname();
  const lang = language ?? localeForPath(pathname);
  const text = copy[lang];
  const preference = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const [message, setMessage] = useState("");
  function choose(choice: "accepted" | "declined") {
    let saved = false;
    try { saved = saveAnalyticsPreference(window.localStorage, choice); } catch { /* Fail closed. */ }
    if (!saved) window.__nmAnalyticsGate?.();
    setMessage(saved ? text.saved : text.failed);
    window.dispatchEvent(new Event(CONSENT_CHANGE));
  }
  if (preference === "loading" || (notice && ((pathname === "/privacy" || pathname === "/es/privacidad") || preference === "accepted" || preference === "declined"))) return null;
  return <section lang={lang} data-nm-consent={notice ? "notice" : lang} aria-label={text.heading} className={notice ? "border-b border-[var(--border)] bg-[var(--background)] px-4 py-2 sm:px-6 sm:py-3" : "mt-5 rounded-xl border border-[var(--border)] p-4"}>
    <div className={notice ? "mx-auto max-w-6xl space-y-1.5" : "mx-auto max-w-6xl space-y-3"}>
      <h2 className="text-base font-semibold">{text.heading}</h2>
      <p className={notice ? "text-sm leading-5 text-[var(--muted)]" : "text-sm leading-6 text-[var(--muted)]"}>{notice ? text.compact : text.notice}</p>
      {notice ? <a href={lang === "es" ? "/es/privacidad#analytics-preferences" : "/privacy#analytics-preferences"} className="text-sm font-semibold text-[var(--accent)] underline">{text.privacy}</a> : <p className="text-sm leading-6 text-[var(--muted)]">{text.reload}</p>}
      <p data-nm-consent-state={preference} className="text-sm">{text[preference]}</p>
      <div className={notice ? "grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" : "flex flex-wrap gap-3"}>
        <button type="button" onClick={() => choose("accepted")} className={buttonClass}>{text.accept}</button>
        <button type="button" onClick={() => choose("declined")} className={buttonClass}>{preference === "accepted" ? text.withdraw : text.decline}</button>
      </div>
      <p role="status" className={message ? "text-sm" : "sr-only"}>{message}</p>
    </div>
  </section>;
}
