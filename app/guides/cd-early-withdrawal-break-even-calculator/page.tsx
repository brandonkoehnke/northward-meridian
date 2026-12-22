import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="cd-early-withdrawal-break-even-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-cd-early-withdrawal-break-even-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use the actual redemption quote"},{"id":"detail-2","label":"Match the remaining term"},{"id":"detail-3","label":"Check the break-even yield"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use the actual redemption quote"}>
      <p>{"The penalty can depend on account terms and may exceed accumulated interest. Ask the bank for the amount available today."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Match the remaining term"}>
      <p>{"A higher APY over a longer lockup is not directly comparable. Enter a replacement yield available through the original maturity date."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check the break-even yield"}>
      <p>{"If the penalty consumes all proceeds there is no finite replacement yield for a positive existing balance; consider liquidity and account rules separately."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Keep maturity = current balance × (1 + old APY)^(months/12). Switch maturity = (current balance − penalty) × (1 + new APY)^(months/12). Break-even replacement APY = (keep maturity / net proceeds)^(12/months) − 1."}</p>
      <p>{"A $20,000 CD earning 3% APY grows to $20,600 in one year. After a $300 early withdrawal penalty, $19,700 at 5% grows to $20,685, an $85 gross advantage."}</p>
      <p>{"Pre-tax effective annual yields, no assumed account offers, deposit insurance determination or future rate prediction. Replacement yield must be available over the identical horizon with comparable liquidity; enter the actual quoted net penalty. No automatic renewal, early withdrawal eligibility or penalty tax deduction modeling."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use the actual redemption quote.","Match the remaining term.","Check the break-even yield."]} />
    <KeyTakeaways id="takeaways" items={["A $20,000 CD earning 3% APY grows to $20,600 in one year. After a $300 early withdrawal penalty, $19,700 at 5% grows to $20,685, an $85 gross advantage.","Pre-tax effective annual yields, no assumed account offers, deposit insurance determination or future rate prediction. Replacement yield must be available over the identical horizon with comparable liquidity; enter the actual quoted net penalty. No automatic renewal, early withdrawal eligibility or penalty tax deduction modeling."]} />
    <Sources id="sources" sources={[{"title":"Certificate of deposit maturity and withdrawal penalties","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/ask-cfpb/what-is-a-certificate-of-deposit-cd-en-917/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
