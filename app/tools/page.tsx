import type { Metadata } from "next";
import Link from "next/link";
import { guides } from "@/lib/guides";
import { toolAnchors } from "./toolAnchors";
import ToolsDirectory from "./ToolsDirectory";

const title = "Free Online Tools & Calculators | Northward Meridian";
const description = "Explore free online calculators, file and photo tools, and troubleshooting checkers. Compare costs, check backups, inspect photo dates, and solve everyday problems.";
const url = "https://www.northwardmeridian.com/tools";
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { type: "website", title, description, url, siteName: "Northward Meridian" },
  twitter: { card: "summary", title, description },
};

const fileSlugs = ["find-duplicate-files-different-names", "verify-sha256-checksum", "photo-date-checker", "compare-two-folders-backup-checker", "extract-multiple-google-takeout-zip-files"];
const available = guides.filter(g => g.published && g.locale === "en" && Object.prototype.hasOwnProperty.call(toolAnchors, g.slug));
const groups = [
  { id: "file-photo", title: "File & photo tools", description: "Inspect selected files locally in your browser without uploading them.", tools: fileSlugs.flatMap(slug => available.filter(g => g.slug === slug)) },
  { id: "calculators", title: "Calculators", description: "Compare costs, savings, compensation, and other tradeoffs.", tools: available.filter(g => !fileSlugs.includes(g.slug) && g.tool.type === "calculator") },
  { id: "checkers", title: "Decision & troubleshooting checkers", description: "Work through a problem or evaluate your options with guided inputs.", tools: available.filter(g => !fileSlugs.includes(g.slug) && g.tool.type === "decision-check") },
];

const shortDescriptions: Record<string, string> = {
  "photo-date-checker": "Find embedded JPEG capture dates and compare Google Takeout timestamps.",
  "compare-two-folders-backup-checker": "Find missing, extra or different files and verify matching contents with SHA-256.",
  "extract-multiple-google-takeout-zip-files": "Check ZIP archives for missing numbered parts and potential overwrite conflicts.",
  "how-much-raise-changing-jobs-worth-it": "Calculate the raise needed to offset changes in benefits, commuting and switching costs.",
  "is-gap-insurance-worth-it": "Estimate the gap between your vehicle value and remaining loan balance.",
  "how-much-is-working-from-home-worth": "Estimate the money and time you save by working remotely.",
};

export default function ToolsPage() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">Tools</p>
        <h1 className="mt-6 max-w-4xl text-4xl font-bold tracking-tight md:text-6xl">Free online tools and calculators.</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-[var(--muted)]">Compare costs, troubleshoot technology, and check your files. Each tool includes practical guidance to help you understand the results.</p>
        <ToolsDirectory groups={groups.map(group => ({ ...group, tools: group.tools.map(guide => ({ slug: guide.slug, name: guide.tool.name, category: guide.category, description: shortDescriptions[guide.slug] ?? guide.description, searchText: [guide.title, guide.description, ...guide.tags].join(" "), href: `${guide.href}#${toolAnchors[guide.slug]}` })) }))} />
        <p className="mt-16 border-t border-[var(--border)] pt-8 text-[var(--muted)]">Prefer to read the research first? <Link href="/guides" className="font-semibold text-[var(--accent)] underline">Browse all decision guides.</Link></p>
      </div>
    </main>
  );
}
