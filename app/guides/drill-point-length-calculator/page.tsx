import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="drill-point-length-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-drill-point-length-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Read the drawing depth convention"},{"id":"detail-2","label":"Use the included angle"},{"id":"detail-3","label":"Separate stock comparison from process allowance"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Read the drawing depth convention"}>
      <p>{"A hole depth can refer to the cylindrical section or to the bottom of the tip. The difference is the conical point length."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use the included angle"}>
      <p>{"The formula uses half the full included angle. Measure the actual tool geometry; a specialty or reground point may not be conical."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Separate stock comparison from process allowance"}>
      <p>{"Tip reach and full diameter reach at the far surface are different geometric events. Verify setup, actual tool length, clearance and process allowances independently."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Point length = diameter/[2 tan(included angle/2)]. Tip depth = full-diameter depth + point length; full depth = max(0, tip − point length). Entry diameter before the cone fully enters = min(diameter, 2 × tip × tan(angle/2))."}</p>
      <p>{"10 mm diameter with a 90° included angle has 5 mm point length. A 20 mm full-diameter hole has an ideal tip depth of 25 mm."}</p>
      <p>{"Ideal cone only, no real drill grind, offsets, process allowance, breakthrough recommendation, fixturing or machine programming. The 90° example illustrates the geometry, not a drill selection."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the drawing depth convention.","Use the included angle.","Separate stock comparison from process allowance."]} />
    <KeyTakeaways id="takeaways" items={["10 mm diameter with a 90° included angle has 5 mm point length. A 20 mm full-diameter hole has an ideal tip depth of 25 mm.","Ideal cone only, no real drill grind, offsets, process allowance, breakthrough recommendation, fixturing or machine programming. The 90° example illustrates the geometry, not a drill selection."]} />
    <Sources id="sources" sources={[{"title":"Drill point geometry and reference chart","publisher":"ENCY","href":"https://docs.encycam.com/en/reference/calculators/drill-point"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
