import type { Metadata } from "next";
import Link from "next/link";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import TakeoutArchiveChecker from "./TakeoutArchiveChecker";
const slug = "extract-multiple-google-takeout-zip-files";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Guide not found: ${slug}`); return found; })();
const canonicalUrl = `https://www.northwardmeridian.com${guide.href}`;
const seoTitle =
  "Extract Google Takeout ZIP Files + Free Archive Checker";

const seoDescription =
  "Extract multiple Google Takeout ZIP files without overwriting photos. Use our free, private checker to flag missing archive parts and potential conflicts.";

export const metadata: Metadata = {
  title: seoTitle,
  description: seoDescription,
  alternates: {
    canonical: canonicalUrl,
  },
  openGraph: {
    type: "article",
    title: seoTitle,
    description: seoDescription,
    url: canonicalUrl,
    siteName: "Northward Meridian",
    publishedTime: "2026-12-01",
    modifiedTime: guide.lastModified,
  },
  twitter: {
    card: "summary",
    title: seoTitle,
    description: seoDescription,
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: guide.title,
  description: seoDescription,
  datePublished: "2026-12-01",
  dateModified: guide.lastModified,
  mainEntityOfPage: canonicalUrl,
  author: {
    "@type": "Organization",
    name: "Northward Meridian",
    url: "https://www.northwardmeridian.com/about",
  },
  publisher: {
    "@type": "Organization",
    name: "Northward Meridian",
    url: "https://www.northwardmeridian.com",
  },
};
const sections = [{ id: "quick-answer", label: "Quick answer" }, { id: "archive-checker", label: "Archive checker" }, { id: "extract", label: "Extract separately" }, { id: "conflicts", label: "Resolve overlapping paths" }, { id: "verify", label: "Verify your backup" }, { id: "checklist", label: "Checklist" }, { id: "takeaways", label: "Key takeaways" }] as const;
export default function TakeoutExtractionGuide() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideSection id="quick-answer" eyebrow="Quick Answer" title="Extract each archive into its own folder first.">
      <p>Google Takeout can divide large exports into multiple archives. Download every archive listed for the same export. Do not assume that the first ZIP contains the entire library, or that the archives are interchangeable.</p>
      <p>Keep the ZIP files unchanged. Extract into separate folders and inspect conflicts before combining anything. If Windows asks whether to replace a file, cancel the merge rather than choosing Replace All or Skip All.</p>
    </GuideSection>
    <TakeoutArchiveChecker />
    <GuideSection id="extract" eyebrow="Windows Workflow" title="Keep each downloaded part separate.">
      <p>Compare your downloads with the archive list in Google Takeout. Check available disk space for the archives, extracted files and any additional working copy. A compressed download size is not a reliable estimate of the space required after extraction.</p>
      <p>In File Explorer, right-click each ZIP and choose Extract All. Choose a new, empty destination for each archive, such as part-001 and part-002. Do not extract directly into your existing photo library. If extraction fails, retain the original archive and investigate the error before proceeding.</p>
      <p>Repeated Takeout or Google Photos folder names are not by themselves a conflict. The concern is two file entries that would occupy the same destination path.</p>
    </GuideSection>
    <GuideSection id="conflicts" eyebrow="Before Combining" title="Same filename does not necessarily mean same photo.">
      <p>Compare the full relative path, not just the filename. Different photos can share a name. If two entries have the same destination path, preserve both in their separate folders until you can compare their contents. Different sizes or stored CRC values are useful warning signs, but matching values are not proof of identical content.</p>
      <p>For stronger duplicate verification, compare extracted file hashes using a trusted local tool. Even identical media files can have different associated metadata or album context. Do not automatically discard either copy or rename metadata independently of its associated media.</p>
      <p>Keep JSON files while organizing the export. See our <Link className="underline text-[var(--accent)]" href="/guides/which-google-takeout-files-can-i-delete">Google Takeout file retention guide</Link> before deciding whether any files are unnecessary.</p>
    </GuideSection>
    <GuideSection id="verify" eyebrow="Backup Verification" title="A successful extraction is not proof of a complete backup.">
      <p>Compare the downloaded archive list against the export listing, check for extraction errors, and open a sample of photos and videos from different dates and folders. Keep the original archives and a separate verified backup before deleting anything from Google Photos.</p>
      <p>The checker reads directory metadata only. It does not decompress files, validate their contents, detect every Windows naming conflict, or verify that every original photo was exported. Unsupported archive formats and unusually large directories may require a desktop archive utility instead.</p>
      <p>If the extracted photos appear to have new dates, see our <Link className="underline text-[var(--accent)]" href="/guides/why-do-my-photos-show-todays-date">photo date troubleshooting guide</Link> before changing metadata.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" title="Before combining your Takeout archives" items={["Compare all downloads with the original export list.", "Keep the original ZIP archives unchanged.", "Extract each archive into a separate empty folder.", "Investigate overlapping paths before merging.", "Retain JSON metadata and verify sample media files.", "Keep a separate verified backup before deleting originals."]} />
    <KeyTakeaways id="takeaways" items={["Multiple ZIP archives can belong to one Google Takeout export.", "Extract separately to avoid accidental overwrites.", "A matching filename, size or CRC is not definitive proof of identical content.", "An inventory scan cannot establish that your original library is complete."]} />
    <Sources sources={[{ title: "How to download your Google data", publisher: "Google Account Help", href: "https://support.google.com/accounts/answer/3024190?hl=en" }, { title: "Zip and unzip files", publisher: "Microsoft Support", href: "https://support.microsoft.com/en-us/windows/zip-and-unzip-files-8d28fa72-f2f9-712f-67df-f80cf89fd4e5" }]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
