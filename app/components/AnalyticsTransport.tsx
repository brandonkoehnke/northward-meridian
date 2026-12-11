"use client";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { createAnalyticsTransport, type PublicRoute } from "@/lib/analytics-transport";
import { CONSENT_CHANGE, readAnalyticsPreference } from "@/lib/analytics-consent";

export default function AnalyticsTransport({ inventory, id, approved }: { inventory: readonly PublicRoute[]; id?: string; approved: boolean }) {
  const pathname = usePathname();
  const query = useSearchParams();
  useEffect(() => {
    if (!window.__nmAnalyticsGate) {
      const controller = createAnalyticsTransport(window, document, id, inventory, approved);
      window.__nmAnalyticsGate = controller.sync;
    }
    const sync = window.__nmAnalyticsGate;
    sync();
    // Query-only client navigation and history restoration must be checked as well.
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    const onPreferenceChange = () => {
      const active = sync();
      if (active || !document.getElementById("nm-ga-tag")) return;
      let accepted = false;
      try { accepted = readAnalyticsPreference(window.localStorage) === "accepted"; } catch { /* Fail closed. */ }
      // A loaded third-party script cannot be unloaded by removing its element.
      // Reload after a persisted withdrawal to terminate this document's provider.
      // On unavailable storage, do not reload into a potentially stale accepted state.
      if (!accepted) {
        try {
          const preference = readAnalyticsPreference(window.localStorage);
          if (preference === "declined" || preference === "unknown") window.location.reload();
        } catch { /* The current document remains disabled. */ }
      }
    };
    window.addEventListener("storage", onPreferenceChange);
    window.addEventListener(CONSENT_CHANGE, onPreferenceChange);
    window.addEventListener("pageshow", onPreferenceChange);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("storage", onPreferenceChange);
      window.removeEventListener(CONSENT_CHANGE, onPreferenceChange);
      window.removeEventListener("pageshow", onPreferenceChange);
    };
  }, [pathname, query, inventory, id, approved]);
  return null;
}
