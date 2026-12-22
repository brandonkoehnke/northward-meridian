import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="window-replacement-energy-payback";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-window-replacement-energy-payback","label":"Interactive tool"},{"id":"detail-1","label":"Compare complete quotes"},{"id":"detail-2","label":"Ask for an incremental savings range"},{"id":"detail-3","label":"Treat comfort and condition separately"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare complete quotes"}>
      <p>{"If repair is the alternative, include its cost and compare the replacement savings against the repaired condition, not the unrepaired windows."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Ask for an incremental savings range"}>
      <p>{"Use a home-specific assessment or credible modeled estimate. Whole-house national averages do not predict your windows."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Treat comfort and condition separately"}>
      <p>{"A long energy-only payback may not capture moisture, safety, operability or comfort. Resolve defects with qualified professionals."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Incremental project cost = replacement − verified rebate − repair. Horizon net advantage = annual incremental savings × years − incremental cost. Divide positive additional cost by positive savings for simple payback."}</p>
      <p>{"A $12,000 replacement compared with $2,000 repair has a $10,000 premium. At $150–$400 annual incremental savings, simple payback ranges from about 25 to 66.7 years."}</p>
      <p>{"Energy-only, constant entered savings; no heat-loss, air leakage, climate or contractor performance model. No financing, time discounting or predicted resale. Non-energy issues such as damage, water entry and comfort require separate assessment."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare complete quotes.","Ask for an incremental savings range.","Treat comfort and condition separately."]} />
    <KeyTakeaways id="takeaways" items={["A $12,000 replacement compared with $2,000 repair has a $10,000 premium. At $150–$400 annual incremental savings, simple payback ranges from about 25 to 66.7 years.","Energy-only, constant entered savings; no heat-loss, air leakage, climate or contractor performance model. No financing, time discounting or predicted resale. Non-energy issues such as damage, water entry and comfort require separate assessment."]} />
    <Sources id="sources" sources={[{"title":"Window, door and skylight performance","publisher":"ENERGY STAR","href":"https://www.energystar.gov/products/res_windows_doors_skylights"},{"title":"Home energy usage assessment","publisher":"ENERGY STAR","href":"https://www.energystar.gov/campaign/home-energy-yardstick/how-it-works"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
