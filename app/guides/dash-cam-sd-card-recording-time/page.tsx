import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import DashCamRetention from "./DashCamRetention";

const slug = "dash-cam-sd-card-recording-time";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "Dash Cam SD Card Recording Time — Measured Clip Size Calculator";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [{"id": "dash-cam-retention", "label": "Interactive tool"}, {"id": "capacity", "label": "Identify space available for loop recording"}, {"id": "sample", "label": "Measure representative files"}, {"id": "interpret", "label": "Treat hours as recording time, not calendar time"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <DashCamRetention />
    <GuideSection id="capacity" eyebrow="Identify space available for loop recording" title="Card capacity is not always usable loop space.">
      <p>Dash cam manufacturers publish approximate retention by recording resolution and camera count. Nextbase notes that loop recording overwrites older footage and retention depends on card size, resolution and other factors. Protected events, parking footage, system files and reserved space may reduce the capacity available to the normal loop. Confirm your model’s supported capacity, endurance and speed requirements before buying a card.</p>
      <p>Enter usable loop-recording capacity for each option in decimal GB (1 GB = 1,000 MB). If you only know the labeled card size, allow for unavailable space; do not count protected storage as available. The calculator does not detect the card or format it.</p>
    </GuideSection>
    <GuideSection id="sample" eyebrow="Measure representative files" title="Sum all streams over the same recorded interval.">
      <p>Find a representative completed clip or several clips, including front, rear and other concurrent video streams if present. Enter total front MB and total other-stream MB for the same elapsed recording minutes. Do not add durations together when cameras record simultaneously. If the file properties report bytes, divide by 1,000,000 to get decimal MB.</p>
      <p>For example, front clips total 300 MB and rear clips 150 MB over three minutes. The combined recording rate is 150 MB/minute or 9 GB/hour. A 100 GB usable loop area holds about 11.11 hours; a 200 GB usable area holds about 22.22 hours. Twelve hours at this rate needs about 108 GB usable loop space.</p>
    </GuideSection>
    <GuideSection id="interpret" eyebrow="Treat hours as recording time, not calendar time" title="Retention varies with recording conditions.">
      <p>Variable bitrate can produce larger files in detailed or moving scenes. Repeat with different conditions, including a high-data sample, to see how retention changes. Calendar time depends on how often the camera records; parking mode, protected files and overwrite behavior can change the result. The calculator does not certify that the camera will keep a specific incident.</p>
      <p>Preserve important recordings promptly using the manufacturer’s instructions. Do not delete or format a card before making and verifying any needed backup. The model provides an estimated size requirement, not a recommendation to use an unsupported capacity.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm camera-supported card capacities and endurance.", "Measure representative simultaneous recording files.", "Use actual usable loop space, not protected space.", "Back up important footage before it is overwritten."]} />
    <KeyTakeaways id="takeaways" items={["Retention depends on measured data rate and available loop space.", "Count simultaneous streams without doubling elapsed time.", "No estimate guarantees retention of an incident."]} />
    <Sources id="sources" sources={[{"title": "Memory card recording time by camera configuration", "publisher": "Nextbase", "href": "https://nextbase.com/nextbase-memory-cards/"}, {"title": "How long does dash cam footage last?", "publisher": "Nextbase", "href": "https://nextbase.com/hub/how-long-does-dash-cam-footage-last-for/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
