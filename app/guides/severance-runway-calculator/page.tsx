import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="severance-runway-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-severance-runway-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use net cash and payment dates"},{"id":"detail-2","label":"Separate temporary and ongoing income"},{"id":"detail-3","label":"Reserve a floor and stress-test costs"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use net cash and payment dates"}>
      <p>{"Severance may be paid in installments or conditioned on an agreement. This version assumes the entered net lump sum is available at the start."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Separate temporary and ongoing income"}>
      <p>{"Use verified after-tax income, including benefits only after checking eligibility and timing. Temporary income ends after the entered months."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Reserve a floor and stress-test costs"}>
      <p>{"Include health premiums, debt obligations and transition expenses. Run a second case without uncertain income."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Starting cash = current cash + net severance − one-time costs. Available cash above floor funds monthly burn. During the temporary phase use expenses − ongoing − temporary income; after it ends use expenses − ongoing income. First floor crossing follows the piecewise cash path; horizon shortfall is modeled without assuming new borrowing."}</p>
      <p>{"With $23,000 after severance and transition costs, $18,000 is above a $5,000 floor. Four months of $2,000 net burn use $8,000; the remaining $10,000 lasts about 3.33 months at $3,000 net burn."}</p>
      <p>{"Cash-flow estimate with upfront net severance, evenly spread monthly income and expenses, no tax estimate, unemployment eligibility, benefits award, termination rights or payment timing prediction. Enter only income actually available; if cash runs below zero, the model shows a funding deficit, not an approved loan."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use net cash and payment dates.","Separate temporary and ongoing income.","Reserve a floor and stress-test costs."]} />
    <KeyTakeaways id="takeaways" items={["With $23,000 after severance and transition costs, $18,000 is above a $5,000 floor. Four months of $2,000 net burn use $8,000; the remaining $10,000 lasts about 3.33 months at $3,000 net burn.","Cash-flow estimate with upfront net severance, evenly spread monthly income and expenses, no tax estimate, unemployment eligibility, benefits award, termination rights or payment timing prediction. Enter only income actually available; if cash runs below zero, the model shows a funding deficit, not an approved loan."]} />
    <Sources id="sources" sources={[{"title":"Severance pay agreements","publisher":"U.S. Department of Labor","href":"https://www.dol.gov/general/topic/benefits-other/severancepay"},{"title":"Building an emergency fund","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
