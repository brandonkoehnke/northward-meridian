import type { Metadata } from "next";
import Link from "next/link";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import PhotoDateChecker from "./PhotoDateChecker";
const slug = "photo-date-checker";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Guide not found: ${slug}`); return found; })();
const canonicalUrl = `https://www.northwardmeridian.com${guide.href}`;
const seoTitle = "Photo Date Checker Online – Find When a Photo Was Taken";
const seoDescription = "Check when a photo was taken using JPEG EXIF dates and Google Takeout JSON metadata. Compare photo dates for free in your browser. No uploads required.";
export const metadata: Metadata = { title: seoTitle, description: seoDescription, alternates: { canonical: canonicalUrl }, openGraph: { type: "article", title: seoTitle, description: seoDescription, url: canonicalUrl, siteName: "Northward Meridian", publishedTime: "2026-12-01", modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: seoDescription } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: seoDescription, datePublished: "2026-12-01", dateModified: guide.lastModified, mainEntityOfPage: canonicalUrl, author: { "@type": "Organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com/about" }, publisher: { "@type": "Organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com" } };
const sections = [{id:"quick-answer",label:"Quick answer"},{id:"photo-date-tool",label:"Photo date checker"},{id:"results",label:"Understand dates"},{id:"takeout",label:"Google Takeout JSON"},{id:"checklist",label:"Checklist"},{id:"takeaways",label:"Key takeaways"}] as const;
export default function PhotoDateGuide() {
 return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
 <GuideSection id="quick-answer" eyebrow="Quick Answer" title="Look for the embedded capture date first."><p>A JPEG may retain an EXIF DateTimeOriginal field even when its file modification date is recent. Select a photo below to inspect supported date fields. An embedded date can be edited, so it is evidence rather than proof of when the image was captured.</p></GuideSection>
 <PhotoDateChecker />
 <GuideSection id="results" eyebrow="Understand Dates" title="Different dates describe different events."><p>DateTimeOriginal records a capture date; DateTimeDigitized records digitization; the EXIF modification date describes a change to image metadata or data. The browser-reported file modification date is separate. EXIF timestamps may not include a time zone. Compare any recorded offset before interpreting differences with UTC timestamps.</p><p>If no capture date appears, the checker cannot reconstruct it. See our <Link href="/guides/why-do-my-photos-show-todays-date" className="underline text-[var(--accent)]">photo date troubleshooting guide</Link> for other places to look.</p></GuideSection>
 <GuideSection id="takeout" eyebrow="Google Takeout" title="A JSON sidecar may preserve a separate library date."><p>Google Takeout can export additional photo information in JSON files. Select the associated sidecar to inspect its recorded photoTakenTime and creationTime timestamps, when present. Confirm the association yourself; similar filenames or matching titles are not definitive. A library date may have been manually adjusted.</p><p>Keep both files unchanged. See <Link href="/guides/which-google-takeout-files-can-i-delete" className="underline text-[var(--accent)]">which Takeout files to retain</Link> before cleaning up an export.</p></GuideSection>
 <DecisionChecklist id="checklist" title="Before changing photo dates" items={["Keep an unchanged copy of the photo and its sidecar.","Check the embedded capture date and any time-zone offset.","Confirm the JSON belongs to the photo.","Compare against the original library or other reliable records."]}/>
 <KeyTakeaways id="takeaways" items={["File modification time is not necessarily capture time.","Embedded dates and library dates can differ.","Missing metadata does not establish the original capture date.","This checker reads supported fields without editing files."]}/>
 <Sources sources={[{title:"Exif standard",publisher:"CIPA",href:"https://www.cipa.jp/e/std/std-sec.html"},{title:"How to download your Google data",publisher:"Google Account Help",href:"https://support.google.com/accounts/answer/3024190?hl=en"},{title:"File: lastModified property",publisher:"MDN",href:"https://developer.mozilla.org/en-US/docs/Web/API/File/lastModified"}]}/>
 <RelatedDecisions currentSlug={slug}/></GuideLayout>;
}
