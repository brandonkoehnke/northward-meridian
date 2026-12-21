import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="smd-resistor-marking-decoder";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-smd-resistor-marking-decoder","label":"Interactive tool"},{"id":"detail-1","label":"Count digits and identify decimal notation"},{"id":"detail-2","label":"Do not interpret every alphanumeric code as resistance"},{"id":"detail-3","label":"Confirm the tolerance separately"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Count digits and identify decimal notation"}>
      <p>{"Three and four digit numeric codes use different numbers of significant digits. An R between digits denotes a decimal point in this convention."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Do not interpret every alphanumeric code as resistance"}>
      <p>{"Two digits plus another letter may be EIA-96 or a manufacturer-specific code. Check the actual series data sheet."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Confirm the tolerance separately"}>
      <p>{"A marked value does not by itself establish tolerance. The tool leaves the tolerance range unknown unless you enter a confirmed value."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Three digits = two significant digits × 10^multiplier; four digits = three significant digits × 10^multiplier. R replaces the decimal point. Apply tolerance only when explicitly known."}</p>
      <p>{"472 = 47 × 100 Ω = 4700 Ω. A 4R7 marking represents 4.7 Ω under the stated decimal scheme."}</p>
      <p>{"Common 3/4-digit and R-decimal conventions only. Does not decode EIA-96, unusual manufacturer codes, power rating or resistor technology. Code does not guarantee tolerance."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Count digits and identify decimal notation.","Do not interpret every alphanumeric code as resistance.","Confirm the tolerance separately."]} />
    <KeyTakeaways id="takeaways" items={["472 = 47 × 100 Ω = 4700 Ω. A 4R7 marking represents 4.7 Ω under the stated decimal scheme.","Common 3/4-digit and R-decimal conventions only. Does not decode EIA-96, unusual manufacturer codes, power rating or resistor technology. Code does not guarantee tolerance."]} />
    <Sources id="sources" sources={[{"title":"Common surface-mount resistor markings","publisher":"DigiKey","href":"https://www.digikey.com/en/resources/conversion-calculators/conversion-calculator-smd-resistor-code"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
