import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="pt100-pt1000-rtd-temperature-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-pt100-pt1000-rtd-temperature-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Choose the nominal curve and R0"},{"id":"detail-2","label":"Interpret the measured resistance correctly"},{"id":"detail-3","label":"Check the rated temperature range"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose the nominal curve and R0"}>
      <p>{"Pt100 and Pt1000 share a normalized reference relationship when using the same coefficient set. Other platinum curves and individually calibrated sensors can differ."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Interpret the measured resistance correctly"}>
      <p>{"In a simple two-wire connection, the lead pair adds series resistance. Enter the total measured lead allowance, not one conductor resistance. Three- and four-wire compensation may require a different model."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check the rated temperature range"}>
      <p>{"The numerical reference range does not establish the probe’s actual operating rating. Compare the result with the individual sensor and measurement instrument documentation."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"R(T) = R0(1 + AT + BT² + C(T−100)T³ below 0 °C). Above 0 °C, C term is zero. A=3.9083e−3, B=−5.775e−7, C=−4.183e−12. Add total lead resistance in forward mode; subtract it and solve by bisection in inverse mode."}</p>
      <p>{"At 100 °C, a nominal Pt100 has 138.5055 Ω. Two ohms of total series lead resistance would give a measured 140.5055 Ω."}</p>
      <p>{"Reference curve only, −200 to 850 °C, for the documented nominal 385 coefficient set. Actual rated range, calibration coefficients, self-heating, measurement uncertainty and lead compensation may differ. Not a calibration certificate or process-safety determination."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose the nominal curve and R0.","Interpret the measured resistance correctly.","Check the rated temperature range."]} />
    <KeyTakeaways id="takeaways" items={["At 100 °C, a nominal Pt100 has 138.5055 Ω. Two ohms of total series lead resistance would give a measured 140.5055 Ω.","Reference curve only, −200 to 850 °C, for the documented nominal 385 coefficient set. Actual rated range, calibration coefficients, self-heating, measurement uncertainty and lead compensation may differ. Not a calibration certificate or process-safety determination."]} />
    <Sources id="sources" sources={[{"title":"Platinum RTD transfer function and wiring","publisher":"Analog Devices","href":"https://www.analog.com/en/resources/analog-dialogue/articles/how-to-select-and-design-the-best-rtd-temperature-sensing-system.html"},{"title":"RTD linearization equations","publisher":"Analog Devices","href":"https://www.analog.com/en/resources/app-notes/AN-0970.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
