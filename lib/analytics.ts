/** Analytics schema: only registered route metadata and fixed action names. */
export type AnalyticsEventParams = Record<string, string | number | boolean | undefined>;
export type ToolKind = "calculator" | "decision-check" | "utility";
export type GuideAnalyticsContext = {
  slug: string;
  href: string;
  locale: "en" | "es";
  tool?: { anchor: string; type: ToolKind };
};
export const TOOL_ACTION_CHANNEL = "nm:tool-action";
export type ExplicitToolAction = "tool_export" | "tool_reset";
export type GuideAction = "tool_start" | "tool_result" | ExplicitToolAction | "related_tool_click" | "guided_entry_selected" | "guided_entry_destination_clicked";
export const PRODUCTION_ORIGIN = "https://www.northwardmeridian.com";

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: {
      (command: "event" | "config", eventName: string, params?: AnalyticsEventParams): void;
      (command: "set", params: AnalyticsEventParams): void;
      (command: "consent", action: "default" | "update", params: AnalyticsEventParams): void;
      (command: "js", date: Date): void;
    };
    __nmAnalyticsGate?: () => boolean;
    __nmAnalyticsPageContext?: { page_location: string; page_title: string; page_referrer: string };
  }
}

/** This is the complete custom-event payload, constructed from trusted registry metadata. */
export function guideEventParams(action: GuideAction, guide: GuideAnalyticsContext, destination?: GuideAnalyticsContext): AnalyticsEventParams | null {
  if (action === "related_tool_click") {
    if (!destination?.tool || destination.href === guide.href) return null;
    return { guide_slug: guide.slug, guide_language: guide.locale, related_guide_slug: destination.slug, related_guide_language: destination.locale };
  }
  if (action === "guided_entry_selected" || action === "guided_entry_destination_clicked") {
    return { guide_slug: guide.slug, guide_language: guide.locale };
  }
  if (!["tool_start", "tool_result", "tool_export", "tool_reset"].includes(action) || !guide.tool) return null;
  return { guide_slug: guide.slug, guide_language: guide.locale, tool_type: guide.tool.type };
}

/** A blocked or missing analytics provider must never interrupt tool operation. */
export function sendGuideAction(action: GuideAction, guide: GuideAnalyticsContext, destination?: GuideAnalyticsContext): boolean {
  const params = guideEventParams(action, guide, destination);
  if (!params || typeof window === "undefined" || typeof window.gtag !== "function") return false;
  try {
    if (window.location?.origin === PRODUCTION_ORIGIN) {
      if (!window.__nmAnalyticsGate?.() || window.location.pathname !== guide.href) return false;
      const context = window.__nmAnalyticsPageContext;
      if (!context || context.page_location !== PRODUCTION_ORIGIN + guide.href) return false;
      window.gtag("event", action, { ...params, ...context });
    } else window.gtag("event", action, params);
    return true;
  } catch {
    return false;
  }
}

/** Call only after a successful export/copy or an actual reset. No result or input argument. */
export function trackToolAction(action: ExplicitToolAction, anchor: string) {
  if (typeof window === "undefined" || (action !== "tool_export" && action !== "tool_reset")) return;
  window.dispatchEvent(new CustomEvent(TOOL_ACTION_CHANNEL, { detail: { action, anchor } }));
}

/** Compatibility bridge. Old per-tool start/change events are retired; their params
 * are deliberately discarded (some contained financial results or selected scenarios).
 * Only the two fixed guided-entry actions remain, without scenario details.
 */
export function trackEvent(eventName: string, params: AnalyticsEventParams = {}) {
  void params;
  if (typeof window === "undefined") return;
  if (eventName === "guided_entry_selected" || eventName === "guided_entry_destination_clicked") {
    window.dispatchEvent(new CustomEvent(TOOL_ACTION_CHANNEL, { detail: eventName }));
  }
}
