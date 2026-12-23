import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="linear-equation-system-solver";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-linear-equation-system-solver", "label": "Interactive tool"}, {"id": "detail-1", "label": "Enter coefficients, not expressions"}, {"id": "detail-2", "label": "Interpret the solution classification"}, {"id": "detail-3", "label": "Verify the equations"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Enter coefficients, not expressions"}>
      <p>{"For 2x+y=7 enter 2,1,7. For three variables enter four values in the order x, y, z, right-hand side. Use a zero coefficient for a variable absent from an equation."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Interpret the solution classification"}>
      <p>{"Elimination scales each row and selects the largest available pivot. A missing pivot can mean a dependent system or inconsistent constraints; a nonzero but tiny pivot is treated as unreliable rather than yielding a misleading large result."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Verify the equations"}>
      <p>{"The tool substitutes the unique solution back into every original equation and checks a normalized residual. A small residual does not guarantee a well-conditioned physical model. The classification is numerical, not symbolic algebra."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Scale coefficients by largest absolute coefficient per row, use partial pivoting and row elimination. Reject nonzero scaled pivots below 1e−10 and relative residual above 1e−9; classify rank-deficient systems within numerical tolerance."}</p>
      <p>{"2x+y=7 and x-y=2 -> x=3,y=1."}</p>
      <p>{"Detect inconsistent, nonunique and ill-conditioned cases; no fake solution on near singular matrix; no arbitrary expression evaluation."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Enter coefficients, not expressions.", "Interpret the solution classification.", "Verify the equations."]} />
    <KeyTakeaways id="takeaways" items={["2x+y=7 and x-y=2 -> x=3,y=1.", "Detect inconsistent, nonunique and ill-conditioned cases; no fake solution on near singular matrix; no arbitrary expression evaluation."]} />
    <Sources id="sources" sources={[{"title": "Gaussian elimination and dependent systems", "publisher": "OpenStax", "href": "https://openstax.org/books/precalculus-2e/pages/9-2-systems-of-linear-equations-three-variables"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
