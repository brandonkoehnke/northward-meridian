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
const slug="software-subscription-seat-utilization";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-software-subscription-seat-utilization", "label": "Interactive tool"}, {"id": "detail-1", "label": "Distinguish paid, assigned and active seats"}, {"id": "detail-2", "label": "Model the contractual floor"}, {"id": "detail-3", "label": "Reserve capacity for expected work"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Distinguish paid, assigned and active seats"}>
      <p>{"An assigned license may be dormant, while an active user may require access for periodic work. Use a defensible activity window and business owner review."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Model the contractual floor"}>
      <p>{"Enter minimum seat commitments and the months until a permitted change. Removing an assignment may not immediately reduce the invoice."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Reserve capacity for expected work"}>
      <p>{"Include growth and operational buffer. Check the effect on access, retention and data before canceling seats."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Target paid seats = max(contract minimum, active seats + buffer). Current horizon cost = current seats × rate × months. Revised cost uses current seats during the locked period, target seats afterward, and a change cost only if a change occurs within the horizon."}</p>
      <p>{"50 seats at $15/month, 32 active, a three-seat buffer and three locked months: reducing to 35 seats for nine months saves $2,025 before a $25 change cost, or $2,000 net."}</p>
      <p>{"Assumes a constant per-seat price and a confirmed date when both increases or reductions may take effect. No tier pricing, proration, tax, true-up, concurrent-license interpretation or entitlement determination. A zero active count has no cost-per-active-seat denominator. Verify usage, contractual commitment and access needs before changing licenses."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Distinguish paid, assigned and active seats.", "Model the contractual floor.", "Reserve capacity for expected work."]} />
    <KeyTakeaways id="takeaways" items={["50 seats at $15/month, 32 active, a three-seat buffer and three locked months: reducing to 35 seats for nine months saves $2,025 before a $25 change cost, or $2,000 net.", "Assumes a constant per-seat price and a confirmed date when both increases or reductions may take effect. No tier pricing, proration, tax, true-up, concurrent-license interpretation or entitlement determination. A zero active count has no cost-per-active-seat denominator. Verify usage, contractual commitment and access needs before changing licenses."]} />
    <Sources id="sources" sources={[{"title": "Manage subscription licenses and assignments", "publisher": "Microsoft Learn", "href": "https://learn.microsoft.com/en-us/microsoft-365/commerce/buy-licenses"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
