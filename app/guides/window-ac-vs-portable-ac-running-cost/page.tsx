import type { Metadata } from "next";
import { localeAlternates } from "@/lib/locales";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";
const slug="window-ac-vs-portable-ac-running-cost";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-window-ac-vs-portable-ac-running-cost", "label": "Interactive tool"}, {"id": "detail-1", "label": "Use energy, not unlike efficiency labels"}, {"id": "detail-2", "label": "Compare a common period"}, {"id": "detail-3", "label": "Verify cooling and installation first"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use energy, not unlike efficiency labels"}>
      <p>{"Window and portable air conditioners use different test frameworks. Portable SACC and room-unit capacity ratings cannot simply be treated as identical. Instead use measured average input watts for each operating scenario, or a documented representative power estimate. Keep separate hours for each machine."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare a common period"}>
      <p>{"Multiply input watts by operating hours and divide by 1,000 to obtain kWh. Add the electricity cost over the selected years to each installed price. If a portable unit uses 1,000 W for 800 hours at $0.20/kWh, modeled energy costs $160 each year."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Verify cooling and installation first"}>
      <p>{"A low estimated cost is not useful if the unit cannot cool the space or cannot be installed legally and safely. Ducting, window constraints, humidity, cycling and heat infiltration affect actual runtime. Prefer measured seasonal kWh when available; do not infer capacity or runtime from CEER alone."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm both options are feasible.", "Use separate measured watts and operating hours.", "Compare equivalent service and all installation costs."]} />
    <KeyTakeaways id="takeaways" items={["Compare observed or specified running watts and independent runtime for two AC units that meet your cooling needs; compare purchase costs over a common horizon.", "No sizing, mounting or electrical approval. No direct conversion between unlike efficiency test labels."]} />
    <Sources id="sources" sources={[{"title": "Room air conditioner acquisition guidance", "publisher": "U.S. DOE", "href": "https://www.energy.gov/cmei/femp/purchasing-energy-efficient-room-air-conditioners"}, {"title": "Portable air conditioners", "publisher": "U.S. DOE", "href": "https://www.energy.gov/cmei/buildings/portable-air-conditioners"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
