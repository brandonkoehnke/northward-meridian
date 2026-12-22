import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="hole-pin-clearance-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-hole-pin-clearance-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Read the limit dimensions"},{"id":"detail-2","label":"Compare opposite extrema"},{"id":"detail-3","label":"Interpret zero separately"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Read the limit dimensions"}>
      <p>{"Use the actual lower and upper values from each drawing or tolerance specification. Do not enter a nominal size and assume the tolerance is centered."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare opposite extrema"}>
      <p>{"The tightest combination uses the smallest hole and largest pin; the loosest uses the largest hole and smallest pin. These are diametral differences."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Interpret zero separately"}>
      <p>{"An endpoint exactly zero represents line-to-line dimensions. A range crossing zero includes both clearance and interference. The arithmetic does not establish how the parts behave in a real assembly."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Minimum diametral clearance = minimum hole − maximum pin. Maximum = maximum hole − minimum pin. Negative values indicate nominal geometric interference. Radial gap is half the diametral gap for concentric circles."}</p>
      <p>{"Hole 10.02–10.05 mm with pin 9.98–10.00 mm gives diametral clearance 0.02–0.07 mm."}</p>
      <p>{"Exact supplied decimal limits to six places in mm; no ISO/ANSI fit table, surface form, alignment, positional tolerance, press-fit force or inspection certification."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the limit dimensions.","Compare opposite extrema.","Interpret zero separately."]} />
    <KeyTakeaways id="takeaways" items={["Hole 10.02–10.05 mm with pin 9.98–10.00 mm gives diametral clearance 0.02–0.07 mm.","Exact supplied decimal limits to six places in mm; no ISO/ANSI fit table, surface form, alignment, positional tolerance, press-fit force or inspection certification."]} />
    <Sources id="sources" sources={[{"title":"Tolerance limits and dimensioning","publisher":"GD&T Basics","href":"https://www.gdandtbasics.com/how-are-tolerance-limits-defined/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
