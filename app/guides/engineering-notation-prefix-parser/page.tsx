import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="engineering-notation-prefix-parser";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-engineering-notation-prefix-parser","label":"Interactive tool"},{"id":"detail-1","label":"Select the notation family"},{"id":"detail-2","label":"Read the case of the prefix"},{"id":"detail-3","label":"Use normalized values for comparison"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Select the notation family"}>
      <p>{"The same letter may be a prefix or a decimal separator. Keep component markings separate from free-form physical quantities."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Read the case of the prefix"}>
      <p>{"Uppercase M means mega, lowercase m means milli. In SI mode uppercase K is not kilo. This is a billionfold difference between mega and milli."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use normalized values for comparison"}>
      <p>{"Compare components in a common base unit. The normalized value is numerical, not a determination of a manufacturer’s tolerance, voltage or power rating."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Multiply a decimal coefficient by 10^prefix exponent. In embedded resistor notation, R, k/K or M replaces the decimal separator; R is unity, k/K is 10^3, M is 10^6."}</p>
      <p>{"4k7 means 4.7 × 1000 = 4700 Ω. In SI mode 3 M is 3,000,000 base units, whereas 3 m is 0.003."}</p>
      <p>{"SI symbols are case-sensitive; u is an ASCII convenience for micro. Embedded notation is limited to R, k/K and M for resistors. No automatic parsing of compound units, component tolerance or part identity."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Select the notation family.","Read the case of the prefix.","Use normalized values for comparison."]} />
    <KeyTakeaways id="takeaways" items={["4k7 means 4.7 × 1000 = 4700 Ω. In SI mode 3 M is 3,000,000 base units, whereas 3 m is 0.003.","SI symbols are case-sensitive; u is an ASCII convenience for micro. Embedded notation is limited to R, k/K and M for resistors. No automatic parsing of compound units, component tolerance or part identity."]} />
    <Sources id="sources" sources={[{"title":"Metric SI prefixes","publisher":"NIST","href":"https://www.nist.gov/pml/owm/metric-si-prefixes"},{"title":"Common surface-mount resistor markings","publisher":"DigiKey","href":"https://www.digikey.com/en/resources/conversion-calculators/conversion-calculator-smd-resistor-code"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
