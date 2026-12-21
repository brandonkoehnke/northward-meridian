import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="rc-time-constant-settling-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-rc-time-constant-settling-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use equivalent resistance seen by the capacitor"},{"id":"detail-2","label":"Define the starting and final states"},{"id":"detail-3","label":"Use fractional settling rather than a fixed time rule"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use equivalent resistance seen by the capacitor"}>
      <p>{"The time constant uses the actual charging/discharging resistance, not always one resistor’s marked value."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Define the starting and final states"}>
      <p>{"A step from 5 V to 0 V follows the same fractional completion as a step from 0 V to 5 V. The target voltage differs."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use fractional settling rather than a fixed time rule"}>
      <p>{"One time constant completes about 63.2% of the change. A 1% remaining error needs about 4.605 time constants. Real circuits may have additional settling mechanisms."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"τ = RC; fc = 1/(2πRC); v(t) = initial + (final−initial)(1−exp(−t/τ)); time to p percent = −τ ln(1−p/100)."}</p>
      <p>{"10 kΩ and 0.1 µF produce τ = 1 ms and cutoff ≈159.15 Hz. Reaching 99% of the step takes 4.6052 ms."}</p>
      <p>{"Ideal single-pole passive step only, no component tolerance, nonlinear devices, parasitics or additional poles. The target percentage describes the change from initial to final, not necessarily the absolute voltage."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use equivalent resistance seen by the capacitor.","Define the starting and final states.","Use fractional settling rather than a fixed time rule."]} />
    <KeyTakeaways id="takeaways" items={["10 kΩ and 0.1 µF produce τ = 1 ms and cutoff ≈159.15 Hz. Reaching 99% of the step takes 4.6052 ms.","Ideal single-pole passive step only, no component tolerance, nonlinear devices, parasitics or additional poles. The target percentage describes the change from initial to final, not necessarily the absolute voltage."]} />
    <Sources id="sources" sources={[{"title":"First-order settling-time method","publisher":"Analog Devices","href":"https://www.analog.com/en/resources/app-notes/an-1024.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
