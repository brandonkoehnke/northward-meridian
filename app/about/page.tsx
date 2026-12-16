import { localeAlternates } from "@/lib/locales";
import type { Metadata } from "next";
import Link from "next/link";

const seoTitle =
  "About Northward Meridian – Founder & Methodology";

const seoDescription =
  "Meet founder Brandon Koehnke and learn how Northward Meridian researches, develops and tests practical decision tools.";

export const metadata: Metadata = {
  title: seoTitle,
  description: seoDescription,
  alternates: localeAlternates("/about"),
  openGraph: {
    type: "website",
    title: seoTitle,
    description: seoDescription,
    url: "https://www.northwardmeridian.com/about",
    siteName: "Northward Meridian", locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: seoTitle,
    description: seoDescription,
  },
};

const identity = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://www.northwardmeridian.com/#organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com", founder: { "@id": "https://www.northwardmeridian.com/about#founder" } },
    { "@type": "Person", "@id": "https://www.northwardmeridian.com/about#founder", name: "Brandon Koehnke", url: "https://www.northwardmeridian.com/about#founder", jobTitle: "Founder", description: "Background in automated systems engineering; bachelor’s degrees in mechanical engineering and electrical engineering from Messiah University and an MBA in Organizational Leadership from Eastern University.", alumniOf: [{ "@type": "CollegeOrUniversity", name: "Messiah University" }, { "@type": "CollegeOrUniversity", name: "Eastern University" }] }
  ]
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(identity) }} />
      <section className="mx-auto max-w-4xl px-6 py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
          About Northward Meridian
        </p>

        <h1 className="mt-6 text-5xl font-bold tracking-tight md:text-6xl">
          Helping people make better decisions.
        </h1>

        <p className="mt-8 text-xl leading-9 text-[var(--muted)]">
          Northward Meridian exists to help people navigate complex decisions
          with practical guidance, thoughtful research, and interactive
          decision tools.
        </p>

        <section className="mt-20 space-y-8 text-lg leading-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Our philosophy
            </h2>

            <p className="mt-4">
              Most people don&apos;t need more information—they need better
              frameworks for making decisions. Northward Meridian is built
              around that idea.
            </p>

            <p className="mt-4">
              Every guide is designed to answer a specific decision, present
              the available options fairly, explain the important tradeoffs,
              and provide a practical recommendation supported by evidence.
            </p>
          </div>

          <div id="founder" className="scroll-mt-24">
            <h2 className="text-2xl font-semibold tracking-tight">Meet the Founder</h2>
            <p className="mt-4">
              I&apos;m Brandon Koehnke, the founder of Northward Meridian.
              I have bachelor&apos;s degrees in mechanical engineering and
              electrical engineering from Messiah University and an MBA in
              Organizational Leadership from Eastern University. My professional
              background is in automated systems engineering.
            </p>

            <p className="mt-4">
              I&apos;ve always enjoyed figuring out how things work and finding
              better ways to solve problems. Whether I&apos;m working through
              a technical problem, comparing purchases or making financial
              decisions, I often find myself researching the details and
              running the numbers before making a decision.
            </p>

            <p className="mt-4">
              I started Northward Meridian because I wanted to make that
              information more accessible. Many of the tools on this site
              grew out of questions I had myself or problems I thought
              could be easier to solve.
            </p>

            <p className="mt-4">
              My goal is to provide practical, straightforward resources
              that help people make decisions with greater confidence.
            </p>
          </div>

          <div id="methodology" className="scroll-mt-24">
            <h2 className="text-2xl font-semibold tracking-tight">
              Our methodology
            </h2>

            <p className="mt-4">
              Northward Meridian combines careful research, structured
              analysis, and practical decision frameworks to produce guides
              that are clear, balanced, and actionable.
            </p>
            <p className="mt-4">Northward Meridian is the responsible publisher. We prioritize primary documentation where available and develop tools around explicit decision models. We separate documented rules, user-entered assumptions and estimates. For material revisions we update the guide date and review the sources and affected model behavior.</p>
            <p className="mt-4">
              We take care to ensure our tools and guides are accurate,
              reliable and grounded in credible sources. Our calculations
              are tested against representative scenarios, and we explain
              the assumptions and limitations that may affect your results.
            </p>

            <p className="mt-4">
              Because individual circumstances vary, our tools are designed
              to support informed decisions rather than guarantee specific
              outcomes. We encourage readers to verify important details
              with the relevant official sources, agreements or manufacturer
              documentation.
            </p>

            <p className="mt-4">
              Our resources provide general information and are not a
              substitute for individualized financial, legal or engineering
              advice. See our{" "}
              <a
                href="/terms"
                className="font-semibold text-[var(--accent)] underline underline-offset-2"
              >
                Terms of Use
              </a>{" "}
              for additional information.
            </p>
            <p className="mt-4">If you find an error, please <Link className="font-semibold text-[var(--accent)] underline" href="/contact">contact us</Link> with the guide and a non-sensitive example. Do not send private files or personal account details.</p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              What you&apos;ll find here
            </h2>

            <ul className="mt-6 space-y-3">
              <li>• Decision guides for everyday and professional choices</li>
              <li>• Practical frameworks for evaluating tradeoffs</li>
              <li>• Interactive calculators, diagnostic checkers, and file-processing tools</li>
              <li>• Transparent sourcing and original analysis</li>
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Our commitment
            </h2>

            <p className="mt-4">
              Northward Meridian is committed to publishing guides that
              respect your time. We aim to provide recommendations early,
              explain the reasoning clearly, acknowledge uncertainty when it
              exists, and help you move forward with confidence.
            </p>
          </div>
        </section>
      </section>
    </main>
  );
}