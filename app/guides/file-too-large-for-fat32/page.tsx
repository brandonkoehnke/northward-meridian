import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import { InformationCard } from "@/app/components/article/GuidePrimitives";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import Fat32SizeChecker from "./Fat32SizeChecker";

const slug = "file-too-large-for-fat32";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "File Too Large for FAT32? Exact File Size Checker";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [
  { id: "fat32-size-checker", label: "Interactive tool" },
  { id: "limit", label: "The exact limit" },
  { id: "check", label: "Check the format and file size" },
  { id: "options", label: "Compatible alternatives" },
  { id: "examples", label: "Worked examples" },
  { id: "checklist", label: "Decision checklist" },
  { id: "takeaways", label: "Key takeaways" },
  { id: "sources", label: "Sources" },
] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <Fat32SizeChecker />
    <GuideSection id="limit" eyebrow="Why copying fails" title="Free capacity and maximum individual file size are separate limits.">
      <p>A FAT32 volume can hold many files whose combined size exceeds 4 GiB, but any one file is limited to 2³² − 1 bytes, or 4,294,967,295 bytes. Microsoft&apos;s <a className="font-semibold text-[var(--accent)] underline" href="https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-fsa/4e3695bd-7574-4f24-a223-b4679c065b63">file-system protocol documentation</a> describes this upper bound. Its <a className="font-semibold text-[var(--accent)] underline" href="https://learn.microsoft.com/en-us/windows/win32/fileio/filesystem-functionality-comparison/">file-system comparison</a> also lists the approximate FAT32 limit and larger limits for other formats.</p>
      <p>4 GB in decimal units is 4,000,000,000 bytes. 4 GiB is 4,294,967,296 bytes, one byte over the FAT32 limit. A rounded display of 4 GB does not tell you whether the file is too large; use the exact byte count.</p>
    </GuideSection>
    <GuideSection id="check" eyebrow="Before changing anything" title="Confirm the destination is actually FAT32.">
      <div className="space-y-4"><InformationCard title="Windows"><p>In File Explorer, open the destination drive properties and check the File system field. Check the file properties for Size in bytes, not Size on disk. Note the destination free bytes.</p></InformationCard>
        <InformationCard title="macOS"><p>Use Disk Utility to inspect the volume format or Finder Get Info. MS-DOS (FAT) can refer to a FAT format; confirm FAT32 rather than assume the label identifies it precisely. Apple lists ExFAT and MS-DOS (FAT) as Windows-compatible formats.</p></InformationCard>
        <InformationCard title="Browser checker"><p>Select files to use their sizes, or enter exact bytes manually. The checker does not access the destination drive, read file contents, or determine the real file system. Raw free-space sufficiency is necessary but does not account for allocation units, metadata or filesystem-specific limitations.</p></InformationCard></div>
    </GuideSection>
    <GuideSection id="options" eyebrow="Avoid data loss" title="Pick a format or workflow based on the device that must read the file.">
      <p>For a modern Windows/Mac data drive, exFAT is often a candidate for large files. NTFS is suitable for many Windows uses, but Mac write support and appliance support vary. Cameras, game consoles, televisions, car stereos and firmware-update devices may require a specific file system, partition layout or individual file size. Check the exact device manual before making changes.</p>
      <p>If the destination must remain FAT32, a supported archive-splitting workflow can create parts below the byte limit, provided the receiving software can reassemble them. Splitting a video or disk image into arbitrary pieces does not make those pieces independently playable or bootable. If possible, use a different compatible drive instead of modifying the original.</p>
      <p>Formatting erases the selected volume. <a className="font-semibold text-[var(--accent)] underline" href="https://support.apple.com/en-gb/guide/disk-utility/-dskutl1010/mac">Apple explicitly warns about this in its formatting instructions</a>. Make and verify a separate copy of all needed data before formatting; check that you have selected the correct drive. This checker does not format, convert or split files.</p>
    </GuideSection>
    <GuideSection id="examples" eyebrow="Exact bytes" title="One file may fail while several smaller files fit.">
      <div className="space-y-4"><InformationCard title="A 5,000,000,000-byte archive"><p>It exceeds the FAT32 per-file maximum by 705,032,705 bytes. The error can occur with 16 GB free.</p></InformationCard>
        <InformationCard title="Six billion bytes across several smaller files"><p>If the largest file is 3,000,000,000 bytes, each file fits the FAT32 per-file limit, although the destination still needs sufficient space for all files and filesystem overhead.</p></InformationCard>
        <InformationCard title="Exactly at the boundary"><p>4,294,967,295 bytes fits the per-file limit. 4,294,967,296 bytes does not. A successful size screen cannot guarantee a copy because other restrictions may apply.</p></InformationCard></div><p>When moving a backup, verify the copy separately using <a className="font-semibold text-[var(--accent)] underline" href="/guides/compare-two-folders-backup-checker">the folder comparison checker</a> or <a className="font-semibold text-[var(--accent)] underline" href="/guides/verify-sha256-checksum">a checksum</a> when an expected hash is available. A size screen alone is not a verification of file contents.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm the destination file system and device compatibility.", "Check exact bytes of the largest file and the total selection.", "Distinguish per-file limit from raw free space and filesystem overhead.", "Use a compatible alternate destination or supported splitting workflow.", "Verify another copy before any formatting or destructive operation."]} />
    <KeyTakeaways id="takeaways" items={["FAT32 maximum individual file size is 4 GiB minus one byte.", "Total file bytes and per-file bytes are separate checks.", "exFAT and NTFS can support larger files but device compatibility matters.", "The checker reads sizes only and cannot guarantee a successful copy."]} />
    <Sources id="sources" sources={[
      { title: "File system functionality comparison", publisher: "Microsoft Learn", href: "https://learn.microsoft.com/en-us/windows/win32/fileio/filesystem-functionality-comparison/" },
      { title: "MS-FSA product behavior — FAT32 limit", publisher: "Microsoft Learn", href: "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-fsa/4e3695bd-7574-4f24-a223-b4679c065b63" },
      { title: "File system formats available in Disk Utility", publisher: "Apple Support", href: "https://support.apple.com/guide/disk-utility/file-system-formats-dsku19ed921c/mac" },
      { title: "Format a disk for Windows computers", publisher: "Apple Support", href: "https://support.apple.com/en-gb/guide/disk-utility/-dskutl1010/mac" },
    ]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
