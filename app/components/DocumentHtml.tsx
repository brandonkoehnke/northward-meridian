"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { localeForPath } from "@/lib/locales";

/** Keep one shared root layout; pathname is available on initial static render and navigation. */
export default function DocumentHtml({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return <html lang={localeForPath(pathname)}>{children}</html>;
}
