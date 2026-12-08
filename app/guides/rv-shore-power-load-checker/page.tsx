import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";
const slug="rv-shore-power-load-checker";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-rv-shore-power-load-checker", "label": "Interactive tool"}, {"id": "detail-1", "label": "Separate the two legs"}, {"id": "detail-2", "label": "Use simultaneous input current"}, {"id": "detail-3", "label": "This is only a load budget"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Separate the two legs"}>
      <p>{"A typical 30 A RV uses a single nominal 120 V leg; a typical 50 A RV service supplies two legs. Do not treat a 50 A split supply as one interchangeable current pool. Use the actual documented RV, pedestal and equipment limitations, not just a plug label. For single-leg service set leg 2 to zero."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use simultaneous input current"}>
      <p>{"Add the input current of loads operating simultaneously on each confirmed leg. Include onboard charger and converter demand where applicable. Motor startup and power factor complicate conversion from watts; use measured input current or actual nameplate current instead. A reserve is an optional planning assumption, not an electrical-code limit."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"This is only a load budget"}>
      <p>{"A number below an entered limit does not establish safe wiring, receptacle, adapter, grounding, branch protection or continuous-load compliance. The calculator cannot identify leg assignments or diagnose shore-power faults. Refer to the RV documentation and qualified service personnel for those questions. Do not open panels or reconfigure wiring to use the calculator."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm RV and shore service limits from documentation.", "Enter actual simultaneous load by known leg.", "Check equipment, branch and startup requirements independently."]} />
    <KeyTakeaways id="takeaways" items={["Compare measured or nameplate simultaneous 120 V branch loads against user-confirmed per-leg RV and shore-power limits, including a separate optional reserve.", "Arithmetic planning only for known 120 V loads. Not electrical safety, wiring, adapter, installation or protective-device guidance."]} />
    <Sources id="sources" sources={[{"title": "RV electrical and operator manuals", "publisher": "Winnebago", "href": "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
