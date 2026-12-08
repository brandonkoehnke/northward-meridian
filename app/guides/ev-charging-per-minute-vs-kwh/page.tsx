import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import ChargingTariffComparison from "./ChargingTariffComparison";

const slug = "ev-charging-per-minute-vs-kwh";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "EV Charging Per Minute vs Per kWh — Fee and Break-Even Calculator";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [{"id": "charging-tariff-comparison", "label": "Interactive tool"}, {"id": "rates", "label": "Identify the actual tariff"}, {"id": "power", "label": "Use average billable power"}, {"id": "math", "label": "Calculate comparable totals"}, {"id": "decide", "label": "Interpret the comparison"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <ChargingTariffComparison />
    <GuideSection id="rates" eyebrow="Identify the actual tariff" title="An inexpensive posted rate can have expensive additional charges.">
      <p>The Department of Energy Alternative Fuels Data Center describes charging prices based on energy, session, time or subscription. Charging networks may also apply separate idle, parking or service fees; the specific rate and conditions are available from the station or network. For a comparison, enter the same expected station-metered energy and the incremental fees actually applicable to each option.</p>
      <p>If a station charges by the hour, divide the hourly price by 60 for a per-minute rate. If it charges different prices at different times, tiers or power levels, calculate each segment separately. The example rates are hypothetical, not current network prices.</p>
    </GuideSection>
    <GuideSection id="power" eyebrow="Use average billable power" title="Advertised maximum kW is not your session average.">
      <p>Charging speed varies with the vehicle, state of charge, battery temperature, station and other conditions. Use a representative receipt: billed kWh divided by billable charging hours gives average billable kW. For example, 40 kWh over 30 billable minutes is 80 kW, even if the station is rated for 150 kW.</p>
      <p>Be consistent with what the station bills. Metered kWh can differ from the energy stored in the battery. If time billing includes connected minutes when energy is not flowing, include those minutes in the average; if an idle or parking charge is separate, enter it once in the extra fees. Do not use peak charging power to predict the bill.</p>
    </GuideSection>
    <GuideSection id="math" eyebrow="Calculate comparable totals" title="Compare the same energy, then find the crossing point.">
      <p>Estimated billable minutes = metered kWh × 60 ÷ average billable kW. Energy-priced total = metered kWh × dollars per kWh + energy-priced fees. Time-priced total = billable minutes × dollars per minute + time-priced fees. Divide each total by metered kWh to get comparable effective dollars per kWh.</p>
      <p>Example: 40 kWh at $0.45/kWh plus $2 in extra fees costs $20. At $0.50/minute plus $4 in fees and an average 80 kW, the time-priced session lasts 30 minutes and costs $19. Effective prices are $0.500/kWh and $0.475/kWh. The time-priced option is $1 lower under these assumptions.</p>
      <p>At the crossover, the maximum equal-cost minutes are (energy-priced total − time-priced fixed fees) ÷ time rate. In the example this is 32 minutes, or 75 kW for 40 kWh. Below 32 billable minutes, the time-priced option costs less; above it, more. If the time-priced fees alone equal or exceed the energy-priced total, no positive charging time makes that variable time tariff cheaper. If the time rate is zero, its cost is fixed and there is no unique power crossover.</p>
    </GuideSection>
    <GuideSection id="decide" eyebrow="Interpret the comparison" title="Choose a realistic session rather than optimizing a theoretical maximum.">
      <p>If the average billable charging power might fall substantially as the battery fills, rerun the comparison with a lower estimate. In the same example, 40 kWh at 40 kW takes 60 minutes and costs $34 under the time-priced option. This reverses the $1 advantage. A slower but cheaper energy tariff may still take more of your time; the tool does not monetize time or predict charging curves.</p>
      <p>Check whether a detour, required paid parking, taxes, discounts or membership cost would change the comparison. Enter the incremental fees that would apply to this particular trip. Do not continue charging or occupy a charger merely to meet a theoretical price target. Follow the station rules and unplug and move promptly when charging ends.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read each station’s actual pricing unit and extra charges.", "Compare the same station-metered energy for both options.", "Use a measured or realistic average billable power, not peak kW.", "Test slower charging and verify fees, rate tiers and taxes.", "Consider availability and time separately, and follow posted station rules."]} />
    <KeyTakeaways id="takeaways" items={["Per-minute prices convert to effective energy cost using average billable power.", "Fees can change the break-even power substantially.", "Metered energy and battery energy are not interchangeable.", "The calculation is a scenario, not a charging-speed or price guarantee."]} />
    <Sources id="sources" sources={[{"title": "Electric Vehicles for Consumers: Charging in Public", "publisher": "U.S. Department of Energy AFDC", "href": "https://afdc.energy.gov/vehicles/electric-consumers"}, {"title": "Operation and maintenance for charging infrastructure: pricing structures", "publisher": "U.S. Department of Energy AFDC", "href": "https://afdc.energy.gov/fuels/electricity-infrastructure-maintenance-and-operation"}, {"title": "Pricing and plans for EV charging", "publisher": "Electrify America", "href": "https://www.electrifyamerica.com/pricing/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
