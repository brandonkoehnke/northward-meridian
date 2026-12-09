import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";

import "./globals.css";
import Footer from "./components/Footer";
import Navigation from "./components/Navigation";
import GuideAnalytics from "./components/GuideAnalytics";
import { guides } from "@/lib/guides";
import { PRODUCTION_ORIGIN, type GuideAnalyticsContext } from "@/lib/analytics";

const analyticsInventory: GuideAnalyticsContext[] = guides.filter(g => g.published).map(g => ({
  slug: g.slug, href: g.href, locale: g.locale,
  ...(g.tool ? { tool: { anchor: g.tool.anchor, type: g.tool.type } } : {}),
}));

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
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-white text-zinc-900 antialiased`}
      >
        <div className="flex min-h-screen flex-col">
          <Navigation />

          <div className="flex-1">{children}</div>

          <Footer />
        </div>

        <GuideAnalytics inventory={analyticsInventory} />
        {gaMeasurementId && /^G-[A-Z0-9]+$/.test(gaMeasurementId) ? (
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              if (window.location.origin === ${JSON.stringify(PRODUCTION_ORIGIN)}) {
                window.dataLayer = window.dataLayer || [];
                window.gtag = function(){window.dataLayer.push(arguments);};
                window.gtag('js', new Date());
                window.gtag('config', ${JSON.stringify(gaMeasurementId)}, {
                  allow_google_signals: false,
                  allow_ad_personalization_signals: false
                });
                const tag = document.createElement('script');
                tag.async = true;
                tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ${JSON.stringify(gaMeasurementId)};
                document.head.appendChild(tag);
              }
            `}
          </Script>
        ) : null}
      </body>
    </html>
  );
}