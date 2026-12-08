import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import ZipPathChecker from "./ZipPathChecker";

const slug = "windows-zip-destination-path-too-long";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "Windows ZIP Destination Path Too Long — Path Length Checker";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [{"id": "zip-path-checker", "label": "Interactive tool"}, {"id": "limit", "label": "What the limit counts"}, {"id": "destination", "label": "Choose the actual extraction root"}, {"id": "scan", "label": "Screen the archive without extracting it"}, {"id": "next", "label": "Choose the next step"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <ZipPathChecker />
    <GuideSection id="limit" eyebrow="What the limit counts" title="A short file name can still be inside an overlong path.">
      <p>Microsoft documents the traditional MAX_PATH value of 260 characters, including the invisible terminating null. This checker uses a conservative screen of at most 259 visible UTF-16 code units for an ordinary drive-letter file path. Count the drive prefix, every directory component, separators and file extension. Supplementary Unicode characters such as many emoji use two UTF-16 code units.</p>
      <p>An individual component limit is a separate condition, commonly 255 units on Windows volumes. A long-path-aware application can exceed the legacy limit under appropriate conditions, while another application or shell operation may still impose it or a shorter limit. A passing screen is not a guarantee of compatibility.</p>
    </GuideSection>
    <GuideSection id="destination" eyebrow="Choose the actual extraction root" title="Count the folder that the extraction program will actually create.">
      <p>If your extractor writes relative archive paths under C:\Users\Example\Downloads\Archive, include that entire destination, including any additional archive-name directory the program creates. Compare it with a deliberately shorter existing or planned destination such as C:\Extract. The tool accepts ordinary absolute drive-letter roots only; network shares and device paths require separate analysis.</p>
      <p>Example: a 255-unit relative file name under C:\A forms a 260-unit visible path including the separator. It exceeds the 259-unit screen. Under C:\ the same file name has a 258-unit visible path, but it still needs to meet volume and application component constraints. Shortening the destination cannot fix a too-long individual name.</p>
    </GuideSection>
    <GuideSection id="scan" eyebrow="Screen the archive without extracting it" title="Use directory metadata or a manual list of relative paths.">
      <p>Select one ZIP file to read the central-directory entries locally. The reader supports single-volume ZIP and ZIP64 within a 200,000-entry and 32 MiB directory limit, and decodes UTF-8 names. It does not decompress or verify file contents. Some legacy encodings, split archives or malformed archives are unsupported. A scan failure is not a clean bill of health; use a verified archive listing or another trusted tool.</p>
      <p>Alternatively paste one relative file path per line, up to 5,000 lines. Do not paste complete absolute file paths in this field. The checker screens common invalid characters, traversal-like components, reserved names and trailing dots/spaces as unsupported, and reports long components separately. It is not a comprehensive archive-safety or Windows name validator and does not check case collisions, symlinks or all volume-specific rules. Directory-only ZIP entries are not counted.</p>
      <p>Long path counts are per file entry; the same entry can appear in both destination counts and the component count. Unsupported paths are excluded from the length results and reported separately. The first flagged examples are limited to ten; the counts include all supported entries in the selection.</p>
    </GuideSection>
    <GuideSection id="next" eyebrow="Choose the next step" title="Shorten the destination first; do not weaken security settings to force extraction.">
      <p>If the shorter root reduces the number of long paths, use a new short destination that you control and verify enough free space. If long components remain or paths are unsupported, inspect the archive with a trusted tool and obtain a corrected archive or supported file names. Keep the original archive until the extracted contents are verified.</p>
      <p>Microsoft explains that long-path support depends on both OS configuration and application opt-in. Enabling a system setting alone does not guarantee an extractor or Explorer will accept a path. Do not change organizational policies, registry settings or security controls based solely on an extraction error. Use an approved application if the archive needs long-path support.</p>
      <p>An archive can also fail due to an invalid name, missing permissions, damage, unsupported encoding, free space or malicious entries. Only extract archives you trust, into a separate appropriate destination. Verify the extracted files before deleting the source.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use the exact extraction folder including any automatic subfolder.", "Compare an ordinary shorter Windows destination.", "Review unsupported paths, long components and total length counts separately.", "Verify the archive, destination permissions and free space.", "Keep the original until the extracted contents are verified."]} />
    <KeyTakeaways id="takeaways" items={["The traditional 260-unit MAX_PATH includes a terminating null.", "The root prefix contributes to the final path length.", "Shortening the root cannot resolve every invalid name or component limit.", "The tool reads directory metadata only and does not establish safe extraction."]} />
    <Sources id="sources" sources={[{"title": "Maximum path length limitation", "publisher": "Microsoft Learn", "href": "https://learn.microsoft.com/en-us/windows/win32/fileio/maximum-file-path-limitation"}, {"title": "Naming files, paths, and namespaces", "publisher": "Microsoft Learn", "href": "https://learn.microsoft.com/en-us/windows/win32/fileio/naming-a-file"}, {"title": "Windows: file name or destination path too long", "publisher": "Cornell University IT", "href": "https://it.cornell.edu/shared-file/windows-file-name-or-destination-path-you-specified-not-valid-or-too-long"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
