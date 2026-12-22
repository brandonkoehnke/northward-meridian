import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="transformer-turns-ratio-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-transformer-turns-ratio-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Define the primary-to-secondary ratio"}, {"id": "detail-2", "label": "Specify the secondary load model"}, {"id": "detail-3", "label": "Distinguish impedance magnitude from real resistance"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Define the primary-to-secondary ratio"}>
      <p className="[overflow-wrap:anywhere]">{"Enter positive whole-number turns on each winding and choose which side’s RMS voltage is known. With n = Np/Ns, secondary voltage equals primary voltage divided by n. The same ratio applies to ideal sinusoidal RMS magnitudes."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Specify the secondary load model"}>
      <p className="[overflow-wrap:anywhere]">{"Enter secondary RMS current or a positive purely resistive load. Ideal apparent power is conserved, so primary current is secondary current divided by n. A zero secondary current in the current mode models an open ideal load; reflected impedance is then reported as open rather than a numeric infinity."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Distinguish impedance magnitude from real resistance"}>
      <p className="[overflow-wrap:anywhere]">{"The reflected load impedance scales by n squared; entering only voltage and current magnitudes does not reveal load phase. Real transformers have magnetizing current, leakage, winding resistance and frequency/thermal limits. This calculator is not a winding specification, supply design or isolation assessment."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"n = Np/Ns; Vs = Vp/n; Ip = Is/n; Vp Ip = Vs Is; |Zp| = n²|Zs|; |Zs| = Vs/Is for Is > 0."}</p>
      <p className="[overflow-wrap:anywhere]">{"1,000 primary turns, 100 secondary turns, 120 V RMS primary and 2 A RMS secondary give 12 V secondary, 0.2 A primary and 24 VA."}</p>
      <p className="[overflow-wrap:anywhere]">{"Ideal AC transformer magnitude model; no DC operation, magnetizing current, losses, winding, insulation, safety isolation or equipment rating."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Define the primary-to-secondary ratio.", "Specify the secondary load model.", "Distinguish impedance magnitude from real resistance."]} />
    <KeyTakeaways id="takeaways" items={["1,000 primary turns, 100 secondary turns, 120 V RMS primary and 2 A RMS secondary give 12 V secondary, 0.2 A primary and 24 VA.", "Ideal AC transformer magnitude model; no DC operation, magnetizing current, losses, winding, insulation, safety isolation or equipment rating."]} />
    <Sources id="sources" sources={[{"title": "Ideal transformers and reflected resistance", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-2/pages/15-6-transformers"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
