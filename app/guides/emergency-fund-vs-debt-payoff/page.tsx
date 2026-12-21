import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="emergency-fund-vs-debt-payoff";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-emergency-fund-vs-debt-payoff","label":"Interactive tool"},{"id":"detail-1","label":"Set a realistic reserve floor"},{"id":"detail-2","label":"Match resources across alternatives"},{"id":"detail-3","label":"Read liquidity alongside net position"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Set a realistic reserve floor"}>
      <p>{"Consider irregular expenses and income uncertainty. The payoff scenario never uses starting cash below that floor."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Match resources across alternatives"}>
      <p>{"Both strategies begin with the same cash and debt and use the same monthly budget; unused debt payments remain in savings."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Read liquidity alongside net position"}>
      <p>{"Lower interest can improve modeled net position while leaving less accessible cash. Review ending cash and remaining debt independently."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Keep scenario retains starting cash; payoff scenario applies min(debt, max(0, cash − floor)) immediately. Each uses the same recurring budget; the debt receives up to the entered payment and unused budget goes to cash. Compare cash minus remaining debt and interest paid."}</p>
      <p>{"With $15,000 cash and a $10,000 reserve floor, at most $5,000 can be applied immediately to a $10,000 debt. Both scenarios allocate $800/month, including the $500 debt payment while owed."}</p>
      <p>{"Single debt, fixed note rate, monthly end-period interest/payment, no savings yield or new borrowing, no minimum-payment changes. Enter an affordable contractual payment. Interest or liquidity advantage does not establish a personal recommendation; reserve floor is user selected."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Set a realistic reserve floor.","Match resources across alternatives.","Read liquidity alongside net position."]} />
    <KeyTakeaways id="takeaways" items={["With $15,000 cash and a $10,000 reserve floor, at most $5,000 can be applied immediately to a $10,000 debt. Both scenarios allocate $800/month, including the $500 debt payment while owed.","Single debt, fixed note rate, monthly end-period interest/payment, no savings yield or new borrowing, no minimum-payment changes. Enter an affordable contractual payment. Interest or liquidity advantage does not establish a personal recommendation; reserve floor is user selected."]} />
    <Sources id="sources" sources={[{"title":"Building an emergency fund","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/"},{"title":"Debt consolidation costs and alternatives","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/ask-cfpb/what-do-i-need-to-know-if-im-thinking-about-consolidating-my-credit-card-debt-en-1861/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
