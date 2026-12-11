/** Versioned browser-local preference; no identifiers, timestamps or telemetry. */
export const CONSENT_KEY = "nm:analytics-consent:v1";
export const OPT_OUT_KEY = "nm:analytics-opt-out";
export const CONSENT_CHANGE = "nm:analytics-consent-change";
export type AnalyticsPreference = "unknown" | "accepted" | "declined" | "unavailable";
type PreferenceStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const failedWrites = new WeakSet<PreferenceStorage>();

export function readAnalyticsPreference(storage: PreferenceStorage): AnalyticsPreference {
  try {
    if (failedWrites.has(storage)) return "unavailable";
    if (storage.getItem(OPT_OUT_KEY) === "1") return "declined";
    const value = storage.getItem(CONSENT_KEY);
    return value === "accepted" || value === "declined" ? value : "unknown";
  } catch { return "unavailable"; }
}

export function saveAnalyticsPreference(storage: PreferenceStorage, choice: "accepted" | "declined"): boolean {
  try {
    // On acceptance only, remove the old opt-out after recording the new choice.
    storage.setItem(CONSENT_KEY, choice);
    if (choice === "accepted") storage.removeItem(OPT_OUT_KEY);
    failedWrites.delete(storage);
    if (readAnalyticsPreference(storage) === choice) return true;
  } catch { /* Fail closed for this document. */ }
  failedWrites.add(storage);
  // Best effort: a failed write must not silently preserve an affirmative choice.
  try { storage.setItem(OPT_OUT_KEY, "1"); } catch { /* Storage may be unavailable. */ }
  return false;
}

export const DENIED_CONSENT = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" } as const;
export const ANALYTICS_ONLY_CONSENT = { ...DENIED_CONSENT, analytics_storage: "granted" } as const;
