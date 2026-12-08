import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="will-furniture-fit-through-doorway";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-will-furniture-fit-through-doorway", "label": "Interactive tool"}, {"id": "detail-1", "label": "Measure the full delivery path"}, {"id": "detail-2", "label": "Compare cross-sections without promising a fit"}, {"id": "detail-3", "label": "Use the result before delivery"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Measure the full delivery path"}>
      <p>{"Measure the actual clear opening, not the nominal door size. Account for stops, hinges, handles and packaging. Retailer measuring guides also ask for hallway width, elevator depth, landing space, ceiling fixtures and turns. A sofa may have a useful diagonal depth that differs from its rectangular bounding box."}</p>
      <p>{"This tool treats the piece as a rigid rectangular box and examines the six axis-aligned width/height/depth permutations. It does not assume you can tilt, compress or disassemble the item. A measured diagonal is not substituted for the entire bounding box."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare cross-sections without promising a fit"}>
      <p>{"For each orientation subtract furniture width and twice the edge allowance from the opening width; do the same for height. The smaller remainder is the limiting clearance. A common orientation must satisfy both openings simultaneously. The result is extra clearance beyond the allowance, not the total gap."}</p>
      <p>{"A common straight orientation with nonnegative clearance is only a candidate. It says nothing about the ability to turn into that orientation, maneuver through a deep jamb, climb stairs, lift the item or avoid pinch points. No common orientation does not prove the item cannot be angled through."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use the result before delivery"}>
      <p>{"Ask the seller or mover for a route-specific assessment when the clearance is tight, especially for upholstered or irregular pieces. If the crate is the largest part, compare its actual dimensions and ask about approved unpacking before moving. Do not attempt hazardous lifts or force an object through an opening."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Measure the narrowest clear openings.", "Use packaged dimensions when applicable.", "Confirm turns, route depth and lifting with the delivery team."]} />
    <KeyTakeaways id="takeaways" items={["Compare the item’s maximum dimensions with the actual clear openings and a margin. A straight rectangular cross-section check is not proof the piece can be maneuvered through the route.", "Rigid rectangular, straight-axis screening only. Does not guarantee clearance for a real delivery or evaluate turning, diagonal maneuvers, lifting or stairs."]} />
    <Sources id="sources" sources={[{"title": "How to measure for furniture delivery", "publisher": "Pottery Barn", "href": "https://www.potterybarn.com/tips-and-ideas/how-to-measure-for-furniture/"}, {"title": "Measuring furniture and doorways", "publisher": "CB2", "href": "https://www.cb2.com/customer-service/how-to-measure"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
