import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import TimeOfUseComparison from "./TimeOfUseComparison";

const slug = "time-of-use-electricity-rate-plan-comparison";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "Time-of-Use Electricity Plan — Three-Period Cost and Load Shift Calculator";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [{"id": "time-of-use-comparison", "label": "Interactive tool"}, {"id": "periods", "label": "Use the actual rate periods"}, {"id": "math", "label": "Compare the three energy charges"}, {"id": "limits", "label": "Verify feasibility and seasonality"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <TimeOfUseComparison />
    <GuideSection id="periods" eyebrow="Use the actual rate periods" title="Energy use in each window matters more than the number of hours.">
      <p>Utilities can have different rates by season, time of day and day of week. Southern California Edison’s time-of-use plans illustrate combinations of peak, mid-peak and cheaper periods, as well as credits and daily charges. Use the tariff that applies to your meter, not the example prices on this page.</p>
      <p>Download or inspect the utility’s interval usage for a representative billing period. Assign kWh to the proposed plan’s actual price bands. If it has only two bands, enter zero kWh for the unused third band. Use the same total usage for the flat and TOU scenarios. Include applicable delivery and supply components without double-counting them.</p>
    </GuideSection>
    <GuideSection id="math" eyebrow="Compare the three energy charges" title="Hold total energy and billing period constant.">
      <p>For a flat price, multiply total kWh by the rate and add fixed charges. For TOU, multiply each period’s kWh by its rate, sum the three charges and add fixed charges. Example: 300 kWh peak at $0.35, 200 mid at $0.20 and 500 off-peak at $0.10 produces $195 in energy charges. With $15 fixed, the total is $210. A flat rate of $0.20 on the same 1,000 kWh plus $10 costs $210.</p>
      <p>Moving 100 kWh from the peak band to the off-peak band saves 100 × ($0.35 − $0.10) = $25, lowering the hypothetical TOU bill to $185. If the TOU bill is higher before shifting, divide that cost gap by the peak-to-off-peak rate difference to find the minimum equal-cost shift, provided there is enough peak usage.</p>
    </GuideSection>
    <GuideSection id="limits" eyebrow="Verify feasibility and seasonality" title="Avoid changing essential loads solely to match a modeled bill.">
      <p>This model assumes three constant energy rates and fixed charges for a single billing period. Demand charges, solar export credits, baseline allocations, minimum bills, taxes, seasonal rates and tiering can materially change results. Use a utility’s own comparison tool where available, especially when those provisions apply.</p>
      <p>A shift means the same energy consumed in a different period; it is not a reduction in total usage. Choose realistic nonessential loads and maintain comfort, safety, equipment requirements and household schedules. Repeat the comparison across representative seasons before changing plans.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Get the full proposed tariff and billing period.", "Use measured kWh by proposed price band.", "Include comparable fixed charges and assess omitted provisions.", "Model only feasible load shifting."]} />
    <KeyTakeaways id="takeaways" items={["Compare the same total kWh.", "Moving usage saves the rate difference times shifted kWh.", "The utility’s actual bill may include additional provisions."]} />
    <Sources id="sources" sources={[{"title": "Residential time-of-use plans", "publisher": "Southern California Edison", "href": "https://www.sce.com/save-money/rates-financing/residential-rate-plans/time-of-use-plans"}, {"title": "Rate plan comparison tool", "publisher": "Southern California Edison", "href": "https://www.sce.com/save-money/rates-financing/rate-plan-comparison-tool"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
