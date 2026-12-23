import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="measurement-uncertainty-propagation-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-measurement-uncertainty-propagation-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Use standard uncertainty inputs"}, {"id": "detail-2", "label": "Apply sensitivity coefficients"}, {"id": "detail-3", "label": "Account for dependence and coverage"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use standard uncertainty inputs"}>
      <p>{"Convert each source to a standard uncertainty in its own input units before entering it. A tolerance or expanded uncertainty is not automatically a standard uncertainty."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Apply sensitivity coefficients"}>
      <p>{"Each derivative converts an input uncertainty into output units. Independent contributions combine as the root sum of squared sensitivity-weighted uncertainties. Squaring prevents a signed sensitivity from canceling an independent variance contribution."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Account for dependence and coverage"}>
      <p>{"Covariance terms are required for correlated inputs; select the dependence option honestly. The tool refuses that case. An entered factor k scales the combined standard uncertainty, but k=2 alone does not establish a particular coverage probability or calibration certificate."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"u_c=√Σ(cᵢuᵢ)²; U=k u_c. Component variance share=(cᵢuᵢ/u_c)² when u_c>0. No covariance terms are included."}</p>
      <p>{"Sensitivity-weighted components 3 and 4 units -> combined 5; k=2 -> expanded 10."}</p>
      <p>{"No correlation silently assumed for correlated quantities; warn first-order model/local linearization; k is not automatic confidence; no certification."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use standard uncertainty inputs.", "Apply sensitivity coefficients.", "Account for dependence and coverage."]} />
    <KeyTakeaways id="takeaways" items={["Sensitivity-weighted components 3 and 4 units -> combined 5; k=2 -> expanded 10.", "No correlation silently assumed for correlated quantities; warn first-order model/local linearization; k is not automatic confidence; no certification."]} />
    <Sources id="sources" sources={[{"title": "Law of propagation of uncertainty and covariance", "publisher": "NIST", "href": "https://www.nist.gov/pml/nist-technical-note-1297/nist-tn-1297-appendix-law-propagation-uncertainty"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
