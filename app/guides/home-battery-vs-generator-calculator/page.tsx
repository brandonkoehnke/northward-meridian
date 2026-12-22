import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="home-battery-vs-generator-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-home-battery-vs-generator-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Compare actual outage service"},{"id":"detail-2","label":"Use delivered capacity and measured fuel burn"},{"id":"detail-3","label":"Include ongoing maintenance and safety"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare actual outage service"}>
      <p>{"Start with requested duration and an average load from your own measurements. Verify peak and starting power separately with a professional."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use delivered capacity and measured fuel burn"}>
      <p>{"Battery usable energy is net delivered energy; generator burn depends on actual load and model. Assume a fresh fully available energy or fuel budget for each event."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Include ongoing maintenance and safety"}>
      <p>{"Enter installed quotes including required equipment and service. Generator exhaust can cause fatal carbon monoxide exposure; follow official safety guidance and qualified installation instructions."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Battery runtime = usable delivered kWh / load. Generator fuel-limited runtime = available gallons / burn rate. Served hours = min(requested, modeled runtime). Recharge kWh = delivered kWh / grid-to-delivered energy efficiency. Compare capital plus service and entered event energy/fuel costs."}</p>
      <p>{"A 10 kWh usable battery at 1 kW supplies 10 of 12 requested hours. A generator with 10 gallons and a 0.5 gal/h burn rate supplies all 12 under the entered model."}</p>
      <p>{"Not backup-system sizing, wiring, installation, fuel-storage or safety approval. Average load is not starting surge or peak power; verify ratings and transfer equipment with a qualified installer. Enter grid-to-delivered efficiency including both charging and discharge losses. Generator fuel availability, charging between events, maintenance and safe operation are assumed. Unequal served hours mean costs are not equivalent service."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare actual outage service.","Use delivered capacity and measured fuel burn.","Include ongoing maintenance and safety."]} />
    <KeyTakeaways id="takeaways" items={["A 10 kWh usable battery at 1 kW supplies 10 of 12 requested hours. A generator with 10 gallons and a 0.5 gal/h burn rate supplies all 12 under the entered model.","Not backup-system sizing, wiring, installation, fuel-storage or safety approval. Average load is not starting surge or peak power; verify ratings and transfer equipment with a qualified installer. Enter grid-to-delivered efficiency including both charging and discharge losses. Generator fuel availability, charging between events, maintenance and safe operation are assumed. Unequal served hours mean costs are not equivalent service."]} />
    <Sources id="sources" sources={[{"title":"Storage and resilience basics","publisher":"U.S. Department of Energy","href":"https://www.energy.gov/cmei/systems/solar-and-resilience-basics"},{"title":"Carbon monoxide safety","publisher":"U.S. Consumer Product Safety Commission","href":"https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Carbon-Monoxide-Information-Center"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
