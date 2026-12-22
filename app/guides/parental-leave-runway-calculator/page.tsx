import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="parental-leave-runway-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-parental-leave-runway-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Confirm pay and leave durations"},{"id":"detail-2","label":"Use a weekly household budget"},{"id":"detail-3","label":"Check the lowest cash point"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Confirm pay and leave durations"}>
      <p>{"Use written employer and benefit terms; unpaid job protection and paid benefits are distinct. Do not assume a federal or state entitlement from entered weeks."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use a weekly household budget"}>
      <p>{"Include premiums, medical out-of-pocket costs, debt obligations and other expected expenses. Use verified net pay rather than a gross percentage if available."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check the lowest cash point"}>
      <p>{"A later surplus may restore the reserve but cannot fund an earlier deficit. The minimum path cash determines additional upfront funds needed."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Start cash = liquid cash − one-time costs. Each phase weekly net = leave pay + other income − phase expenses. Apply sequential durations, inspect each phase endpoint and the minimum cash along the piecewise path. Additional required initial cash = max(0, reserve floor − minimum cash). Lost take-home pay = weeks × (usual pay − leave pay)."}</p>
      <p>{"Six weeks at $600 net leave pay plus $500 other income meet $1,100 weekly expenses. Six further weeks with no leave pay draw $3,600. After a $1,500 initial cost, $10,000 starting cash ends at $4,900."}</p>
      <p>{"Sequential household cash scenarios, not FMLA, state paid-leave, employer benefit eligibility or employment/legal advice. Enter actual net payment amounts and durations; benefits may arrive late or have waiting periods. No tax, disability, medical advice or childcare eligibility model; include actual costs separately."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm pay and leave durations.","Use a weekly household budget.","Check the lowest cash point."]} />
    <KeyTakeaways id="takeaways" items={["Six weeks at $600 net leave pay plus $500 other income meet $1,100 weekly expenses. Six further weeks with no leave pay draw $3,600. After a $1,500 initial cost, $10,000 starting cash ends at $4,900.","Sequential household cash scenarios, not FMLA, state paid-leave, employer benefit eligibility or employment/legal advice. Enter actual net payment amounts and durations; benefits may arrive late or have waiting periods. No tax, disability, medical advice or childcare eligibility model; include actual costs separately."]} />
    <Sources id="sources" sources={[{"title":"Family and Medical Leave Act employee guide","publisher":"U.S. Department of Labor","href":"https://www.dol.gov/agencies/whd/fmla/employee-guide/"},{"title":"Building an emergency fund","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
