import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="dimensional-analysis-checker";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-dimensional-analysis-checker", "label": "Interactive tool"}, {"id": "detail-1", "label": "Enter factors rather than a free-form equation"}, {"id": "detail-2", "label": "Compare the seven base dimensions"}, {"id": "detail-3", "label": "Recognize what consistency cannot prove"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Enter factors rather than a free-form equation"}>
      <p className="[overflow-wrap:anywhere]">{"Separate listed symbols with spaces; append a caret and integer exponent where needed. For example, kg m s^-2 describes mass times length divided by time squared. The token one represents a dimensionless factor. Parentheses, mathematical operators and arbitrary variable names are not accepted."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare the seven base dimensions"}>
      <p className="[overflow-wrap:anywhere]">{"Derived SI units are expanded into mass, length, time, current, temperature, amount and luminous-intensity exponents. Multiplication adds exponents and division subtracts them. A nonzero difference identifies a dimensional mismatch."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Recognize what consistency cannot prove"}>
      <p className="[overflow-wrap:anywhere]">{"A dimension match does not validate numerical conversion factors, coefficients, sign, geometry or physical meaning. Torque and energy share dimensions, as do some angle-based and dimensionless quantities. Use the conversion workbench for scale changes and a domain-specific model for equation validity."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Expand each unit into its seven SI base exponents; multiply each exponent by the signed integer power and sum by base dimension. Compare the two vectors exactly."}</p>
      <p className="[overflow-wrap:anywhere]">{"kg m s^-2 has the same dimensions as N. kg m^2 s^-2 has the dimensions of energy and does not match N."}</p>
      <p className="[overflow-wrap:anywhere]">{"Whitespace-delimited listed symbols, optional signed integer powers -12 through 12, at most 24 factors per side. No arbitrary formula evaluation, unit scales, affine temperatures, semantic equivalence or proof of equation validity."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Enter factors rather than a free-form equation.", "Compare the seven base dimensions.", "Recognize what consistency cannot prove."]} />
    <KeyTakeaways id="takeaways" items={["kg m s^-2 has the same dimensions as N. kg m^2 s^-2 has the dimensions of energy and does not match N.", "Whitespace-delimited listed symbols, optional signed integer powers -12 through 12, at most 24 factors per side. No arbitrary formula evaluation, unit scales, affine temperatures, semantic equivalence or proof of equation validity."]} />
    <Sources id="sources" sources={[{"title": "SI base and derived units", "publisher": "NIST", "href": "https://www.nist.gov/pml/owm/metric-si/si-units"}, {"title": "SI base and derived units expressed algebraically", "publisher": "NIST", "href": "https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-4-two-classes-si-units-and-si-prefixes"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
