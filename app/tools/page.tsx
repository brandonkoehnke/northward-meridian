import { localeAlternates } from "@/lib/locales";
import type { Metadata } from "next";
import Link from "next/link";
import { guides } from "@/lib/guides";
import type { GuideSummary, GuideTool } from "@/lib/guides";
import ToolsDirectory from "./ToolsDirectory";
import { tasksForSlug } from "@/lib/tool-discovery";

const title = "Free Online Tools & Calculators | Northward Meridian";
const description = "Explore free online calculators, file and photo tools, and troubleshooting checkers. Compare costs, check backups, inspect photo dates, and solve everyday problems.";
const url = "https://www.northwardmeridian.com/tools";
export const metadata: Metadata = {
  title, description, alternates: localeAlternates("/tools"),
  openGraph: { type: "website", title, description, url, siteName: "Northward Meridian", locale: "en_US" },
  twitter: { card: "summary", title, description },
};

const available = guides.filter((g): g is GuideSummary & { tool: GuideTool } =>
  g.published && g.locale === "en" && Boolean(g.tool));
const groups = [
  { id: "file-photo", title: "File & photo tools", description: "Inspect local files and photos, and use practical browser-based planners.", tools: available.filter(g => g.tool.type === "utility") },
  { id: "calculators", title: "Calculators", description: "Compare costs, savings, compensation, and other tradeoffs.", tools: available.filter(g => g.tool.type === "calculator") },
  { id: "checkers", title: "Decision & troubleshooting checkers", description: "Work through a problem or evaluate your options with guided inputs.", tools: available.filter(g => g.tool.type === "decision-check") },
];

export default function ToolsPage() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">Tools</p>
        <h1 className="mt-6 max-w-4xl text-4xl font-bold tracking-tight md:text-6xl">Free online tools and calculators.</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-[var(--muted)]">Compare costs, troubleshoot technology, and check your files. Each tool includes practical guidance to help you understand the results.</p>
        <p className="mt-3 text-sm text-[var(--muted)]">Tools in English. <Link href="/es/herramientas" lang="es" className="font-semibold text-[var(--accent)] underline">Herramientas en español</Link></p>
        <ToolsDirectory groups={groups.map(group => ({ ...group, tools: group.tools.map(guide => ({ slug: guide.slug, taskIds: tasksForSlug(guide.slug), name: guide.tool.name, category: guide.category, description: guide.tool.description ?? guide.description, searchText: [guide.title, guide.description, ...guide.tags].join(" "), href: `${guide.href}#${guide.tool.anchor}` })) }))} />
        <p className="mt-16 border-t border-[var(--border)] pt-8 text-[var(--muted)]">Prefer to read the research first? <Link href="/guides" className="font-semibold text-[var(--accent)] underline">Browse all decision guides.</Link></p>
      </div>
    </main>
  );
}
