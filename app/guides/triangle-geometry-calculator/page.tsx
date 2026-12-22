import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="triangle-geometry-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-triangle-geometry-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Label sides opposite their angles"}, {"id": "detail-2", "label": "Apply the sine and cosine relationships"}, {"id": "detail-3", "label": "Reject near-degenerate geometry"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Label sides opposite their angles"}>
      <p>{"Side a is opposite angle A, and similarly for b and c. Choose SSS, SAS, ASA, AAS or right-triangle legs. SSA is excluded because it can describe two different triangles."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Apply the sine and cosine relationships"}>
      <p>{"The cosine law supplies a missing side in SAS; the sine law scales sides when two angles are known. A numerically rearranged Heron expression computes area, then the area and cosine relationship recover each angle."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Reject near-degenerate geometry"}>
      <p>{"The sum of the two shorter sides must exceed the longest. Extremely thin triangles are excluded because small input changes can dominate angle estimates. The drawing shows the solved geometry; use consistent length units and the stated angular unit."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"a²=b²+c²−2bc cos A; a/sin A=b/sin B=c/sin C. For sorted x≥y≥z, area=¼√[(x+(y+z))(z−(x−y))(z+(x−y))(x+(y−z))]."}</p>
      <p>{"3,4,5 sides -> area 6, right angle opposite 5."}</p>
      <p>{"Triangle inequality strict; reject degenerate and ill-conditioned triangles; SSA ambiguous case excluded initially. Lengths must be positive and between 1e−9 and 1e9 in the entered unit. Angle input is in selected degrees or radians."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Label sides opposite their angles.", "Apply the sine and cosine relationships.", "Reject near-degenerate geometry."]} />
    <KeyTakeaways id="takeaways" items={["3,4,5 sides -> area 6, right angle opposite 5.", "Triangle inequality strict; reject degenerate and ill-conditioned triangles; SSA ambiguous case excluded initially. Lengths must be positive and between 1e−9 and 1e9 in the entered unit. Angle input is in selected degrees or radians."]} />
    <Sources id="sources" sources={[{"title": "Law of cosines", "publisher": "OpenStax", "href": "https://openstax.org/books/precalculus/pages/8-2-non-right-triangles-law-of-cosines"}, {"title": "Law of sines", "publisher": "OpenStax", "href": "https://openstax.org/books/precalculus-2e/pages/8-1-non-right-triangles-law-of-sines"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
