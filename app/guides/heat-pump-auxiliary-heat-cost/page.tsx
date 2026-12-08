import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import { InformationCard } from "@/app/components/article/GuidePrimitives";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import AuxHeatCost from "./AuxHeatCost";

const slug = "heat-pump-auxiliary-heat-cost";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "Heat Pump Auxiliary Heat Cost Calculator — Staged Strips";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [
  { id: "aux-heat-cost", label: "Interactive tool" },
  { id: "types", label: "Auxiliary versus emergency heat" },
  { id: "stages", label: "Estimate actual stage hours" },
  { id: "math", label: "Calculate kWh and cost" },
  { id: "limits", label: "Interpret the result" },
  { id: "checklist", label: "Decision checklist" },
  { id: "takeaways", label: "Key takeaways" },
  { id: "sources", label: "Sources" },
] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <AuxHeatCost />
    <GuideSection id="types" eyebrow="Scope" title="The label does not always identify the power being used.">
      <p>Auxiliary heat normally supplements a heat pump when its output cannot meet demand or during certain defrost or recovery conditions. Emergency heat typically selects backup heating for a heat-pump problem; the exact control behavior depends on the equipment. Some backup systems are gas or oil rather than electric. This calculator applies only to electric resistance strips.</p>
      <p>The <a className="font-semibold text-[var(--accent)] underline" href="https://www.energy.gov/cmei/femp/purchasing-energy-efficient-residential-air-source-heat-pumps">Department of Energy&apos;s air-source heat pump guidance</a> describes electric resistance backup and reducing unnecessary operation with appropriate controls. Necessary backup heating protects comfort and the building. Do not turn it off or alter safety settings just because the estimate is high.</p>
    </GuideSection>
    <GuideSection id="stages" eyebrow="Avoid double counting" title="A 10 kW high stage may already include the 5 kW lower stage.">
      <p>Check the heat kit specifications, the installer&apos;s documentation, or the manufacturer&apos;s published rating for energized power. A breaker amp rating is not the power consumption. Do not remove electrical covers or probe energized equipment. Nameplate ratings depend on voltage and configuration, and actual draw may differ.</p>
      <p>For a two-stage strip system, enter the total energized power at each stage and the exclusive runtime at that power. If the lower stage runs for 30 hours including 10 hours at high stage, enter 20 hours at lower-only power and 10 hours at the total higher power. Only do this subtraction if you know the counters overlap in that way. Thermostat calls may not equal energized time; verify staging and measured runtime with a qualified technician if unclear.</p>
      <p>For a single-stage unit, enter its kW for both power fields and set higher-stage hours to zero. The combined hours must fit within the billing period. If the system has more than two distinct power levels, sum their energy separately rather than squeezing overlapping counters into the model.</p>
    </GuideSection>
    <GuideSection id="math" eyebrow="Energy and money" title="Use the variable price of electricity, not the entire bill divided by usage if fixed charges are material.">
      <p>Lower-stage kWh = lower total kW × lower-only hours. Higher-stage kWh = higher total kW × higher-stage hours. Add them and multiply by the marginal dollars per kWh. This includes only strip electricity, not compressor or fan energy, and assumes a constant rate. For time-of-use rates, split the calculation by rate period.</p>
      <div className="space-y-4"><InformationCard title="Example: two stages"><p>5 kW for 20 lower-only hours plus 10 kW for 10 higher-stage hours consumes 200 kWh. At $0.20 per kWh the estimated strip cost is $40.00. The two hourly costs are $1.00 and $2.00.</p></InformationCard>
        <InformationCard title="Equivalent heat at COP 2.5"><p>If a heat pump could deliver the same approximate 200 kWh of heat at a coefficient of performance (COP) of 2.5, it would consume 80 kWh and cost $16.00 at the same price. The hypothetical difference is $24.00; actual achievable savings may be smaller or zero.</p></InformationCard></div>
    </GuideSection>
    <GuideSection id="limits" eyebrow="Capacity matters" title="The comparison does not establish that auxiliary heat is unnecessary.">
      <p>Electric resistance converts electrical energy to heat approximately one-for-one. A heat pump moves heat; its COP is heat output divided by electrical input. COP varies with temperature, load and defrost, and may be lower in severe cold. The calculator uses a condition-specific COP assumption, not seasonal HSPF or a prediction. It assumes comparable delivered heat and does not model duct losses or the actual ability of your heat pump to deliver that load.</p>
      <p>Auxiliary heat may operate legitimately during cold weather, defrost or recovery. If use is unexpectedly frequent, check user-accessible thermostat history and filter condition and contact a qualified HVAC technician. Do not adjust compressor lockout, wiring, breaker or heat-kit settings yourself. Maintain safe indoor temperatures. For a related discussion, see <a className="font-semibold text-[var(--accent)] underline" href="/guides/does-turning-the-thermostat-down-at-night-save-money">thermostat setbacks and energy use</a>.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm that the backup heat is electric resistance.", "Obtain total stage kW from safe documentation.", "Identify nonoverlapping energized hours, not merely overlapping calls.", "Use the marginal electricity rate and billing period.", "Treat equivalent-heat comparison as hypothetical and contact a technician about unexplained operation."]} />
    <KeyTakeaways id="takeaways" items={["A 10 kW stage costs 10 times the per-kWh rate per operating hour.", "Sum exclusive stage energy rather than double-counting overlapping runtime.", "This is only the strip portion of the bill.", "Heat pump COP and capacity depend on conditions; do not disable necessary auxiliary heating."]} />
    <Sources id="sources" sources={[
      { title: "Purchasing energy-efficient residential air-source heat pumps — efficient operation", publisher: "U.S. Department of Energy", href: "https://www.energy.gov/cmei/femp/purchasing-energy-efficient-residential-air-source-heat-pumps" },
      { title: "What is auxiliary heat? — staging, recovery and defrost", publisher: "Carrier", href: "https://www.carrier.com/us/en/residential/hvac-resources/what-is-auxiliary-heat/" },
    ]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
