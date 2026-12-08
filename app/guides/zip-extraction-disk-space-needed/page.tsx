import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import ZipSpaceChecker from "./ZipSpaceChecker";

const slug = "zip-extraction-disk-space-needed";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "ZIP Extraction Disk Space Needed — Uncompressed Size Checker";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [{"id": "zip-space-checker", "label": "Interactive tool"}, {"id": "sizes", "label": "Distinguish compressed and extracted sizes"}, {"id": "free", "label": "Count only additional bytes"}, {"id": "interpret", "label": "Interpret the screening result"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <ZipSpaceChecker />
    <GuideSection id="sizes" eyebrow="Distinguish compressed and extracted sizes" title="The ZIP directory records declared uncompressed file sizes.">
      <p>The archive on disk contains compressed data plus metadata. ZIP central-directory entries include uncompressed sizes; those sizes can be read without inflating the payload. For supported ZIP and ZIP64 files, this tool reuses our local directory reader. It excludes explicit directory-only entries and counts each listed file independently, including duplicate paths. It does not validate compressed data or test the CRC.</p>
      <p>File data allocation can exceed logical bytes when individual files are rounded to allocation units. This tool optionally rounds each file to whole units, assumes zero data allocation for zero-byte files, and adds an independently entered reserve. Filesystem metadata, sparse files, compression and extractor behavior differ.</p>
    </GuideSection>
    <GuideSection id="free" eyebrow="Count only additional bytes" title="Do not subtract the archive twice.">
      <p>Use the destination drive’s current free bytes after accounting for files already on it. If the ZIP is already on that drive, its current allocation is already reflected in free space. If you must copy another archive to the destination before extracting, include that extra copy’s logical bytes; allow additional reserve for its allocation and for the extractor’s temporary files.</p>
      <p>For example, files of 1, 4,096 and 4,097 bytes total 8,194 logical bytes. On a simplified 4,096-byte allocation model they require 16,384 file-data bytes. With 2,000 extra archive bytes and a 10,000-byte reserve, the comparison needs 28,384 bytes of available space.</p>
    </GuideSection>
    <GuideSection id="interpret" eyebrow="Interpret the screening result" title="A positive margin is not clearance to extract.">
      <p>The reported total uses declared central-directory sizes, which may be inaccurate or malicious. A ZIP bomb, unsupported archive, unsafe path or damaged entry can defeat a simple space estimate. Do not extract untrusted archives based on this result. Check the origin, use appropriate security practices and ensure the extractor supports the format.</p>
      <p>A negative margin indicates the inputs exceed the available space in this simplified model. Consider a different destination with sufficient free space; do not delete original backups or archives merely because this checker shows an apparent margin.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use a trusted archive and the actual destination free bytes.", "Count the additional archive copy only if required.", "Use an appropriate allocation unit and reserve.", "Verify actual extraction and backup integrity separately."]} />
    <KeyTakeaways id="takeaways" items={["Compressed size differs from declared extracted size.", "The current free-space figure already reflects existing files.", "A directory estimate does not establish archive safety or integrity."]} />
    <Sources id="sources" sources={[{"title": "ZIP file format (PKWARE)", "publisher": "Library of Congress", "href": "https://www.loc.gov/preservation/digital/formats/fdd/fdd000354.shtml"}, {"title": "Zip and unzip files", "publisher": "Microsoft Support", "href": "https://support.microsoft.com/en-gb/windows/experience/storage-filemanagement/zip-and-unzip-files"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
