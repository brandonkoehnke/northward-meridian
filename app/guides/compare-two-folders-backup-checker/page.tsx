import type { Metadata } from "next";
import Link from "next/link";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import FolderBackupChecker from "./FolderBackupChecker";
const slug = "compare-two-folders-backup-checker";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Guide not found: ${slug}`); return found; })();
const canonicalUrl = `https://www.northwardmeridian.com${guide.href}`;
const seoTitle = "Compare Two Folders Online – Free Folder Comparison Tool";
const seoDescription = "Compare two folders online to find missing, extra, or different files. Verify file contents with SHA-256. Free, private, and no uploads required.";
export const metadata: Metadata = { title: seoTitle, description: seoDescription, alternates: { canonical: canonicalUrl }, openGraph: { type: "article", title: seoTitle, description: seoDescription, url: canonicalUrl, siteName: "Northward Meridian", publishedTime: "2026-12-01", modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: seoDescription } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: seoDescription, datePublished: "2026-12-01", dateModified: guide.lastModified, mainEntityOfPage: canonicalUrl, author: { "@type": "Organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com/about" }, publisher: { "@type": "Organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com" } };
const sections = [{ id: "quick-answer", label: "Quick answer" }, { id: "folder-checker", label: "Folder checker" }, { id: "results", label: "Understand results" }, { id: "limits", label: "Backup limitations" }, { id: "checklist", label: "Checklist" }, { id: "takeaways", label: "Key takeaways" }] as const;
export default function FolderGuide() {
    return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
        <GuideSection id="quick-answer" eyebrow="Quick Answer" title="Compare relative paths first, then file contents."><p>Matching folder sizes do not prove that every file copied correctly. Select the original and its copy, then compare file paths and sizes. For stronger evidence, verify equal-size file pairs using SHA-256.</p></GuideSection>
        <FolderBackupChecker />
        <GuideSection id="results" eyebrow="Understand Results" title="A matching size is not a matching file."><p>Different sizes establish a difference. Equal sizes alone do not establish equality. SHA-256 compares the bytes of each readable pair; matching hashes provide strong evidence of matching contents. Modification dates are not proof of a change.</p><p>A missing path may indicate a renamed or moved file. Preserve different versions until you know which is intended. Extra backup files may be useful historical copies.</p><p>For an independent Windows check, PowerShell Get-FileHash can calculate SHA-256 for individual files.</p></GuideSection>
        <GuideSection id="limits" eyebrow="Backup Limitations" title="A matching copy is not proof of a complete backup."><p>Finish copying before scanning. Make cloud placeholders available offline and avoid editing files during verification. The browser may not expose every file or filesystem feature. A matching pair can contain the same damage, and two folders may reside on the same physical device.</p><p>For Google Takeout archives before extraction, use our <Link href="/guides/extract-multiple-google-takeout-zip-files" className="underline text-[var(--accent)]">archive checker</Link>. Learn why <Link href="/guides/do-i-need-cloud-backup-if-i-use-onedrive-icloud-google-drive" className="underline text-[var(--accent)]">cloud sync and backup differ</Link>.</p></GuideSection>
        <DecisionChecklist id="checklist" title="Before relying on a copy" items={["Finish copying and choose equivalent folders.", "Review missing, different and unreadable files.", "Verify matching file contents where needed.", "Open representative files and retain independent backups."]} />
        <KeyTakeaways id="takeaways" items={["Equal sizes do not prove identical contents.", "Matching SHA-256 hashes provide strong evidence of matching bytes.", "Extra files may be intentional.", "Do not delete originals based solely on a folder comparison."]} />
        <Sources sources={[{ title: "Get-FileHash", publisher: "Microsoft Learn", href: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash" }, { title: "HTMLInputElement: webkitdirectory", publisher: "MDN", href: "https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/webkitdirectory" }]} />
        <RelatedDecisions currentSlug={slug} /></GuideLayout>;
}
