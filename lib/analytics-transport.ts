/** Browser transport for controlled GA4 pageviews. No tool data is accepted here. */
import { publicPresetId } from "./public-presets.ts";
import { PRODUCTION_ORIGIN } from "./analytics.ts";

import { readAnalyticsPreference, DENIED_CONSENT, ANALYTICS_ONLY_CONSENT } from "./analytics-consent.ts";
export { OPT_OUT_KEY } from "./analytics-consent.ts";
export type PublicRoute = { href: string; title: string; category?: string; locale?: "en" | "es" };
export const STATIC_ROUTES: readonly PublicRoute[] = [
  { href: "/", title: "Northward Meridian" }, { href: "/guides", title: "Decision guides" },
  { href: "/tools", title: "Online tools" }, { href: "/es", title: "Northward Meridian en Español" },
  { href: "/about", title: "About Northward Meridian" }, { href: "/contact", title: "Contact" },
  { href: "/privacy", title: "Privacy policy" }, { href: "/terms", title: "Terms" },
  { href: "/es/guias", title: "Guías en español", locale: "es" },
  { href: "/es/herramientas", title: "Herramientas en español", locale: "es" },
  { href: "/es/acerca-de", title: "Acerca de Northward Meridian", locale: "es" },
  { href: "/es/contacto", title: "Contacto", locale: "es" },
  { href: "/es/privacidad", title: "Política de privacidad", locale: "es" },
  { href: "/es/terminos", title: "Términos de uso", locale: "es" },
];
export type PageContext = { page_location: string; page_title: string; page_referrer: string };
function publicRoute(path: string, routes: readonly PublicRoute[]) {
  return [...STATIC_ROUTES, ...routes].find(route => route.href === path);
}
export function safeReferrer(referrer: string, routes: readonly PublicRoute[]): string {
  try {
    const url = new URL(referrer);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return "";
    if (url.origin === PRODUCTION_ORIGIN) return publicRoute(url.pathname, routes) ? PRODUCTION_ORIGIN + url.pathname : "";
    return url.origin;
  } catch { return ""; }
}
export function safePageContext(href: string, referrer: string, routes: readonly PublicRoute[]): PageContext | null {
  try {
    const url = new URL(href);
    if (url.origin !== PRODUCTION_ORIGIN || url.username || url.password) return null;
    const route = publicRoute(url.pathname, routes);
    if (!route) return null;
    if (url.search && !publicPresetId(url.pathname,url.search)) {
      const entries = [...url.searchParams.entries()];
      if (url.pathname !== "/guides" || entries.length !== 1 || entries[0][0] !== "category" ||
          !routes.some(g => g.locale === "en" && g.category === entries[0][1])) return null;
    }
    return { page_location: PRODUCTION_ORIGIN + route.href, page_title: route.title, page_referrer: safeReferrer(referrer, routes) };
  } catch { return null; }
}

/** One document lifetime. Fail closed on unsupported navigation, unavailable storage or provider error. */
export function createAnalyticsTransport(browser: Window, doc: Document, id: string | undefined, routes: readonly PublicRoute[], approved: boolean) {
  const validId = typeof id === "string" && /^G-[A-Z0-9]+$/.test(id);
  let initialized = false;
  let blocked = false;
  let previous = "";
  const disable = () => {
    blocked = true;
    delete browser.__nmAnalyticsPageContext;
    if (validId) (browser as unknown as Record<string, unknown>)[`ga-disable-${id}`] = true;
    return false;
  };
  function sync(): boolean {
    if (blocked || !approved || !validId || browser.location.origin !== PRODUCTION_ORIGIN) return false;
    try {
      const preference = readAnalyticsPreference(browser.localStorage);
      if (preference !== "accepted") {
        // An undecided/declined visitor may accept later without a page reload.
        // Once a tag has run, withdrawal permanently blocks this document.
        return initialized || preference === "unavailable" ? disable() : false;
      }
      const context = safePageContext(browser.location.href, previous || doc.referrer, routes);
      if (!context) return disable();
      if (initialized && typeof browser.gtag !== "function") return disable();
      if (previous === context.page_location) return initialized;
      if (!initialized) {
        // Do not adopt an existing provider: its collection rules are unknown.
        if (browser.gtag !== undefined || doc.getElementById("nm-ga-tag") ||
            (browser.dataLayer !== undefined && (!Array.isArray(browser.dataLayer) || browser.dataLayer.length > 0))) return disable();
        browser.dataLayer = [];
        // eslint-disable-next-line prefer-rest-params -- Preserve the conventional gtag arguments-object queue contract.
        browser.gtag = function () { browser.dataLayer.push(arguments); };
        // Basic consent mode: no provider script before affirmative acceptance.
        browser.gtag("consent", "default", DENIED_CONSENT);
        browser.gtag("consent", "update", ANALYTICS_ONLY_CONSENT);
        browser.gtag("js", new Date());
        browser.gtag("set", context);
        browser.gtag("config", id!, { ...context, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
        const tag = doc.createElement("script");
        tag.id = "nm-ga-tag"; tag.async = true; tag.referrerPolicy = "no-referrer";
        tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
        tag.addEventListener("error", disable, { once: true });
        doc.head.appendChild(tag);
        initialized = true;
      } else {
        browser.gtag!("set", context);
      }
      browser.gtag!("event", "page_view", context);
      previous = context.page_location;
      browser.__nmAnalyticsPageContext = context;
      return true;
    } catch { return disable(); }
  }
  return { sync, disable };
}
