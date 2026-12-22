import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="spring-rate-series-parallel-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-spring-rate-series-parallel-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Choose the physical load path"},{"id":"detail-2","label":"Use actual linear rates"},{"id":"detail-3","label":"Check the component limits separately"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose the physical load path"}>
      <p>{"Series elements share the same force and their deflections add. Parallel elements share deflection and their forces add."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use actual linear rates"}>
      <p>{"Enter spring rate in N/mm, not force at a particular length. Progressive springs and springs with different engagement positions may not follow this model."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check the component limits separately"}>
      <p>{"The individual deflection and load table is mathematical. Check permissible stroke and force against component data, especially near coil bind or other travel limits."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Series: 1/k = sum(1/k_i); parallel: k = sum(k_i). Assembly deflection = force/k; force = k × deflection. In series each spring carries the same force; in parallel each sees the same deflection."}</p>
      <p>{"20 and 30 N/mm in series give 12 N/mm; at 120 N, the assembly deflects 10 mm. In parallel they give 50 N/mm and deflect 2.4 mm at the same force."}</p>
      <p>{"Ideal linear, initially unloaded springs with stated arrangement. No preload, coil bind, stress, fatigue, buckling, stability, dynamic load or spring selection certification."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose the physical load path.","Use actual linear rates.","Check the component limits separately."]} />
    <KeyTakeaways id="takeaways" items={["20 and 30 N/mm in series give 12 N/mm; at 120 N, the assembly deflects 10 mm. In parallel they give 50 N/mm and deflect 2.4 mm at the same force.","Ideal linear, initially unloaded springs with stated arrangement. No preload, coil bind, stress, fatigue, buckling, stability, dynamic load or spring selection certification."]} />
    <Sources id="sources" sources={[{"title":"Hooke’s law and spring force","publisher":"OpenStax","href":"https://openstax.org/books/university-physics-volume-1/pages/5-6-common-forces"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
