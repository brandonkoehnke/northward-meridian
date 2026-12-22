import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="resistor-color-code-tolerance-visualizer";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-resistor-color-code-tolerance-visualizer","label":"Interactive tool"},{"id":"detail-1","label":"Determine the reading direction"},{"id":"detail-2","label":"Read the significant digits first"},{"id":"detail-3","label":"Use the tolerance interval"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Determine the reading direction"}>
      <p>{"Use the datasheet and band spacing. The tolerance band is often separated from the value bands. The tool cannot identify the correct direction from an image."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Read the significant digits first"}>
      <p>{"Four-band parts use two significant digits; five-band parts use three. The next band is a multiplier, including negative powers of ten for gold and silver."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use the tolerance interval"}>
      <p>{"The interval is around the nominal resistance, not a prediction of actual temperature-dependent or aged resistance. Reverse encoding tests whether a nominal value is representable."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Four bands: two digits, multiplier, tolerance. Five bands: three digits, multiplier, tolerance. Gold and silver multipliers are 10^-1 and 10^-2. Minimum/maximum = nominal × (1 ± tolerance/100)."}</p>
      <p>{"Brown black red gold gives 10 × 100 = 1000 Ω, ±5%, or 950–1050 Ω. In reverse mode, a four-band representation needs two significant digits."}</p>
      <p>{"Supports common 4/5-band codes and the listed tolerance colors only. Does not infer reading direction, power rating, temperature coefficient, unusual military/reliability bands, or component identity. Reverse encoding refuses values that cannot be expressed exactly by these bands."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Determine the reading direction.","Read the significant digits first.","Use the tolerance interval."]} />
    <KeyTakeaways id="takeaways" items={["Brown black red gold gives 10 × 100 = 1000 Ω, ±5%, or 950–1050 Ω. In reverse mode, a four-band representation needs two significant digits.","Supports common 4/5-band codes and the listed tolerance colors only. Does not infer reading direction, power rating, temperature coefficient, unusual military/reliability bands, or component identity. Reverse encoding refuses values that cannot be expressed exactly by these bands."]} />
    <Sources id="sources" sources={[{"title":"Common four- and five-band resistor codes","publisher":"DigiKey","href":"https://www.digikey.com/en/resources/conversion-calculators/conversion-calculator-resistor-color-code"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
