import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="inductor-reactance-marking-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-inductor-reactance-marking-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Confirm whether the base marking unit is µH"},{"id":"detail-2","label":"Use the actual signal frequency"},{"id":"detail-3","label":"Compare with real component specifications"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Confirm whether the base marking unit is µH"}>
      <p>{"The cited TDK examples use µH; other series can use nH. Select direct mode when the datasheet provides the inductance in known units."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use the actual signal frequency"}>
      <p>{"Ideal reactance increases linearly with frequency. At DC ideal reactance is zero, but the winding resistance remains."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare with real component specifications"}>
      <p>{"Inductance may change with bias and frequency. Above self-resonance, the ideal inductive model is not sufficient. Verify the manufacturer curves."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"In the supported marking convention, three digits represent significant digits and power-of-ten multiplier in µH. XL = 2πfL in Ω using henrys. Ideal series magnitude = sqrt(R² + XL²)."}</p>
      <p>{"100 = 10 µH in the TDK example convention. At 100 kHz, ideal reactance is 2π × 100000 × 0.000010 ≈ 6.2832 Ω."}</p>
      <p>{"Marking units vary by series; some use nH or no value code. Ideal small-signal lumped R-L only. Not a prediction of saturation, self-resonance, AC winding losses, Q or power ratings."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm whether the base marking unit is µH.","Use the actual signal frequency.","Compare with real component specifications."]} />
    <KeyTakeaways id="takeaways" items={["100 = 10 µH in the TDK example convention. At 100 kHz, ideal reactance is 2π × 100000 × 0.000010 ≈ 6.2832 Ω.","Marking units vary by series; some use nH or no value code. Ideal small-signal lumped R-L only. Not a prediction of saturation, self-resonance, AC winding losses, Q or power ratings."]} />
    <Sources id="sources" sources={[{"title":"Inductor marking examples","publisher":"TDK","href":"https://product.tdk.com/en/contact/faq/inductors-0032.html"},{"title":"Inductive reactance","publisher":"OpenStax","href":"https://openstax.org/books/college-physics-2e/pages/23-11-reactance-inductive-and-capacitive"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
