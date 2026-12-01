import type { Metadata } from "next";
import Link from "next/link";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import DuplicateFileFinder from "./DuplicateFileFinder";

const slug = "find-duplicate-files-different-names";
const guide = (() => {
  const found = getGuideBySlug(slug);
  if (!found) throw new Error(`Guide not found: ${slug}`);
  return found;
})();
const canonicalUrl = `https://www.northwardmeridian.com${guide.href}`;
const seoTitle = "Find Duplicate Files with Different Names – Free Tool";
const seoDescription = "Find duplicate files with different names by comparing file contents, not filenames. Scan a folder locally with a free SHA-256 duplicate finder. No uploads.";
export const metadata: Metadata = {
  title: seoTitle,
  description: seoDescription,
  alternates: { canonical: canonicalUrl },
  openGraph: { type: "article", title: seoTitle, description: seoDescription, url: canonicalUrl, siteName: "Northward Meridian", publishedTime: "2026-12-01", modifiedTime: guide.lastModified },
  twitter: { card: "summary", title: seoTitle, description: seoDescription },
};
const structuredData = {
  "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: seoDescription,
  datePublished: "2026-12-01", dateModified: guide.lastModified, mainEntityOfPage: canonicalUrl,
  author: { "@type": "Organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com/about" },
  publisher: { "@type": "Organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com" },
};
const sections = [{"id": "quick-answer", "label": "Quick answer"}, {"id": "duplicate-finder", "label": "Duplicate File Finder"}, {"id": "how-it-works", "label": "How it works"}, {"id": "review", "label": "Review matches"}, {"id": "limits", "label": "Limits"}, {"id": "checklist", "label": "Checklist"}, {"id": "takeaways", "label": "Key takeaways"}] as const;

export default function GuidePage() {
  return (
    <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
      <GuideSection id="quick-answer" eyebrow="Quick Answer" title={"Identical content can have different filenames."}>
        <p>A renamed copy of a file usually retains the same bytes. Comparing filenames alone can miss it; comparing only sizes can confuse unrelated files. Choose a folder or files below to group equal-size candidates by SHA-256. The checker reads files without changing them.</p>
      </GuideSection>
      <DuplicateFileFinder />
      <GuideSection id="how-it-works" eyebrow="How it works" title={"Compare content, not just names."}>
        <p>The checker first groups accessible files by byte size. Files with a size that occurs only once cannot have an exact duplicate in that selected set. It then reads the full contents of equal-size candidates in bounded chunks, calculates SHA-256, and groups files with matching size and hash. A match provides strong evidence of equal contents; it is not a separate byte-by-byte comparison.</p>
        <p>For example, a 3-byte file named report.txt and a renamed copy named report-old.txt can match. Another 3-byte file with different text should not match. The original file names, paths and dates are not inputs to SHA-256. Even empty files can form a matching group.</p>
        <p>Two photos of the same scene may not match if one was resized, re-encoded, edited or has different embedded metadata. This is an exact-content review, not an image similarity detector.</p>
      </GuideSection>
      <GuideSection id="review" eyebrow="Review matches" title={"Check why each copy exists before cleanup."}>
        <p>Review full paths, not only filenames. A copy may be required in an album, an independent backup, an application directory or a shared project. Two media files with matching bytes may also have different JSON sidecars or album associations.</p>
        <p>The reported logical extra size is the sum of all but one file per matching group. It is not guaranteed free disk space: hard links, deduplication, compression, snapshots and cloud storage may change the physical storage impact. The report does not tell you which copy to keep.</p>
        <p>If you are comparing two complete folder trees instead of finding repeated content within one set, use the <Link className="font-semibold text-[var(--accent)] underline" href="/guides/compare-two-folders-backup-checker">folder comparison tool</Link>. For Google Photos exports, consult <Link className="font-semibold text-[var(--accent)] underline" href="/guides/which-google-takeout-files-can-i-delete">the Takeout file retention guide</Link> before removing media or sidecars.</p>
      </GuideSection>
      <GuideSection id="limits" eyebrow="Limits" title={"An incomplete scan cannot rule out duplicates."}>
        <p>Select at most 20,000 accessible files. If the scan reports unreadable candidates, resolve those failures and scan again. A cancelled scan has no completed report. Files of unique size are excluded without reading their contents.</p>
        <p>Browser folder selection may omit inaccessible items, empty directories or filesystem details. It does not establish physical file identity, detect all changes made during scanning or inspect unselected locations. Complete copying or syncing before running the scan. Make cloud placeholders available offline.</p>
        <p>The downloaded report includes private paths and should be stored or shared carefully. The tool performs no deletion, moving, renaming or uploads. Keep independent backups and verify that retained copies are accessible before making changes.</p>
      </GuideSection>
      <DecisionChecklist id="checklist" title="Before taking the next step" items={["Finish copying and select the relevant folder or files.", "Review groups and any unreadable candidates.", "Confirm paths, associated metadata and why each copy exists.", "Retain independent backups before any cleanup."]} />
      <KeyTakeaways id="takeaways" items={["Different names can identify files with the same contents.", "Equal size is a screening step, not proof of equality.", "Matching SHA-256 and size are strong evidence of matching bytes.", "Do not automatically delete files based on the report."]} />
      <Sources sources={[{"title": "Get-FileHash: content-based hashes", "publisher": "Microsoft Learn", "href": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash"}, {"title": "HTMLInputElement: webkitdirectory", "publisher": "MDN", "href": "https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/webkitdirectory"}]} />
      <RelatedDecisions currentSlug={slug} />
    </GuideLayout>
  );
}
