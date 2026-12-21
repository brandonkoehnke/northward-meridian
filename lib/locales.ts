/** Public routes only: never infer a translation from a translated slug. */
export type SiteLocale = "en" | "es";
export const SITE_ORIGIN = "https://www.northwardmeridian.com";
export const SITE_PAIRS = [
  ["/", "/es"],
  ["/guides", "/es/guias"],
  ["/tools", "/es/herramientas"],
  ["/about", "/es/acerca-de"],
  ["/contact", "/es/contacto"],
  ["/privacy", "/es/privacidad"],
  ["/terms", "/es/terminos"],
] as const;
export const GUIDE_PAIRS = [
  ["/guides/mortgage-escrow-shortage-payment-increase", "/es/guides/aumento-pago-hipoteca-deficit-escrow"],
  ["/guides/window-ac-vs-portable-ac-running-cost", "/es/guides/costo-aire-acondicionado-ventana-vs-portatil"],
  ["/guides/hybrid-vs-gas-break-even-calculator", "/es/guides/hibrido-vs-gasolina-punto-equilibrio"],
  ["/guides/lease-buyout-vs-return-calculator", "/es/guides/comprar-carro-arrendado-o-devolver"],
  ["/guides/water-meter-leak-cost-calculator", "/es/guides/costo-fuga-agua-medidor"],
  ["/guides/emergency-fund-target-calculator", "/es/guides/meta-fondo-emergencia-calculadora"],
  ["/guides/balance-transfer-break-even-calculator", "/es/guides/transferencia-saldo-tarjeta-punto-equilibrio"],
  ["/guides/mortgage-refinance-cost-calculator", "/es/guides/refinanciar-hipoteca-punto-equilibrio"],
  ["/guides/job-offer-total-compensation-calculator", "/es/guides/comparar-ofertas-trabajo-compensacion-total"],
  ["/guides/hdhp-vs-ppo-cost-calculator", "/es/guides/comparar-plan-salud-hdhp-ppo"],
  ["/guides/repair-or-replace-car-calculator", "/es/guides/reparar-o-reemplazar-carro"],
  ["/guides/router-vs-internet-plan-upgrade", "/es/guides/mejorar-router-o-plan-internet"],
  ["/guides/how-much-raise-changing-jobs-worth-it", "/es/guides/cuanto-aumento-sueldo-cambiar-trabajo"],
  ["/guides/precheck-global-entry-nexus-clear-comparison", "/es/guides/precheck-global-entry-nexus-clear-comparacion"],
  ["/guides/csv-import-preflight-checker", "/es/guides/revisar-csv-delimitador-codificacion-filas"],
  ["/guides/exif-gps-privacy-checker", "/es/guides/revisar-metadatos-exif-gps-fotos"],
  ["/guides/usps-in-transit-next-facility-arriving-late", "/es/guides/usps-en-transito-llegando-tarde"],
  ["/guides/usps-delivered-to-agent-no-package", "/es/guides/usps-entregado-a-agente-no-recibi-paquete"],
  ["/guides/usps-delivered-to-parcel-locker-no-key", "/es/guides/usps-paquete-casillero-sin-llave"],
  ["/guides/is-gap-insurance-worth-it", "/es/guides/vale-la-pena-comprar-gap-para-mi-carro"],
] as const;
export const SITE_PATHS = SITE_PAIRS.flatMap(pair => [...pair]);
export function localeForPath(path: string): SiteLocale {
  return path === "/es" || path.startsWith("/es/") ? "es" : "en";
}
export function translationPair(path: string): readonly [string, string] | undefined {
  return [...SITE_PAIRS, ...GUIDE_PAIRS].find(pair => pair[0] === path || pair[1] === path);
}
export function languageDestination(path: string) {
  const spanish = localeForPath(path) === "es";
  const pair = translationPair(path);
  return {
    href: pair ? pair[spanish ? 0 : 1] : spanish ? "/guides" : "/es/guias",
    lang: spanish ? "en" as const : "es" as const,
    label: pair ? spanish ? "English" : "Español" : spanish ? "English guides" : "Guías en español",
  };
}
export function localeAlternates(path: string) {
  const pair = translationPair(path);
  return { canonical: SITE_ORIGIN + path, ...(pair ? { languages: { en: SITE_ORIGIN + pair[0], es: SITE_ORIGIN + pair[1], ...(pair[0].endsWith("csv-import-preflight-checker") || pair[0].endsWith("exif-gps-privacy-checker") ? { "x-default": SITE_ORIGIN + pair[0] } : {}) } } : {}) };
}
