import { localeAlternates } from "@/lib/locales";
import type { Metadata } from "next";
import Link from "next/link";
import { guides } from "@/lib/guides";
import { homepageToolSlugs } from "@/lib/tool-discovery";

const seoTitle =
  "Free Calculators & Online Tools | Northward Meridian";

const seoDescription =
  "Explore free calculators, online tools, and research-backed guides for technology, money, careers, vehicles, and home ownership. Make better decisions.";

export const metadata: Metadata = {
  title: seoTitle,
  description: seoDescription,
  alternates: localeAlternates("/"),
  openGraph: {
    type: "website",
    title: seoTitle,
    description: seoDescription,
    url: "https://www.northwardmeridian.com/",
    siteName: "Northward Meridian", locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: seoTitle,
    description: seoDescription,
  },
};

export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Hero */}
      <section className="mx-auto flex max-w-6xl flex-col items-center px-6 py-32 text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
          Northward Meridian
        </p>

        <h1 className="max-w-4xl text-5xl font-bold tracking-tight md:text-7xl">
          Navigate complex decisions with confidence.
        </h1>

        <p className="mt-8 max-w-2xl text-xl leading-9 text-[var(--muted)]">
          Research-backed decision guides and interactive tools that help you
          understand the tradeoffs, test your situation, and move forward with
          clarity.
        </p>

        <div className="mt-12 flex flex-wrap justify-center gap-4">
          <Link
            href="/guides"
            className="rounded-full bg-[var(--accent)] px-8 py-4 font-semibold text-white transition hover:bg-[var(--accent-hover)]"
          >
            Explore Guides
          </Link>

          <Link
            href="/tools"
            className="rounded-full bg-[var(--accent)] px-8 py-4 font-semibold text-white transition hover:bg-[var(--accent-hover)]"          >
            Explore Tools
          </Link>
        </div>
      </section>

      <section data-nm-home-tools className="mx-auto max-w-6xl px-6 pb-16" aria-labelledby="try-a-tool">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h2 id="try-a-tool" className="text-3xl font-semibold tracking-tight">Try a tool.</h2><p className="mt-3 text-[var(--muted)]">Check a file, photo, or technical detail directly in your browser.</p></div>
          <Link href="/tools" className="font-semibold text-[var(--accent)] underline focus-visible:outline-2">Browse all tools</Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {homepageToolSlugs.map(slug => {
            const guide = guides.find(g => g.slug === slug && g.published && g.locale === "en");
            if (!guide?.tool) return null;
            return <Link key={slug} data-nm-home-tool prefetch={false} href={`${guide.href}#${guide.tool.anchor}`} className="min-w-0 rounded-2xl border border-[var(--border)] bg-white p-5 hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"><h3 className="font-semibold [overflow-wrap:anywhere]">{guide.tool.name}</h3><p className="mt-2 text-sm leading-6 text-[var(--muted)]">{guide.tool.description ?? guide.description}</p><span className="mt-3 inline-block text-sm font-semibold text-[var(--accent)]">Open tool →</span></Link>;
          })}
        </div>
      </section>

      {/* Feature Cards */}
      <section className="mx-auto grid max-w-6xl gap-8 px-6 pb-32 md:grid-cols-3">
        <div className="flex flex-col rounded-2xl border border-[var(--border)] bg-white p-10">
          <div className="mb-6 flex items-center gap-3">
            <span className="h-px w-8 bg-[var(--accent)]"></span>

            <span className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">
              Guide
            </span>
          </div>

          <h2 className="mb-4 text-2xl font-semibold">
            Practical Guidance
          </h2>

          <p className="leading-8 text-[var(--muted)]">
            Clear explanations built around the decision you are trying to
            make, without unnecessary jargon or filler.
          </p>

          <div className="mt-auto pt-6">
            <Link
              href="/guides"
              className="text-sm font-semibold text-[var(--accent)] transition-colors hover:text-[var(--accent-hover)]"
            >
              Explore decision guides →
            </Link>
          </div>
        </div>

        <div className="flex flex-col rounded-2xl border border-[var(--border)] bg-white p-10">
          <div className="mb-6 flex items-center gap-3">
            <span className="h-px w-8 bg-[var(--accent)]"></span>

            <span className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">
              Research
            </span>
          </div>

          <h2 className="mb-4 text-2xl font-semibold">
            Research That Clarifies
          </h2>

          <p className="leading-8 text-[var(--muted)]">
            Carefully researched guidance focused on the facts, tradeoffs, and
            uncertainties that can change the decision.
          </p>

          <div className="mt-auto pt-6">
            <Link
              href="/about"
              className="text-sm font-semibold text-[var(--accent)] transition-colors hover:text-[var(--accent-hover)]"
            >
              Learn about our approach →
            </Link>
          </div>
        </div>

        <div className="flex flex-col rounded-2xl border border-[var(--border)] bg-white p-10">
          <div className="mb-6 flex items-center gap-3">
            <span className="h-px w-8 bg-[var(--accent)]"></span>

            <span className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">
              Tools
            </span>
          </div>

          <h2 className="mb-4 text-2xl font-semibold">
            Interactive Decision Tools
          </h2>

          <p className="leading-8 text-[var(--muted)]">
            Free calculators, diagnostic checkers, and practical online tools
            that help you test assumptions, solve problems, and apply the
            research to your own situation.
          </p>

          <div className="mt-auto pt-6">
            <Link
              href="/tools"
              className="text-sm font-semibold text-[var(--accent)] transition-colors hover:text-[var(--accent-hover)]"
            >
              Browse free online tools →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}