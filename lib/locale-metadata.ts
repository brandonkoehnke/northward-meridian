import type { Metadata } from "next";
import { localeAlternates, localeForPath, SITE_ORIGIN } from "./locales.ts";

export function localizedMetadata(path: string, title: string, description: string): Metadata {
  const spanish = localeForPath(path) === "es";
  return {
    title, description, alternates: localeAlternates(path),
    openGraph: { type: "website", title, description, url: SITE_ORIGIN + path, siteName: "Northward Meridian", locale: spanish ? "es_US" : "en_US" },
    twitter: { card: "summary", title, description },
  };
}
