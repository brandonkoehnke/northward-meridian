import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import { localeAlternates } from "@/lib/locales";
import GuideTool from "./GuideTool";
const slug="bulk-buying-spoilage-break-even";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-bulk-buying-spoilage-break-even", "label": "Interactive tool"}, {"id": "detail-1", "label": "Compare identical units"}, {"id": "detail-2", "label": "Estimate waste conservatively"}, {"id": "detail-3", "label": "Add incremental storage cost"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare identical units"}>
      <p>{"Convert both quantities to the same unit of weight, volume or count before entering them. A unit may be a pound, ounce, liter or item."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Estimate waste conservatively"}>
      <p>{"Use your own consumption history. Never consume unsafe food to achieve a cost target; check authoritative storage guidance and packaging instructions."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Add incremental storage cost"}>
      <p>{"Include extra freezer or packaging expenses attributable to the bulk package if known. Do not allocate the entire cost of an appliance that you would own anyway."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Consumed quantity = package quantity × (1 − wasted fraction). Effective unit cost = package and incremental storage cost / consumed quantity. Bulk break-even waste = 1 − bulk total cost / (bulk quantity × small effective unit cost)."}</p>
      <p>{"A $6 two-unit pack costs $3 per consumed unit without waste. A $22 ten-unit pack with $1 storage cost and 20% waste costs $2.875 per consumed unit. Break-even waste is about 23.33%."}</p>
      <p>{"Use identical units and comparable goods. Enter only safely usable quantities; no food shelf-life, temperature, food safety or spoilage prediction. Assumes fractional average waste over repeated purchases; no discounting, storage capacity optimization or quantity rounding."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare identical units.", "Estimate waste conservatively.", "Add incremental storage cost."]} />
    <KeyTakeaways id="takeaways" items={["A $6 two-unit pack costs $3 per consumed unit without waste. A $22 ten-unit pack with $1 storage cost and 20% waste costs $2.875 per consumed unit. Break-even waste is about 23.33%.", "Use identical units and comparable goods. Enter only safely usable quantities; no food shelf-life, temperature, food safety or spoilage prediction. Assumes fractional average waste over repeated purchases; no discounting, storage capacity optimization or quantity rounding."]} />
    <Sources id="sources" sources={[{"title": "FoodKeeper storage guidance", "publisher": "USDA Food Safety and Inspection Service", "href": "https://www.foodsafety.gov/keep-food-safe/foodkeeper-app"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
