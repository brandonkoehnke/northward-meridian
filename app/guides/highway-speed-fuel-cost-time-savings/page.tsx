import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import { InformationCard } from "@/app/components/article/GuidePrimitives";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import HighwaySpeedComparison from "./HighwaySpeedComparison";

const slug = "highway-speed-fuel-cost-time-savings";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "Highway Speed vs Fuel Cost and Time Savings Calculator";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [
  { id: "highway-speed-comparison", label: "Interactive tool" },
  { id: "safety", label: "Start with legal speeds" },
  { id: "segment", label: "Choose the segment" },
  { id: "fuel", label: "Use measured MPG" },
  { id: "examples", label: "Worked example" },
  { id: "checklist", label: "Decision checklist" },
  { id: "takeaways", label: "Key takeaways" },
  { id: "sources", label: "Sources" },
] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <HighwaySpeedComparison />
    <GuideSection id="safety" eyebrow="Planning only" title="This is a fuel-and-time estimate, not a target driving speed.">
      <p>Choose two speeds permitted for your vehicle and road, both appropriate for traffic, visibility and weather. Never use the calculation to justify speeding or driving too fast for conditions. The <a className="font-semibold text-[var(--accent)] underline" href="https://www.nhtsa.gov/risky-driving/speeding">National Highway Traffic Safety Administration</a> explains that speed increases danger even when the posted limit is too high for the conditions.</p>
      <p>Do not operate this tool while driving. Use trip data after parking. Avoid impeding traffic and comply with applicable minimum speeds; an entered maximum does not guarantee legality or safety.</p>
    </GuideSection>
    <GuideSection id="segment" eyebrow="Time assumptions" title="Changing speed on ten miles cannot save time on the entire trip.">
      <p>Only enter the distance where the two cruising assumptions apply. Include equal time for slower roads, traffic or rest stops in the other-minutes field if you want an illustrative total time. That shared time does not change the theoretical time savings, and its fuel costs are outside the calculation.</p>
      <p>At constant speed, travel time in hours is distance divided by speed. Subtract the higher-speed time from the lower-speed time to get the theoretical savings. Congestion, acceleration, intersections and stops can reduce or erase those savings. Do not use whole-trip average speed as a cruise speed.</p>
    </GuideSection>
    <GuideSection id="fuel" eyebrow="Fuel model" title="Fuel economy does not change by a universal amount per mph.">
      <p>The federal <a className="font-semibold text-[var(--accent)] underline" href="https://www.fueleconomy.gov/feg/driveHabits.jsp">fuel economy guidance</a> describes how mileage generally deteriorates at higher highway speeds, but the exact relationship depends on the vehicle and conditions. Load, wind, temperature, terrain, tires, powertrain and traffic change the result. This tool uses your MPG assumptions instead of fitting a generic curve.</p>
      <p>For each scenario, gallons = segment miles ÷ US MPG; fuel cost = gallons × dollars per US gallon. The difference in fuel cost divided by time saved in hours gives extra fuel dollars per theoretical hour saved. If the speeds are equal, the ratio is undefined; if the entered higher-speed MPG is better, the signed fuel difference can be negative.</p>
    </GuideSection>
    <GuideSection id="examples" eyebrow="Compare the tradeoff" title="A 120-mile steady-speed segment at 60 and 70 mph.">
      <div className="space-y-4"><InformationCard title="Lower speed"><p>At 60 mph and 30 MPG, 120 miles take 120 minutes and use 4 US gallons. At $3.50 per gallon the fuel costs $14.00.</p></InformationCard>
        <InformationCard title="Higher permitted speed"><p>At 70 mph and 25 MPG, 120 miles take approximately 102.86 minutes and use 4.8 gallons, costing $16.80. The theoretical time saving is 17.14 minutes, with $2.80 extra fuel cost.</p></InformationCard>
        <InformationCard title="Including equal stops"><p>Thirty minutes of other time results in total estimates of 150 and 132.86 minutes. The difference is unchanged. The extra fuel per hour saved is about $9.80, without assigning a dollar value to your time.</p></InformationCard></div><p>All example figures are hypothetical. For a recurring commute, the <a className="font-semibold text-[var(--accent)] underline" href="/guides/compare-commute-costs">commute cost comparison</a> covers broader mileage and cost differences. Do not count the same segment fuel cost twice when combining results.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm both speeds are lawful and appropriate for the conditions.", "Use the affected steady-speed miles rather than the whole route.", "Use comparable MPG estimates for the same vehicle and load.", "Compare actual trip records only after parking.", "Treat time differences as theoretical and fuel differences as fuel-only."]} />
    <KeyTakeaways id="takeaways" items={["Speed limits and road conditions override any modeled result.", "Only the affected segment contributes to the modeled time and fuel difference.", "There is no universal MPG curve for all vehicles.", "Equal shared delays do not change theoretical time saved."]} />
    <Sources id="sources" sources={[
      { title: "Driving more efficiently", publisher: "FuelEconomy.gov", href: "https://www.fueleconomy.gov/feg/driveHabits.jsp" },
      { title: "Speeding and aggressive driving prevention", publisher: "NHTSA", href: "https://www.nhtsa.gov/risky-driving/speeding" },
    ]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
