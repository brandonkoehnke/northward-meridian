import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="current-loop-compliance-voltage-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-current-loop-compliance-voltage-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use a minimum supply value"},{"id":"detail-2","label":"Sum the series drops"},{"id":"detail-3","label":"Check margin at the design current"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use a minimum supply value"}>
      <p>{"Nominal 24 V can be lower under tolerance and load. Use the minimum verified supply at the operating condition."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Sum the series drops"}>
      <p>{"Receiver shunts and total wire resistance create current-dependent drops. Include barriers or other series devices using documented values."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check margin at the design current"}>
      <p>{"Higher current generally consumes more voltage across resistance. A positive margin only answers the lower-voltage budget; other limits require independent checks."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Resistive drop = I(A) × R(Ω). Required voltage = transmitter minimum + fixed drops + I × (receiver + round-trip wire). Margin = minimum supply − required. Available resistance = (supply−fixed requirements)/I."}</p>
      <p>{"20 mA through 250 Ω and 50 Ω consumes 6 V. Add 12 V transmitter minimum and 1 V other drops: 19 V required, leaving 5 V at a 24 V supply."}</p>
      <p>{"Single series DC loop voltage budget using entered worst-case quantities. Not electrical installation, intrinsic safety, hazardous-location, isolation, device compatibility or maximum-voltage approval. Verify actual transmitter compliance and high/overrange current."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use a minimum supply value.","Sum the series drops.","Check margin at the design current."]} />
    <KeyTakeaways id="takeaways" items={["20 mA through 250 Ω and 50 Ω consumes 6 V. Add 12 V transmitter minimum and 1 V other drops: 19 V required, leaving 5 V at a 24 V supply.","Single series DC loop voltage budget using entered worst-case quantities. Not electrical installation, intrinsic safety, hazardous-location, isolation, device compatibility or maximum-voltage approval. Verify actual transmitter compliance and high/overrange current."]} />
    <Sources id="sources" sources={[{"title":"Current loop fundamentals and voltage budget","publisher":"NI","href":"https://www.ni.com/en/shop/data-acquisition/fundamentals--system-design--and-setup-for-the-4-to-20-ma-curren.html"},{"title":"Current measurement and linear mapping","publisher":"NI","href":"https://www.ni.com/docs/en-US/bundle/ni-daqmx/page/measuring-and-generating-current.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
