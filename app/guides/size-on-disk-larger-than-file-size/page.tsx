import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import AllocationComparison from "./AllocationComparison";

const slug = "size-on-disk-larger-than-file-size";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "Size on Disk vs File Size — Allocation Unit Calculator";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [{"id": "allocation-comparison", "label": "Interactive tool"}, {"id": "why", "label": "Why the numbers differ"}, {"id": "inputs", "label": "Measure your actual file sizes"}, {"id": "math", "label": "Calculate the difference"}, {"id": "interpret", "label": "Decide what to change"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <AllocationComparison />
    <GuideSection id="why" eyebrow="Why the numbers differ" title="A file can occupy more space than the number of bytes it contains.">
      <p>An allocation unit, or cluster, is a group of disk sectors used to allocate file data. In a simple whole-cluster file system, a 1-byte file requires one data cluster, and a file one byte larger than a cluster requires two. The unused portion of the final allocated cluster is often called slack. This effect is more noticeable with many small files than with a few large ones.</p>
      <p>The Microsoft exFAT specification describes the cluster heap and allocation bitmap. This model assumes ordinary, fully allocated file data in whole clusters. Actual size-on-disk values can differ with file-system metadata, resident data, compression, sparse files, deduplication, snapshots and filesystem-specific reporting. A large difference is not by itself proof of corruption or duplicate files.</p>
    </GuideSection>
    <GuideSection id="inputs" eyebrow="Measure your actual file sizes" title="Round each file, not the entire folder total.">
      <p>In Windows, use the logical Size field in file properties rather than Size on disk or a rounded KB value. Alternatively select the files in the tool; it reads only the browser-provided sizes. Select a representative sample if the folder exceeds 5,000 files, or run multiple disjoint batches and add their totals. The checker cannot automatically detect the target volume format or allocation unit.</p>
      <p>For a mounted Windows volume, an administrator or available file-system tools may report allocation unit size. A read-only PowerShell query such as Get-Volume may show AllocationUnitSize depending on the system and volume. Verify the reported unit with your device or operating system documentation. Do not open a formatting dialog and apply changes to learn the current setting.</p>
    </GuideSection>
    <GuideSection id="math" eyebrow="Calculate the difference" title="Two folders with the same logical size can occupy very different space.">
      <p>For each nonempty file, divide its exact byte size by the allocation unit size, round up to a whole cluster, and multiply back by the unit size. A zero-byte file is modeled as zero allocated data bytes; it still has directory or other metadata. Add the individually rounded values and subtract logical bytes to estimate slack.</p>
      <p>Example: files of 1, 4,096, 4,097 and 0 bytes total 8,194 bytes. With 4,096-byte clusters the modeled allocation is 4,096 + 4,096 + 8,192 + 0 = 16,384 bytes. With 131,072-byte clusters it is 393,216 bytes. The latter uses 376,832 additional data bytes for the same content. A single 8,194-byte file would not round the same way.</p>
      <p>Use exact byte units. 4 KiB equals 4,096 bytes; 128 KiB equals 131,072 bytes. Do not substitute decimal KB values or average file size for exact measurements when comparing a mixed folder.</p>
    </GuideSection>
    <GuideSection id="interpret" eyebrow="Decide what to change" title="The smallest allocation unit is not automatically the best setting.">
      <p>If modeled slack explains much of the observed difference, consider whether the destination uses a suitable format for your workload. Compatibility, individual file-size limits, device support, performance and metadata overhead are separate issues. The allocation unit options are mathematical scenarios, not a statement that your operating system or device supports all sizes.</p>
      <p>If the estimates do not explain the difference, compare the same set of files at both locations, check for hidden files and verify whether the two systems count allocated or shared storage differently. The separate Northward Meridian FAT32 and folder backup guides address per-file limits and file-inventory comparisons.</p>
      <p>Changing allocation unit size often requires formatting. Formatting can erase data. Make and verify an independent backup first, check device compatibility and avoid altering the only copy. The checker does not format, move or modify files.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Verify source and destination formats and allocation unit sizes.", "Select the same representative files or enter exact individual byte counts.", "Compare estimated allocation and slack for the two units.", "Account for filesystem metadata and features before explaining any residual difference.", "Verify backups before changing format or allocation size."]} />
    <KeyTakeaways id="takeaways" items={["Round each file independently to its cluster size.", "Many small files can create substantial slack.", "Zero-byte files still have metadata even though modeled data allocation is zero.", "This is a read-only data-allocation estimate, not actual disk usage or a format recommendation."]} />
    <Sources id="sources" sources={[{"title": "exFAT file system specification", "publisher": "Microsoft Learn", "href": "https://learn.microsoft.com/en-us/windows/win32/fileio/exfat-specification"}, {"title": "File system functionality comparison", "publisher": "Microsoft Learn", "href": "https://learn.microsoft.com/en-us/windows/win32/fileio/filesystem-functionality-comparison/"}, {"title": "Get-Volume reference", "publisher": "Microsoft Learn", "href": "https://learn.microsoft.com/en-us/powershell/module/storage/get-volume"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
