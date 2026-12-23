import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="investment-fee-impact-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-investment-fee-impact-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Keep both investment scenarios comparable"}, {"id": "detail-2", "label": "Distinguish fee dollars from ending balance drag"}, {"id": "detail-3", "label": "Match the model to fee disclosures"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Keep both investment scenarios comparable"}>
      <p className="[overflow-wrap:anywhere]">{"Use the same starting balance, end-of-year deposits and hypothetical gross return. Enter annual fees separately. A comparison that changes the underlying returns or deposit schedule at the same time does not isolate the fee assumption."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Distinguish fee dollars from ending balance drag"}>
      <p className="[overflow-wrap:anywhere]">{"Fees paid are the sum of deductions over the entered years. The no-fee balance minus the fee scenario balance also reflects subsequent growth that the removed money would have experienced. Under negative returns, foregone growth can be negative; it is not an extra charge."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Match the model to fee disclosures"}>
      <p className="[overflow-wrap:anywhere]">{"This example applies a fee once per year after growth, before the next deposit. Funds may accrue expenses daily or assess flat fees; check disclosures for actual timing and fee basis. No scenario is a prediction of realized returns."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"B_t = B_(t-1)(1+r)(1-f) + D; fee_t = B_(t-1)(1+r)f. Balance drag = no-fee ending balance minus scenario ending balance. Foregone growth = drag minus fees paid."}</p>
      <p className="[overflow-wrap:anywhere]">{"A $10,000 investment growing 10% for one year ends at $11,000 without fees and $10,890 with a 1% fee applied after growth. The fee is $110."}</p>
      <p className="[overflow-wrap:anywhere]">{"Constant entered annual returns and annual fees, contributions at year end after fees, no taxes, transaction costs, forecasts or product advice. Values are unrounded internally and shown to six decimal places, not statement-level cents."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Keep both investment scenarios comparable.", "Distinguish fee dollars from ending balance drag.", "Match the model to fee disclosures."]} />
    <KeyTakeaways id="takeaways" items={["A $10,000 investment growing 10% for one year ends at $11,000 without fees and $10,890 with a 1% fee applied after growth. The fee is $110.", "Constant entered annual returns and annual fees, contributions at year end after fees, no taxes, transaction costs, forecasts or product advice. Values are unrounded internally and shown to six decimal places, not statement-level cents."]} />
    <Sources id="sources" sources={[{"title": "How fees and expenses affect your investment portfolio", "publisher": "SEC Investor.gov", "href": "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/updated"}, {"title": "Time value of money basics", "publisher": "OpenStax", "href": "https://openstax.org/books/principles-finance/pages/7-2-time-value-of-money-tvm-basics"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
