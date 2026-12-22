import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="significant-figures-rounding-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-significant-figures-rounding-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Preserve the input as text"}, {"id": "detail-2", "label": "Choose a rounding convention"}, {"id": "detail-3", "label": "Use scientific notation to preserve digits"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Preserve the input as text"}>
      <p>{"Leading zeros locate the decimal point; embedded zeros count, and explicitly written decimal trailing zeros communicate precision. Bare integer trailing zeros may be ambiguous. The calculator reports the possible count rather than guessing."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Choose a rounding convention"}>
      <p>{"This tool uses half-away-from-zero, including exact ties, rather than the half-even convention used in the cited textbook. For example, −2.25 rounded to two figures is −2.3. Do not use the tool to infer the precision of a measurement."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use scientific notation to preserve digits"}>
      <p>{"Rounding 9.995 to three figures carries into the next decade: 10.0, or 1.00e1. Scientific notation avoids ambiguity when the rounded decimal ends in integer zeros. Requested extra digits only pad the display."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Normalize the decimal digit string; retain n digits, increment the retained integer when the next digit is at least 5, and adjust the exponent on carry. Sign is applied after rounding the magnitude."}</p>
      <p>{"0.004560 has four significant figures; to three -> 0.00456; 9.995 to three -> 10.0."}</p>
      <p>{"Bare trailing integer zeros ambiguous; use explicit decimal/scientific input; do not infer measurement uncertainty; no SI-prefix decoding duplication."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Preserve the input as text.", "Choose a rounding convention.", "Use scientific notation to preserve digits."]} />
    <KeyTakeaways id="takeaways" items={["0.004560 has four significant figures; to three -> 0.00456; 9.995 to three -> 10.0.", "Bare trailing integer zeros ambiguous; use explicit decimal/scientific input; do not infer measurement uncertainty; no SI-prefix decoding duplication."]} />
    <Sources id="sources" sources={[{"title": "Significant digit conventions and rounding alternatives", "publisher": "OpenStax", "href": "https://openstax.org/books/chemistry-2e/pages/1-5-measurement-uncertainty-accuracy-and-precision"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
