import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="bearing-l10-life-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-bearing-l10-life-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Use manufacturer quantities"}, {"id": "detail-2", "label": "Choose the bearing type and speed"}, {"id": "detail-3", "label": "Interpret L10 as a population rating"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use manufacturer quantities"}>
      <p className="[overflow-wrap:anywhere]">{"C is the basic dynamic load rating, not the static load rating. P is the equivalent dynamic bearing load, not necessarily the radial or applied load alone. Enter both in the same selected unit; combined-load factors depend on the particular bearing."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Choose the bearing type and speed"}>
      <p className="[overflow-wrap:anywhere]">{"The conventional basic rating-life exponent is 3 for ball bearings or 10/3 for roller bearings. Convert millions of revolutions to hours using one million revolutions divided by 60 times the constant rpm. Zero load or speed is outside the supported rating model."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Interpret L10 as a population rating"}>
      <p className="[overflow-wrap:anywhere]">{"L10 is the fatigue rating reached or exceeded by 90% of a sufficiently large population of apparently identical bearings under the rating assumptions. It is not the life of a particular installed bearing. Lubrication, contamination, installation, speed limitations and static loads require separate review."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"L10 = (C/P)ᵖ million revolutions, p = 3 (ball) or 10/3 (roller); L10h = 1,000,000 L10 / (60 n)."}</p>
      <p className="[overflow-wrap:anywhere]">{"Ball bearing C = 20 kN, P = 10 kN and speed 1,000 rpm: L10 = 8 million revolutions, L10h = 133.333333 h."}</p>
      <p className="[overflow-wrap:anywhere]">{"Basic unadjusted fatigue rating only. Positive constant load and speed; no reliability modification, static capacity, speed rating, lubrication model or guaranteed service life."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use manufacturer quantities.", "Choose the bearing type and speed.", "Interpret L10 as a population rating."]} />
    <KeyTakeaways id="takeaways" items={["Ball bearing C = 20 kN, P = 10 kN and speed 1,000 rpm: L10 = 8 million revolutions, L10h = 133.333333 h.", "Basic unadjusted fatigue rating only. Positive constant load and speed; no reliability modification, static capacity, speed rating, lubrication model or guaranteed service life."]} />
    <Sources id="sources" sources={[{"title": "Basic rating life and equivalent dynamic load", "publisher": "Schaeffler medias", "href": "https://medias.schaeffler.co.uk/en/knowledge-center/rolling-bearings/load-carrying-capacity-and-life"}, {"title": "Standardized bearing fatigue life models", "publisher": "SKF Evolution", "href": "https://evolution.skf.com/us/the-skf-formula/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
