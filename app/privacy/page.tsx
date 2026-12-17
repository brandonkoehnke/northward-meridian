import { localizedMetadata } from "@/lib/locale-metadata";
import Link from "next/link";
import AnalyticsPreference from "../components/AnalyticsPreference";

export const metadata = localizedMetadata("/privacy", "Privacy Policy | Northward Meridian", "Learn how Northward Meridian handles optional analytics, browser-local data, and privacy preferences.");

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <section className="mx-auto max-w-4xl px-6 py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
          Privacy Policy
        </p>

        <h1 className="mt-6 text-5xl font-bold tracking-tight">
          Your privacy matters.
        </h1>

        <p className="mt-8 text-xl leading-9 text-[var(--muted)]">
          Northward Meridian is committed to respecting your privacy and being transparent
          about the information we collect.
        </p>

        <p className="mt-4 text-sm text-[var(--muted)]">Last updated: December 17, 2026.</p>
        <div className="mt-16 space-y-12">

          <section>
            <h2 className="text-2xl font-semibold">Information We Collect</h2>

            <p className="mt-4 leading-8 text-[var(--muted)]">
              If you accept optional analytics, Northward Meridian may collect usage information such as page
              views, browser type, device information, and general geographic
              region through Google Analytics. Analytics can use cookies or other identifiers;
              this information is not necessarily anonymous. We use it to understand which
              guides and tools are useful.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold">Interactive Tools and Analytics</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">
              Our custom guide events report fixed actions (for example, starting a tool,
              displaying a result, successfully copying or exporting a result, resetting,
              or following a related guide) and the public guide identifier, language and tool type.
              They do not include entered financial figures, selected answers, calculated results,
              file names, paths, file contents or clipboard contents. The local file tools process
              selected files in the browser. Analytics does not need those files to measure use.
              A guide visit or displayed result does not prove a problem was solved.
            </p>
            <p className="mt-4 leading-8 text-[var(--muted)]">Google Analytics also processes ordinary web usage data according to <a className="font-semibold text-[var(--accent)] underline" href="https://policies.google.com/privacy" rel="noopener noreferrer" target="_blank">Google&apos;s Privacy Policy</a>. You can use browser privacy controls or the <a className="font-semibold text-[var(--accent)] underline" href="https://tools.google.com/dlpage/gaoptout" rel="noopener noreferrer" target="_blank">Google Analytics opt-out add-on</a> to limit collection. Preview and local deployments do not load the production analytics tag. Site-controlled pageviews and guide events use known public paths without query strings or fragments; the provider has its own processing and settings. Shareable example links contain only fixed, public scenario identifiers. They do not include your entered values; unrecognized query parameters block site-controlled analytics for that document.</p>
            <p className="mt-4 leading-8 text-[var(--muted)]">Optional analytics is off by default. The Google tag is not loaded until you accept analytics in this browser and site configuration permits it. Advertising storage, advertising user data and advertising personalization consent remain denied. You may decline without losing access to any guide or tool. Preferences use browser-local storage and are not an account or a consent record on our server.</p>
            <div id="analytics-preferences" className="scroll-mt-28"><AnalyticsPreference language="en" /></div>
            <p id="analytics-preferences-es" className="mt-4 scroll-mt-28"><Link href="/es/privacidad#analytics-preferences" lang="es" className="font-semibold text-[var(--accent)] underline">Política de privacidad en español</Link></p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">Local tool library</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">When you save a tool, we store its public identifier in this browser. Recent-tool history is off by default; if you enable it, the browser remembers up to 12 recently visited tool guides across both languages. Search terms, tool inputs, results, filenames and file contents are not stored by this feature. These preferences are not sent by the library to analytics or to our server. You can clear saved tools or history, or disable history, in the local library settings on the <Link href="/tools" className="font-semibold text-[var(--accent)] underline">tool directory</Link>. This is separate from analytics consent and ordinary pageview measurement.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">Cookies</h2>

            <p className="mt-4 leading-8 text-[var(--muted)]">
              Northward Meridian uses browser-local storage to remember optional analytics preferences and some tool settings. If you accept analytics, Google may set analytics cookies. Withdrawal stops future site-controlled measurement but does not delete previously collected data or necessarily remove existing cookies; browser controls can clear them.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold">Advertising</h2>

            <p className="mt-4 leading-8 text-[var(--muted)]">
              Northward Meridian may display advertising in the future. Advertising
              partners may use cookies or similar technologies to deliver and
              measure advertisements in accordance with their own privacy
              policies.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold">Email</h2>

            <p className="mt-4 leading-8 text-[var(--muted)]">
              If you contact Northward Meridian by email, your message and contact
              information will only be used to respond to your inquiry.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold">Third-Party Services</h2>

            <p className="mt-4 leading-8 text-[var(--muted)]">
              Northward Meridian may use third-party services such as analytics,
              advertising, hosting, or email providers. These services may
              process information according to their own privacy policies.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold">Policy Updates</h2>

            <p className="mt-4 leading-8 text-[var(--muted)]">
              This Privacy Policy may be updated periodically. Changes will be
              reflected on this page.
            </p>
            <p className="mt-4 leading-8 text-[var(--muted)]">For questions about this policy, <Link href="/contact" className="font-semibold text-[var(--accent)] underline">contact us</Link>.</p>
          </section>

        </div>
      </section>
    </main>
  );
}