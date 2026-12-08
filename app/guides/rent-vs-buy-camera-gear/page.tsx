import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";
const slug="rent-vs-buy-camera-gear";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-rent-vs-buy-camera-gear", "label": "Interactive tool"}, {"id": "detail-1", "label": "Compare equivalent equipment and projects"}, {"id": "detail-2", "label": "Resale changes the ownership cost"}, {"id": "detail-3", "label": "Evaluate repeat use"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare equivalent equipment and projects"}>
      <p>{"Use a rental quote for the actual duration including delivery, damage waiver, tax and any required accessory. The purchase side should include the same equipment and ownership expenses; avoid pricing a kit against a body alone."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Resale changes the ownership cost"}>
      <p>{"Net ownership cost is acquisition and maintenance less net resale proceeds. With $650 resale, 10% selling fees and $25 shipping, net resale is $560. Compare total cost at a common horizon; resale is uncertain and cash tied up in gear is not modeled unless included in ownership costs."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Evaluate repeat use"}>
      <p>{"The crossover is the first whole project count where the modeled rental cost exceeds ownership. Real rental terms, damage exposure, deposits and late fees matter; a deposit refunded in full is not a cost. Keep gear availability and project schedule separate from economics."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Obtain actual comparable quotes.", "Enter conservative resale and all fees.", "Read shipping, damage and return conditions."]} />
    <KeyTakeaways id="takeaways" items={["Compare actual equipment rental and purchase quotes with repeat projects, resale fees, maintenance and one-time purchase costs.", "No price database, equipment suitability or resale guarantee."]} />
    <Sources id="sources" sources={[{"title": "Rental agreement and shipping terms", "publisher": "Lensrentals", "href": "https://www.lensrentals.com/rental-agreement"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
