import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="ratio-proportion-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-ratio-proportion-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Reduce an exact ratio"}, {"id": "detail-2", "label": "Solve the missing term"}, {"id": "detail-3", "label": "Allocate and scale"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Reduce an exact ratio"}>
      <p>{"Divide both terms of 18:24 by their greatest common divisor, 6, to get 3:4. The denominator must not be zero. The decimal ratio is a separate approximate result."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Solve the missing term"}>
      <p>{"For a/b = c/d, both denominators must be positive. Select the unknown and enter the other three terms by name. If both numerators are zero, an unknown denominator is not uniquely determined."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Allocate and scale"}>
      <p>{"Weights 3:4 divide a total of 70 into 30 and 40. Fractional allocations are shown without silently assigning leftover whole items. A 1:50 drawing has a real length 50 times the measured drawing length in the same unit."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Reduced ratio = a/g : b/g, g=gcd(a,b). Proportion a×d=b×c; allocation i = total×wᵢ/Σw. Real length = drawing length×scale denominator."}</p>
      <p>{"Reduce 18:24 to 3:4; allocate 70 at 3:4 -> 30 and 40."}</p>
      <p>{"Zero denominator and all-zero weights invalid; do not silently round noninteger allocations; distinct exact integer vs approximate decimal modes."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Reduce an exact ratio.", "Solve the missing term.", "Allocate and scale."]} />
    <KeyTakeaways id="takeaways" items={["Reduce 18:24 to 3:4; allocate 70 at 3:4 -> 30 and 40.", "Zero denominator and all-zero weights invalid; do not silently round noninteger allocations; distinct exact integer vs approximate decimal modes."]} />
    <Sources id="sources" sources={[{"title": "Percent and proportion formulas", "publisher": "OpenStax", "href": "https://openstax.org/books/prealgebra-2e/pages/6-key-concepts"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
