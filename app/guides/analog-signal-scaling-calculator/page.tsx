import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="analog-signal-scaling-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-analog-signal-scaling-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Enter the actual device spans"},{"id":"detail-2","label":"Keep direction explicit"},{"id":"detail-3","label":"Use the five-point check table"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Enter the actual device spans"}>
      <p>{"The raw endpoints differ among analog input modules and configurations. Copy both endpoints from the verified manual or test, instead of assuming a particular PLC family."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Keep direction explicit"}>
      <p>{"A signal increasing from 4 to 20 mA can represent decreasing engineering values. Enter the two matched endpoints; the calculation keeps the sign of each span."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use the five-point check table"}>
      <p>{"Compare commanded or measured values at 0, 25, 50, 75 and 100 percent. The calculated raw counts may require rounding; actual errors and fault states are outside this ideal map."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Fraction = (input − input0)/(input1 − input0); each other output = endpoint0 + fraction × (endpoint1 − endpoint0). Display unrounded ideal raw count and nearest whole count; extrapolate with a warning outside 0–100%."}</p>
      <p>{"With 4–20 mA, 0–27648 raw counts and 0–100 bar, 12 mA is 50%: 13824 counts and 50 bar. Reverse-acting engineering endpoints use the same equation."}</p>
      <p>{"Ideal linear mapping only; raw ranges are examples, not PLC defaults. No clamping, sensor calibration, diagnostics interpretation, safety limit or controller configuration. Confirm actual raw and signal endpoints and allowed overrange."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Enter the actual device spans.","Keep direction explicit.","Use the five-point check table."]} />
    <KeyTakeaways id="takeaways" items={["With 4–20 mA, 0–27648 raw counts and 0–100 bar, 12 mA is 50%: 13824 counts and 50 bar. Reverse-acting engineering endpoints use the same equation.","Ideal linear mapping only; raw ranges are examples, not PLC defaults. No clamping, sensor calibration, diagnostics interpretation, safety limit or controller configuration. Confirm actual raw and signal endpoints and allowed overrange."]} />
    <Sources id="sources" sources={[{"title":"Current measurement and linear mapping","publisher":"NI","href":"https://www.ni.com/docs/en-US/bundle/ni-daqmx/page/measuring-and-generating-current.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
