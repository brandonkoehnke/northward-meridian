import type { Metadata } from "next";
import { localeAlternates } from "@/lib/locales";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="repair-or-replace-car-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-repair-or-replace-car-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use an executable repair quote"},{"id":"detail-2","label":"Use consistent sale values"},{"id":"detail-3","label":"Stress-test repair and resale"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use an executable repair quote"}>
      <p>{"Include diagnosis and required repair work; do not use the repair bill alone as the decision rule. An unsafe vehicle needs professional assessment regardless of modeled cost."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use consistent sale values"}>
      <p>{"The current car sale value is a cash inflow only if replaced now. Both choices include terminal resale, even when you plan to keep the car."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Stress-test repair and resale"}>
      <p>{"Use low and high repair scenarios, and change the resale estimate separately. A small modeled difference is not a reliability prediction."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Keep cost = repair now + future repairs + other operating costs − ending sale. Replace cost = down + loan cash paid + ending debt + operating costs − sale today − ending sale. Compare both over the same months."}</p>
      <p>{"At 36 months the illustrative repair costs are $8,500 to $11,500; replacing costs $9,000 at a zero note rate, before changing any quotes."}</p>
      <p>{"Existing car assumed owned outright; pay off or separately model an existing loan. Future repairs are scenarios, not failure probabilities. Cash flows are nominal, no tax estimates, discounting or credit approval; enter all taxes and fees in quotes."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use an executable repair quote.","Use consistent sale values.","Stress-test repair and resale."]} />
    <KeyTakeaways id="takeaways" items={["At 36 months the illustrative repair costs are $8,500 to $11,500; replacing costs $9,000 at a zero note rate, before changing any quotes.","Existing car assumed owned outright; pay off or separately model an existing loan. Future repairs are scenarios, not failure probabilities. Cash flows are nominal, no tax estimates, discounting or credit approval; enter all taxes and fees in quotes."]} />
    <Sources id="sources" sources={[{"title":"Financing and leasing contract considerations","publisher":"Federal Trade Commission","href":"https://consumer.ftc.gov/articles/financing-or-leasing-car"},{"title":"Compare auto loan offers and total costs","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/ask-cfpb/how-do-i-compare-auto-loan-offers-what-should-i-look-at-besides-the-monthly-payment-en-753/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
