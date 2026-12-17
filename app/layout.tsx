import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import AnalyticsTransport from "./components/AnalyticsTransport";
import AnalyticsPreference from "./components/AnalyticsPreference";

import "./globals.css";
import DocumentHtml from "./components/DocumentHtml";
import Footer from "./components/Footer";
import Navigation from "./components/Navigation";
import GuideAnalytics from "./components/GuideAnalytics";
import { ToolLibraryProvider, ToolVisitControls, type LibraryEntry } from "./components/ToolLibrary";
import { guides } from "@/lib/guides";
import { type GuideAnalyticsContext } from "@/lib/analytics";

const analyticsInventory: GuideAnalyticsContext[] = guides.filter(g => g.published).map(g => ({
  slug: g.slug, href: g.href, locale: g.locale,
  ...(g.tool ? { tool: { anchor: g.tool.anchor, type: g.tool.type } } : {}),
}));

const libraryInventory: LibraryEntry[] = guides.filter(g => g.published && g.tool).map(g => ({slug: g.slug, href: g.href, locale: g.locale, name: g.tool!.name}));

const publicAnalyticsRoutes = guides.filter(g => g.published).map(g => ({ href: g.href, title: g.title, locale: g.locale, category: g.category }));

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.northwardmeridian.com"),
  title: "Northward Meridian",
  description:
    "Free calculators, practical online tools, and research-backed decision guides that help you make informed decisions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  return (
    <DocumentHtml>
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-white text-zinc-900 antialiased`}
      >
        <ToolLibraryProvider inventory={libraryInventory}>
          <div className="flex min-h-screen flex-col">
            <Navigation />
            <AnalyticsPreference notice />
            <ToolVisitControls inventory={libraryInventory} />

            <div className="flex-1">{children}</div>

            <Footer />
          </div>

        </ToolLibraryProvider>

        <GuideAnalytics inventory={analyticsInventory} />
        <Suspense fallback={null}>
          <AnalyticsTransport inventory={publicAnalyticsRoutes} id={gaMeasurementId} approved={process.env.NEXT_PUBLIC_NM_ANALYTICS_READY === "1"} />
        </Suspense>
      </body>
    </DocumentHtml>
  );
}