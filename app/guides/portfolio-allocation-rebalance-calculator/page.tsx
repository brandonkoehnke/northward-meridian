import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="portfolio-allocation-rebalance-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-portfolio-allocation-rebalance-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Enter the allocation you intend to compare"}, {"id": "detail-2", "label": "Read positive and negative adjustments"}, {"id": "detail-3", "label": "Reconcile cents and constraints"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Enter the allocation you intend to compare"}>
      <p className="[overflow-wrap:anywhere]">{"Provide current dollar amounts and target percentages in matching asset order. The calculator does not choose an allocation for you. Add available new cash separately, without counting it in the current amounts."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Read positive and negative adjustments"}>
      <p className="[overflow-wrap:anywhere]">{"A positive difference means an amount is below its arithmetic target; a negative difference means it is above. The table expresses target dollars, not security quantities, and may require decreases even when new money is available."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Reconcile cents and constraints"}>
      <p className="[overflow-wrap:anywhere]">{"Targets are apportioned in whole cents using largest remainders, with ties settled by input order. The sum of target dollars equals the total including new cash. Actual trading constraints, costs, taxes and minimum lots are outside the model."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Total = current assets + new cash; target cents = total cents * weight basis points / 10,000, apportioned by largest fractional remainder. Adjustment = target cents - current cents."}</p>
      <p className="[overflow-wrap:anywhere]">{"For $800 and $200 current amounts, a 60%/40% target and no additional cash give targets $600/$400 and signed adjustments -$200/+$200."}</p>
      <p className="[overflow-wrap:anywhere]">{"Nonnegative amounts to cents, target weights to 0.01 percentage point summing exactly to 100%, deterministic cent remainder by input order. No recommended allocation, asset selection, tax lots, transaction costs or trade execution."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Enter the allocation you intend to compare.", "Read positive and negative adjustments.", "Reconcile cents and constraints."]} />
    <KeyTakeaways id="takeaways" items={["For $800 and $200 current amounts, a 60%/40% target and no additional cash give targets $600/$400 and signed adjustments -$200/+$200.", "Nonnegative amounts to cents, target weights to 0.01 percentage point summing exactly to 100%, deterministic cent remainder by input order. No recommended allocation, asset selection, tax lots, transaction costs or trade execution."]} />
    <Sources id="sources" sources={[{"title": "Asset allocation, diversification and rebalancing", "publisher": "SEC Investor.gov", "href": "https://www.investor.gov/additional-resources/general-resources/publications-research/info-sheets/beginners-guide-asset"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
