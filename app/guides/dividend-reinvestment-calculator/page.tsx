import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="dividend-reinvestment-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-dividend-reinvestment-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Enter actual distribution events"}, {"id": "detail-2", "label": "Choose a share convention"}, {"id": "detail-3", "label": "Compare value and cash separately"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Enter actual distribution events"}>
      <p className="[overflow-wrap:anywhere]">{"Enter one per-share distribution and one reinvestment price for each event in chronological order. The number of shares held before that event determines the cash received. The two paths use the same entered prices and distribution amounts."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Choose a share convention"}>
      <p className="[overflow-wrap:anywhere]">{"Fractional mode reinvests the full distribution at the stated price. Whole-share mode purchases only complete shares with that event's proceeds; remaining cash is carried separately and is not automatically spent at a later event. Check the broker's actual reinvestment rules."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare value and cash separately"}>
      <p className="[overflow-wrap:anywhere]">{"The final price is a separate input, not inferred from the last dividend. More shares do not guarantee higher ending value: the relative result depends on prices and future distributions. Taxes and reinvestment charges can change the actual comparison."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"For event j, distribution = prior shares * per-share dividend. Fractional added shares = distribution / event price; whole mode rounds down and retains that event's unused cash. Final value = shares * final price + retained cash."}</p>
      <p className="[overflow-wrap:anywhere]">{"100 shares receiving $1 per share at a $20 reinvestment price acquire 5 shares. At a final price of $20, both paths are worth $2,100, with different share and cash balances."}</p>
      <p className="[overflow-wrap:anywhere]">{"Same event prices and per-share distributions for both paths. Whole mode uses integer millionths of USD for floor calculations; retained cash earns no interest and is not reused. No taxes, brokerage rules, dividend guarantees or double-counted total returns."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Enter actual distribution events.", "Choose a share convention.", "Compare value and cash separately."]} />
    <KeyTakeaways id="takeaways" items={["100 shares receiving $1 per share at a $20 reinvestment price acquire 5 shares. At a final price of $20, both paths are worth $2,100, with different share and cash balances.", "Same event prices and per-share distributions for both paths. Whole mode uses integer millionths of USD for floor calculations; retained cash earns no interest and is not reused. No taxes, brokerage rules, dividend guarantees or double-counted total returns."]} />
    <Sources id="sources" sources={[{"title": "Dividend reinvestment plans and direct investing", "publisher": "SEC Investor.gov", "href": "https://www.investor.gov/introduction-investing/getting-started/investing-your-own/direct-investing"}, {"title": "Time value of money basics", "publisher": "OpenStax", "href": "https://openstax.org/books/principles-finance/pages/7-2-time-value-of-money-tvm-basics"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
