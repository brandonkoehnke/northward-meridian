import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="ups-watts-va-capacity-check";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-ups-watts-va-capacity-check", "label": "Interactive tool"}, {"id": "detail-1", "label": "Why two ratings matter"}, {"id": "detail-2", "label": "Compare headroom on both limits"}, {"id": "detail-3", "label": "Runtime and compatibility are separate"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Why two ratings matter"}>
      <p>{"Watts are real power and volt-amperes are apparent power. True power factor is watts divided by VA. A 1,000 VA UPS is not necessarily a 1,000 W UPS. Manufacturers specify independent maximum output watts and VA; neither should be exceeded by the attached loads."}</p>
      <p>{"Use true PF measured for each simultaneous load group, or a documented specification for the operating point. Do not guess that every device has unity PF or use a power supply maximum output rating as measured AC input. Summing individual VA magnitudes is a conservative capacity estimate; actual combined apparent power depends on waveforms and phase."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare headroom on both limits"}>
      <p>{"With 400 W at PF 0.8 and 100 W at PF 0.5, summed apparent power is 500 + 200 = 700 VA and real power is 500 W. Adding 20% capacity requires at least 600 W and 840 VA in this model. The entered UPS might meet one limit but not the other."}</p>
      <p>{"Use the manufacturer’s continuous rating, not a temporary overload or surge rating. Desired margin is extra capacity relative to the load; 20% extra rating is not the same as keeping 20% of rated capacity unused."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Runtime and compatibility are separate"}>
      <p>{"A watt/VA screen does not predict battery runtime, transfer time, waveform compatibility, startup surge, receptacle rating or circuit safety. Consult the UPS load/runtime chart and device manufacturer. Do not use this tool to size medical, life-safety, industrial or other critical loads. Never open a UPS or modify its electrical wiring based on this result."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the UPS continuous W and VA ratings.", "Measure the simultaneous equipment load and power factor.", "Check manufacturer compatibility and runtime separately."]} />
    <KeyTakeaways id="takeaways" items={["A UPS has independent continuous watt and VA limits. Compare both against simultaneous measured loads, then separately verify startup, compatibility and manufacturer runtime.", "Noncritical plug-in equipment only. No runtime, startup, waveform, installation or electrical safety certification. VA sum is a conservative screen."]} />
    <Sources id="sources" sources={[{"title": "VA vs watts and independent ratings", "publisher": "Schneider Electric", "href": "https://blog.se.com/infrastructure-and-grid/power-management-metering-monitoring-power-quality/2015/02/20/watts-vs-va-whats-difference-anyway/"}, {"title": "VA versus watts", "publisher": "Eaton", "href": "https://www.eaton.com/us/en-us/products/backup-power-ups-surge-it-power-distribution/backup-power-ups/va-versus-watts--eaton.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
