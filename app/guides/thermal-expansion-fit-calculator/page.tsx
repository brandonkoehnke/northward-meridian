import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="thermal-expansion-fit-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-thermal-expansion-fit-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use coefficient for the actual material"},{"id":"detail-2","label":"Use temperature change, not absolute temperature"},{"id":"detail-3","label":"Check both parts at their own temperatures"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use coefficient for the actual material"}>
      <p>{"Alloy and temperature range matter. Enter the average linear expansion coefficient appropriate to the range from a verified material specification."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use temperature change, not absolute temperature"}>
      <p>{"One kelvin of change equals one degree Celsius of change. A hole in a freely expanding body expands as the surrounding material would."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check both parts at their own temperatures"}>
      <p>{"Heating both parts does not necessarily preserve the gap. If materials differ or one part is hotter, the difference can dominate a small initial clearance."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"ΔL = original L × α × ΔT, with α entered in µm/(m·K) divided by 1,000,000. Clearance = opening − mating dimension. Compute both dimensions at their own temperatures."}</p>
      <p>{"A 50.02 mm opening and 50 mm mating part with coefficients 23 and 12 µm/(m·K) and +100 K change each grow by 0.115046 mm and 0.06 mm, respectively; final gap is 0.075046 mm."}</p>
      <p>{"Free, uniform, isotropic expansion with constant coefficients. No material table, thermal stress, restrained expansion, gradients, phase changes, temperature rating or fit approval."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use coefficient for the actual material.","Use temperature change, not absolute temperature.","Check both parts at their own temperatures."]} />
    <KeyTakeaways id="takeaways" items={["A 50.02 mm opening and 50 mm mating part with coefficients 23 and 12 µm/(m·K) and +100 K change each grow by 0.115046 mm and 0.06 mm, respectively; final gap is 0.075046 mm.","Free, uniform, isotropic expansion with constant coefficients. No material table, thermal stress, restrained expansion, gradients, phase changes, temperature rating or fit approval."]} />
    <Sources id="sources" sources={[{"title":"Linear thermal expansion","publisher":"OpenStax","href":"https://openstax.org/books/university-physics-volume-2/pages/1-3-thermal-expansion"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
