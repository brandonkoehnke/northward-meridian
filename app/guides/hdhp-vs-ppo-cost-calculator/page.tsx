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

const slug="hdhp-vs-ppo-cost-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-hdhp-vs-ppo-cost-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use comparable coverage tiers"},{"id":"detail-2","label":"Use negotiated allowed charges"},{"id":"detail-3","label":"Review employer funding separately"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use comparable coverage tiers"}>
      <p>{"Read both Summary of Benefits and Coverage documents for the same covered people and use applicable deductible and cap, not an individual limit for family spending."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use negotiated allowed charges"}>
      <p>{"Do not enter the provider list price or your current copay as the full allowed charge. This simplified path cannot reproduce separate drug or service schedules."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Review employer funding separately"}>
      <p>{"Include only confirmed funding that is retained or fully usable in the scenario. Compare gross premium-plus-member spending even if an account contribution lowers economic cost."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Member cost = min(out-of-pocket maximum, min(allowed charges, deductible) + coinsurance × max(0, allowed charges − deductible)). Gross cost = premiums + member cost. Net modeled economic cost subtracts verified employer account funding retained or fully usable; show gross cash separately."}</p>
      <p>{"At $5,000 allowed charges, an entered $3,000 deductible and 20% coinsurance produce $3,400 member cost, before premiums and account funding. The PPO example with $750 deductible and 20% coinsurance produces $1,600."}</p>
      <p>{"Simplified single deductible, coinsurance and OOP cap for covered in-network claims on the same tier. No separate copays, prescriptions, embedded family limits, out-of-network care, noncovered services or HSA eligibility. Actual allowed charges may differ by network. Employer funding may be restricted and is not cash wages. No medical or plan selection directive."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use comparable coverage tiers.","Use negotiated allowed charges.","Review employer funding separately."]} />
    <KeyTakeaways id="takeaways" items={["At $5,000 allowed charges, an entered $3,000 deductible and 20% coinsurance produce $3,400 member cost, before premiums and account funding. The PPO example with $750 deductible and 20% coinsurance produces $1,600.","Simplified single deductible, coinsurance and OOP cap for covered in-network claims on the same tier. No separate copays, prescriptions, embedded family limits, out-of-network care, noncovered services or HSA eligibility. Actual allowed charges may differ by network. Employer funding may be restricted and is not cash wages. No medical or plan selection directive."]} />
    <Sources id="sources" sources={[{"title":"Your total costs for health care","publisher":"HealthCare.gov","href":"https://www.healthcare.gov/choose-a-plan/your-total-costs/"},{"title":"Summary of Benefits and Coverage","publisher":"HealthCare.gov","href":"https://www.healthcare.gov/health-care-law-protections/summary-of-benefits-and-coverage/"},{"title":"Health savings accounts and other tax-favored health plans, Publication 969","publisher":"Internal Revenue Service","href":"https://www.irs.gov/publications/p969"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
