import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import AttachmentSizeChecker from "./AttachmentSizeChecker";

const slug = "email-attachment-smaller-than-message-size-limit";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "Email Attachment Size Limit — Base64 and MIME Overhead Checker";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [{"id": "attachment-size-checker", "label": "Interactive tool"}, {"id": "limit", "label": "Identify the applicable limit"}, {"id": "math", "label": "Estimate each attachment separately"}, {"id": "resolve", "label": "Use a conservative margin"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <AttachmentSizeChecker />
    <GuideSection id="limit" eyebrow="Identify the applicable limit" title="A server message limit is not always an attachment limit.">
      <p>Microsoft documents that message size can include headers, body, attachments, MIME encoding and conversion overhead. A receiving server, gateway or mail client may apply a different limit from the sender. Some providers publish raw attachment limits instead of total message limits. Do not apply this estimate to a raw-file limit without checking the definition.</p>
      <p>Enter the lowest known total-message limit in bytes and a reserve for message body, headers, MIME boundaries and other parts. MB can mean 1,000,000 bytes in decimal notation or 1,048,576 bytes for a MiB; use the actual documented value.</p>
    </GuideSection>
    <GuideSection id="math" eyebrow="Estimate each attachment separately" title="Base64 adds padding and line breaks.">
      <p>RFC 2045 defines Base64 in groups of three bytes encoded as four characters, with padding for the final group and lines of no more than 76 characters. This checker assumes lines of 76 characters, a CRLF after every nonempty line including the last, and separate encoding for each file. The encoded character count is 4 × ceiling(bytes ÷ 3); add 2 × ceiling(encoded characters ÷ 76).</p>
      <p>A 57-byte file encodes to 76 characters and 2 line-ending bytes, or 78 bytes before MIME headers. A separate 58-byte file encodes to 80 characters and 4 line-ending bytes, or 84. Together they require 162 modeled attachment bytes rather than encoding the combined 115 raw bytes as a single file. Actual implementations may use shorter lines or different encoding.</p>
    </GuideSection>
    <GuideSection id="resolve" eyebrow="Use a conservative margin" title="The calculated message size is an estimate, not a delivery promise.">
      <p>If the estimate exceeds the message limit, consider sharing a link through an approved file-sharing service or reducing attachment size while preserving necessary quality. For company files, follow data-handling policies and do not use an unauthorized transfer service. If the result is close to the limit, allow extra space or ask the administrator about the actual limit and encoding path.</p>
      <p>The local checker reads only file sizes, not names or contents. It does not construct or send an email, discover server policies or inspect actual MIME messages.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm whether the limit is raw attachment or total message size.", "Enter exact bytes and all attachments.", "Include a realistic message reserve.", "Follow approved sharing and security procedures."]} />
    <KeyTakeaways id="takeaways" items={["Base64 expansion is per attachment.", "The message limit can include more than attachment bytes.", "Actual mail transport and recipient limits may differ."]} />
    <Sources id="sources" sources={[{"title": "RFC 2045 section 6.8: Base64 encoding", "publisher": "RFC Editor", "href": "https://www.rfc-editor.org/rfc/rfc2045"}, {"title": "Message size limits in Exchange Online", "publisher": "Microsoft Learn", "href": "https://learn.microsoft.com/en-us/exchange/mail-flow-best-practices/message-size-limits-exchange-online"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
