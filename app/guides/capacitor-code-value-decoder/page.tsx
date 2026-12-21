import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="capacitor-code-value-decoder";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-capacitor-code-value-decoder","label":"Interactive tool"},{"id":"detail-1","label":"Identify the marking convention first"},{"id":"detail-2","label":"Convert the base pF result"},{"id":"detail-3","label":"Keep missing tolerance unknown"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Identify the marking convention first"}>
      <p>{"The same characters may be interpreted differently on another manufacturer’s part. Use the part-family datasheet before treating a value as confirmed."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Convert the base pF result"}>
      <p>{"1000 pF = 1 nF; 1,000,000 pF = 1 µF. The digit count alone is not a microfarad value."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Keep missing tolerance unknown"}>
      <p>{"An absent tolerance letter does not establish a tolerance. The range here is the marked nominal capacitance tolerance, not in-circuit behavior."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"For the supported three-digit pF convention, pF = first two digits × 10^last digit. J, K and M denote ±5%, ±10% and ±20% in the cited marking scheme."}</p>
      <p>{"104K = 10 × 10^4 pF = 100 nF = 0.1 µF, with 90–110 nF nominal tolerance limits."}</p>
      <p>{"Only the specified marking family and symmetric tolerance suffixes. Markings vary by manufacturer and series. Do not infer working voltage, dielectric, temperature rating, polarity, DC-bias behavior or part identity."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Identify the marking convention first.","Convert the base pF result.","Keep missing tolerance unknown."]} />
    <KeyTakeaways id="takeaways" items={["104K = 10 × 10^4 pF = 100 nF = 0.1 µF, with 90–110 nF nominal tolerance limits.","Only the specified marking family and symmetric tolerance suffixes. Markings vary by manufacturer and series. Do not infer working voltage, dielectric, temperature rating, polarity, DC-bias behavior or part identity."]} />
    <Sources id="sources" sources={[{"title":"K series capacitor value and tolerance codes","publisher":"Vishay via DigiKey","href":"https://www.digikey.com/en/resources/datasheets/vishay-bc-components/k-series-datasheet"},{"title":"Metric SI prefixes","publisher":"NIST","href":"https://www.nist.gov/pml/owm/metric-si-prefixes"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
