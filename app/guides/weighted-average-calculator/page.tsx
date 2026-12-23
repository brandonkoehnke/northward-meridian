import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="weighted-average-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-weighted-average-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Use matching weights"}, {"id": "detail-2", "label": "Inspect each contribution"}, {"id": "detail-3", "label": "Plan a remaining grade"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use matching weights"}>
      <p>{"The weights are relative, so 1:3 and 25:75 give the same result. A zero-weight observation contributes nothing; negative weights and a zero sum are invalid."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Inspect each contribution"}>
      <p>{"Divide each weight by the sum of weights before multiplying by the value. Scores of 70 and 90 with weights 1 and 3 contribute 17.5 and 67.5, totaling 85."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Plan a remaining grade"}>
      <p>{"Enter the remaining weight separately. The required score is the amount that balances the target total after subtracting existing weighted contributions. Scores above 100 are infeasible on the stated scale; a negative requirement means even zero reaches the target. Actual grading policies may differ."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Weighted mean = Σ(wᵢxᵢ)/Σwᵢ. Required remaining score = target + (target−current mean)×current weight/remaining weight."}</p>
      <p>{"Scores 70,90 with weights 1,3 -> 85."}</p>
      <p>{"Weights nonnegative, total positive; explicit zero weight; target feasibility vs range; no implicit equal weighting or grading policy."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use matching weights.", "Inspect each contribution.", "Plan a remaining grade."]} />
    <KeyTakeaways id="takeaways" items={["Scores 70,90 with weights 1,3 -> 85.", "Weights nonnegative, total positive; explicit zero weight; target feasibility vs range; no implicit equal weighting or grading policy."]} />
    <Sources id="sources" sources={[{"title": "Measures of the center of data", "publisher": "OpenStax", "href": "https://openstax.org/books/introductory-statistics-2e/pages/2-5-measures-of-the-center-of-the-data"}, {"title": "Percent and proportion formulas", "publisher": "OpenStax", "href": "https://openstax.org/books/prealgebra-2e/pages/6-key-concepts"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
