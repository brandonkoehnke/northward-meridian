import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import { InformationCard } from "@/app/components/article/GuidePrimitives";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import TakeoutMatchAudit from "./TakeoutMatchAudit";

const slug = "google-takeout-json-files-not-matching-photos";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "Google Takeout JSON Files Not Matching Photos? Match Audit";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [
  { id: "takeout-match-audit", label: "Interactive audit" },
  { id: "meaning", label: "What the JSON files contain" },
  { id: "patterns", label: "Filename patterns" },
  { id: "parts", label: "Missing or split archive parts" },
  { id: "interpret", label: "Interpret your audit" },
  { id: "limits", label: "What the audit does not do" },
  { id: "checklist", label: "Decision checklist" },
  { id: "takeaways", label: "Key takeaways" },
  { id: "sources", label: "Sources" },
 ] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <TakeoutMatchAudit />
    <GuideSection id="meaning" eyebrow="What Takeout exports" title="A sidecar is additional metadata, not another copy of the photo.">
      <p>Google explains that the operating system may assign a new file timestamp when you download photos or videos, while original embedded metadata is retained. Additional Google Photos information can be supplied separately in JSON. That is why a recently extracted photo can have an old capture date, a new file date, and a separate sidecar.</p>
      <p>Start with the <a className="font-semibold text-[var(--accent)] underline" href="https://support.google.com/photos/answer/3024190?hl=en">official Google export guidance</a>. If you only need to inspect a specific JPEG and a candidate sidecar, use our <a className="font-semibold text-[var(--accent)] underline" href="/guides/photo-date-checker">photo date checker</a>. This audit answers a different question: which selected files could pair with which metadata records?</p>
    </GuideSection>
    <GuideSection id="patterns" eyebrow="Observed naming" title="Why matching the entire filename is not always enough.">
      <p>Takeout naming has varied across exports. These examples are observed patterns reported by import-tool maintainers and users, not an official naming specification. Do not rename every JSON file using a single rule.</p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2"><InformationCard title="Legacy name"><p className="[overflow-wrap:anywhere]"><code>IMG_001.jpg</code> may accompany <code>IMG_001.jpg.json</code>.</p></InformationCard><InformationCard title="Supplemental metadata"><p className="[overflow-wrap:anywhere]"><code>IMG_001.jpg.supplemental-metadata.json</code> can accompany <code>IMG_001.jpg</code>.</p></InformationCard><InformationCard title="Duplicate numbering"><p className="[overflow-wrap:anywhere]"><code>IMG_001(2).jpg</code> may accompany <code>IMG_001.jpg.supplemental-metadata(2).json</code>. The position of the index matters.</p></InformationCard><InformationCard title="Shortened sidecar names"><p>Long names may be shortened. A readable JSON title can suggest a candidate, but cannot prove that a similarly named media file is the correct one.</p></InformationCard></div>
      <p>Do not assume the JSON timestamp, filename date, or file modification date must agree. The original capture instant, local timezone and subsequent edits are separate issues. The audit does not verify the embedded timestamp or the image content.</p>
    </GuideSection>
    <GuideSection id="parts" eyebrow="Before pairing" title="Keep the original export parts and preserve their provenance.">
      <p>Download all expected archive parts and extract copies into separate folders until you know whether shared paths are safe to combine. A repeated relative path across two ZIP files is not proof that the underlying photos are identical. Do not overwrite an earlier file just because the next extraction asks you to replace it.</p>
      <p>Our <a className="font-semibold text-[var(--accent)] underline" href="/guides/extract-multiple-google-takeout-zip-files">Takeout ZIP inventory checker</a> can screen for missing archive numbers and potential path conflicts before extraction. Then add extracted selections from the same export to this audit. Keep different export dates or different accounts in separate audits.</p>
      <p>Folder selection preserves relative paths where the browser provides them. Loose file selection supplies names but no directory evidence. Cross-selection candidates need manual review even when there is only one apparent filename match.</p>
    </GuideSection>
    <GuideSection id="interpret" eyebrow="Read the results" title="A candidate is not a verified match.">
      <div className="space-y-4"><InformationCard title="Filename and title candidate"><p>A supported sidecar filename pattern and the parsed JSON title agree. The tool found a single media candidate in the same selected folder or loose selection. Check that the actual file is the intended asset.</p></InformationCard><InformationCard title="Title-only or cross-folder candidate"><p>Review the provenance, the original archive listing and the capture date. A title alone can repeat. A candidate outside the original folder or selection is not automatically a match.</p></InformationCard><InformationCard title="Ambiguous or conflicting"><p>More than one possible media file or sidecar may be involved, or a recognized filename disagrees with the JSON title. Do not choose a winner by the newest filesystem date.</p></InformationCard><InformationCard title="Unmatched or skipped"><p>The selection may be incomplete, an extension or naming variant unsupported, or the JSON may be an album record, malformed or too large. Media without a unique candidate does not necessarily lack capture metadata.</p></InformationCard></div>
    </GuideSection>
    <GuideSection id="limits" eyebrow="Scope and next steps" title="Use a non-destructive audit before a repair tool.">
      <p>The tool reads names and relative paths and parses a limited title and timestamp shape from JSON. It does not read image or video contents, hash files, authenticate capture times, write EXIF, deduplicate your library or extract ZIP files. It recognizes common media extensions and selected observed naming patterns, not every edited copy, legacy filename, motion-photo companion or naming collision.</p>
      <p>For a large library, work in bounded groups with the relevant parts together. The audit is limited to 5,000 files, 256 KiB per JSON, and 32 MiB of JSON reads per run. Download the local report for review; it contains filenames and paths. Preserve the original archive and test any metadata repair on copies first.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Keep the original Takeout archives and confirm all expected parts are available.", "Avoid merging folders when an extractor reports conflicting paths.", "Add related extracted folders from the same export and inspect the candidate categories.", "Check representative files and their dates before importing or repairing copies.", "Retain ambiguous and unmatched files; do not use this audit as a deletion list."]} />
    <KeyTakeaways id="takeaways" items={["Takeout sidecar names may differ from media names or be truncated.", "A JSON title and filename pattern are evidence, not identity verification.", "Preserve selection provenance and inspect cross-folder candidates manually.", "The audit never changes media or writes metadata."]} />
    <Sources id="sources" sources={[
      { title: "How to download your Google data — metadata and export notes", publisher: "Google Photos Help", href: "https://support.google.com/photos/answer/3024190?hl=en" },
      { title: "Reported duplicate-index sidecar naming mismatch", publisher: "Immich project issue tracker (observed examples)", href: "https://github.com/immich-app/immich/issues/30319" },
      { title: "Reported repeated paths across Takeout series", publisher: "immich-go project issue tracker (observed examples)", href: "https://github.com/simulot/immich-go/issues/1473" },
      { title: "HTMLInputElement: webkitdirectory", publisher: "MDN Web Docs", href: "https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/webkitdirectory" },
    ]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
