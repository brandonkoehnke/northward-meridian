import Link from "next/link";
import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";
const slug="camping-power-station-daily-energy-planner";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-camping-power-station-daily-energy-planner", "label": "Interactive tool"}, {"id": "detail-1", "label": "Count energy at the battery"}, {"id": "detail-2", "label": "Model recharge and reserve by day"}, {"id": "detail-3", "label": "Check power limits separately"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Count energy at the battery"}>
      <p>{"Enter actual usable battery-side energy where known, rather than assuming every nameplate watt-hour can be delivered. A refrigerator drawing 50 W during 30% of a day consumes 360 Wh of AC output energy. Add other AC energy, divide by the inverter-path efficiency, then add battery-side DC loads and additional idle losses. If a measurement already includes losses, do not count them again."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Model recharge and reserve by day"}>
      <p>{"The tool intentionally models daily consumption before recharge, a conservative order for an itinerary without simultaneous solar use. Each day subtract demand, flag a reserve crossing, clamp at zero, then add battery-side recharge up to capacity. End charge can recover after a shortfall, so read the complete-day result as well. Solar availability is not guaranteed; use a measured or conservative daily battery-side recharge estimate. Unserved demand is the sum of energy that would be unavailable if the battery reached zero; recharge later cannot retroactively supply it."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check power limits separately"}>
      <p>{"Energy in Wh is different from output power in W. Startup, inverter rating, temperature, solar-input limits, battery protection and device compatibility can interrupt power despite modeled capacity. This is for noncritical camping devices, not medical devices, refrigeration safety or electrical installation sizing."}</p><p><Link className="font-semibold text-[var(--accent)] underline" href="/guides/portable-power-station-shuts-off-with-battery-left">{"Power station shuts off with battery left"}</Link></p><p><Link className="font-semibold text-[var(--accent)] underline" href="/guides/ups-watts-va-capacity-check">{"Separate UPS watt and VA limits"}</Link></p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Measure actual daily loads and cycling.", "Enter usable recharge at the battery, not panel nameplate watts.", "Plan a reserve and verify peak/output constraints separately."]} />
    <KeyTakeaways id="takeaways" items={["Model battery-side daily energy for a camping itinerary, including cycling loads, inverter losses, limited daily recharge and a minimum reserve.", "Scenario only. Load-then-recharge order; no weather, food safety, critical-load reliability or wiring determination."]} />
    <Sources id="sources" sources={[{"title": "Camping power station energy planning examples", "publisher": "EcoFlow", "href": "https://www.ecoflow.com/us/blog/best-portable-power-station-tent-camping"}, {"title": "Portable power station ratings and examples", "publisher": "EcoFlow", "href": "https://us.ecoflow.com/pages/portable-power-stations-camping"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
