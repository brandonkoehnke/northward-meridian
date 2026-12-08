import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import AndroidTransferChecker from "./AndroidTransferChecker";

const slug = "android-phone-charges-but-no-usb-file-transfer";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "Android Charges but No USB File Transfer — Windows Checker";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [{"id": "android-transfer-checker", "label": "Interactive tool"}, {"id": "mode", "label": "Start with the USB connection mode"}, {"id": "isolate", "label": "Isolate one variable at a time"}, {"id": "next", "label": "Choose a supported alternative"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <AndroidTransferChecker />
    <GuideSection id="mode" eyebrow="Start with the USB connection mode" title="Power and file transfer are separate capabilities.">
      <p>Google’s Android help directs users to unlock the phone, connect it using USB, tap the USB charging notification and select File transfer. On a supported Windows computer, this can open a file transfer window. A locked device or charge-only mode can prevent browsing even when charging succeeds. Menu labels differ by Android version and manufacturer.</p>
      <p>If the file transfer option is missing, do not assume that changing a developer option is required. Try a known data-capable cable connected directly to the computer, without a hub or dock, and unlock the phone again. Some USB cables carry power but do not support file transfer.</p>
    </GuideSection>
    <GuideSection id="isolate" eyebrow="Isolate one variable at a time" title="Use known-good data equipment, not connector appearance.">
      <p>If possible, verify that the replacement cable transfers files with another compatible device. Test a second direct port. To distinguish device-side from host-side problems, try the same phone and data cable with a second trusted computer, and a known-working device on the original computer. A working combination narrows the problem; it does not prove a specific component failure.</p>
      <p>Restart the phone and computer and install supported OS updates if appropriate. Use Windows device settings or manufacturer support for an unresolved detection issue. Do not install drivers from unverified sources, disable security features or connect to a computer you do not trust.</p>
    </GuideSection>
    <GuideSection id="next" eyebrow="Choose a supported alternative" title="Preserve your files and use trusted transfer methods.">
      <p>If File transfer is selected and Windows sees the phone but a particular file fails, check the actual error, destination free space, permissions and file size. For a general transfer failure, use a trusted supported wireless or cloud transfer method if permitted. Confirm copies before deleting originals.</p>
      <p>The checker cannot detect your cable capabilities or diagnose hardware from charging alone. It produces next steps based on observed outcomes.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Unlock the phone and check USB mode.", "Use a known data-capable cable and direct port.", "Compare with another trusted computer or device.", "Use supported manufacturer guidance if the problem persists."]} />
    <KeyTakeaways id="takeaways" items={["Charging does not prove USB data connectivity.", "Choose File transfer when supported.", "Avoid untrusted drivers and security workarounds."]} />
    <Sources id="sources" sources={[{"title": "Transfer files between your computer and Android device", "publisher": "Google Android Help", "href": "https://support.google.com/android/answer/9064445"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
