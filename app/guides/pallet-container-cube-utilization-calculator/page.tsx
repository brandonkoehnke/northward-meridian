import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="pallet-container-cube-utilization-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-pallet-container-cube-utilization-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Measure the usable envelope"},{"id":"detail-2","label":"Restrict orientation where required"},{"id":"detail-3","label":"Understand the grid limitation"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Measure the usable envelope"}>
      <p>{"Container dimensions, door openings and protrusions differ. For a pallet, exclude pallet deck height and any reserved clearance from the usable stacking height. Enter usable dimensions rather than advertised exterior sizes."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Restrict orientation where required"}>
      <p>{"Upright mode preserves box height and compares the two horizontal orientations. All-orientation mode is appropriate only when the entered boxes can be oriented freely; it is a mathematical comparison, not handling advice."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Understand the grid limitation"}>
      <p>{"Mixed orientations can sometimes fit more than a uniform grid. Volume alone does not prove fit. Separately verify door openings, weight limits, packaging strength, handling and securement requirements."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"For each allowed uniform orientation, counts along the axes = floor(usable dimension / box dimension), and grid capacity = product(counts). Best grid is the largest allowed count. Cube utilization = occupied boxes × box volume / usable volume."}</p>
      <p>{"1,200×1,000×1,000 mm space with upright 400×250×200 mm boxes fits 3×4×5 = 60 boxes on a uniform grid. 50 boxes occupy 1 m³, or 83.3333% of 1.2 m³."}</p>
      <p>{"Uniform orthogonal grids only, not an optimal mixed-orientation packing algorithm. Counts are exact for that uniform grid under the entered ideal dimensions, not load approval. No weight, load-bearing, overhang, handling clearances, door passage, securement or stacking safety checks. Enter already reduced usable dimensions."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Measure the usable envelope.","Restrict orientation where required.","Understand the grid limitation."]} />
    <KeyTakeaways id="takeaways" items={["1,200×1,000×1,000 mm space with upright 400×250×200 mm boxes fits 3×4×5 = 60 boxes on a uniform grid. 50 boxes occupy 1 m³, or 83.3333% of 1.2 m³.","Uniform orthogonal grids only, not an optimal mixed-orientation packing algorithm. Counts are exact for that uniform grid under the entered ideal dimensions, not load approval. No weight, load-bearing, overhang, handling clearances, door passage, securement or stacking safety checks. Enter already reduced usable dimensions."]} />
    <Sources id="sources" sources={[{"title":"Representative internal dimensions, door openings and capacity","publisher":"DSV","href":"https://www.dsv.com/en/our-solutions/modes-of-transport/sea-freight/shipping-container-dimensions/dry-container"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
