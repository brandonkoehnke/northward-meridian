import type { Metadata } from "next";
import Link from "next/link";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import FileChecksumChecker from "./FileChecksumChecker";

const slug = "verify-sha256-checksum";
const guide = (() => {
  const found = getGuideBySlug(slug);
  if (!found) throw new Error(`Guide not found: ${slug}`);
  return found;
})();
const canonicalUrl = `https://www.northwardmeridian.com${guide.href}`;
const seoTitle = "Free SHA-256 Checksum Checker – Verify File Hash Online";
const seoDescription = "Calculate a file’s SHA-256 checksum and compare it with a trusted published hash. Free local file verification in your browser, with no file uploads.";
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
const sections = [{"id": "quick-answer", "label": "Quick answer"}, {"id": "checksum-checker", "label": "File Checksum Checker"}, {"id": "reference", "label": "Find the reference"}, {"id": "results", "label": "Interpret the result"}, {"id": "independent", "label": "Independent check"}, {"id": "checklist", "label": "Checklist"}, {"id": "takeaways", "label": "Key takeaways"}] as const;

export default function GuidePage() {
  return (
    <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
      <GuideSection id="quick-answer" eyebrow="Quick Answer" title={"Calculate the hash and compare it with the publisher’s value."}>
        <p>A SHA-256 checksum is a 64-character hexadecimal digest of a file’s contents. Download the intended release from a trusted source, obtain its reference checksum, and use the checker below to compare. A filename or download size is not a substitute for checking the bytes.</p>
      </GuideSection>
      <FileChecksumChecker />
      <GuideSection id="reference" eyebrow="Find the reference" title={"Verify the exact release and architecture."}>
        <p>Use the checksum provided through an official, trusted publisher channel. Confirm the version, architecture, edition and filename; a checksum for an ARM image will not generally match the x64 image. If a publisher supplies a SHA256SUMS list, select the digest beside your exact file rather than pasting the entire list.</p>
        <p>Some projects also publish signed checksum manifests. Ubuntu provides a worked example of verifying the signature and then comparing its ISO checksum. The browser checker here does not verify signatures; follow the project’s instructions to authenticate the reference.</p>
        <p>If the publisher only provides MD5 or SHA-1, do not paste it into a SHA-256 field. Those are different algorithms. Ask for a trusted SHA-256 value if stronger verification is needed.</p>
      </GuideSection>
      <GuideSection id="results" eyebrow="Interpret the result" title={"A match answers a narrower question than “Is this safe?”"}>
        <p>When the calculated and supplied SHA-256 match, the selected file is consistent with that digest. When they differ, the selected bytes do not match: a damaged download, wrong release, wrong reference or altered file are possible explanations. Do not install a mismatched download. Recheck the reference and obtain a fresh file from a trusted source.</p>
        <p>A matching digest from an untrusted site does not establish who created the file. A malicious file can have a matching checksum supplied by its distributor. Use digital signatures, trusted distribution channels and appropriate security checks separately.</p>
        <p>If no reference checksum is available, calculating one is still useful for comparing your own copies later, but does not verify the publisher’s release.</p>
      </GuideSection>
      <GuideSection id="independent" eyebrow="Independent check" title={"Compare with Windows PowerShell or a trusted local utility."}>
        <p>On Windows, run the following command with the path to your downloaded file. PowerShell defaults to SHA-256 for Get-FileHash; the command specifies it explicitly to avoid ambiguity.</p>
        <pre className="overflow-x-auto rounded-xl border border-[var(--border)] bg-white p-4 text-sm"><code>Get-FileHash -LiteralPath &quot;C:\Downloads\example.iso&quot; -Algorithm SHA256</code></pre>
        <p>Compare the returned Hash value against the trusted reference. The online checker accepts a bare 64-character digest and ignores case and leading or trailing whitespace.</p>
        <p>For multiple files copied between folders, use our <Link className="font-semibold text-[var(--accent)] underline" href="/guides/compare-two-folders-backup-checker">folder comparison tool</Link>. For repeated files within a collection, use the <Link className="font-semibold text-[var(--accent)] underline" href="/guides/find-duplicate-files-different-names">duplicate file finder</Link>.</p>
      </GuideSection>
      <DecisionChecklist id="checklist" title="Before taking the next step" items={["Obtain the file and its reference checksum from trusted sources.", "Confirm the exact release, architecture and checksum algorithm.", "Calculate SHA-256 and compare all 64 hexadecimal characters.", "Investigate mismatches and follow signature-verification instructions where available."]} />
      <KeyTakeaways id="takeaways" items={["A hash reflects file contents, not the filename.", "A SHA-256 mismatch means the compared digests differ.", "A match alone is not a digital signature or malware scan.", "This checker reads the selected file locally, in chunks."]} />
      <Sources sources={[{"title": "Get-FileHash", "publisher": "Microsoft Learn", "href": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash"}, {"title": "How to verify your Ubuntu download", "publisher": "Ubuntu", "href": "https://ubuntu.com/tutorials/how-to-verify-ubuntu"}]} />
      <RelatedDecisions currentSlug={slug} />
    </GuideLayout>
  );
}
