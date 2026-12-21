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

const slug="mortgage-escrow-shortage-payment-increase";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-mortgage-escrow-shortage-payment-increase", "label": "Interactive tool"}, {"id": "detail-1", "label": "Read the escrow analysis in two parts"}, {"id": "detail-2", "label": "Reconcile the statement"}, {"id": "detail-3", "label": "After the shortage is repaid"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Read the escrow analysis in two parts"}>
      <p>{"A shortage represents a projected shortfall against the required escrow balance; a deficiency is a negative balance. They are not interchangeable. A new analysis can raise the recurring contribution because taxes or insurance changed and separately collect a shortage. Even a lump-sum shortage payment would not reverse the higher ongoing amount."}</p>
      <p>{"Regulation X limits the shortage repayment options a servicer may require. For a shortage at least as large as one monthly escrow payment, the servicer may leave it or collect equal installments over at least twelve months. Smaller shortages have an additional short repayment option. Use the actual statement term rather than treating this model as a legal entitlement."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Reconcile the statement"}>
      <p>{"Divide projected annual disbursements by twelve and add any specifically identified ongoing adjustment. Divide the stated shortage by the repayment months. Add principal and interest to both. For example, a $50 ongoing increase and $100 temporary recovery add $150 per month."}</p>
      <p>{"If the result differs from the statement, check cushions, prior deficits, changes to principal and interest, timing of disbursements or separately charged items. Do not add a projected cushion twice if it is already included in the shortage. Ask for the full annual escrow analysis and an explanation of any unexplained amount."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"After the shortage is repaid"}>
      <p>{"The modeled post-shortage payment assumes the new recurring amount stays unchanged. A future analysis, insurance renewal or tax change can alter it. Confirm the actual schedule with the servicer before budgeting a reduction."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Find the shortage and repayment term on the statement.", "Compare old and new ongoing escrow.", "Ask the servicer to explain any residual difference."]} />
    <KeyTakeaways id="takeaways" items={["Separate the recurring escrow increase from temporary shortage recovery. The shortage portion can disappear when repaid; changed taxes or insurance may keep the recurring payment higher.", "Statement reconciliation only; excludes adjustable-rate changes, deficiencies, timing/cushion reconstruction and legal determinations."]} />
    <Sources id="sources" sources={[{"title": "Mortgage servicing FAQs — escrow shortages", "publisher": "CFPB", "href": "https://www.consumerfinance.gov/compliance/compliance-resources/mortgage-resources/mortserv/mortgage-servicing-faqs/"}, {"title": "Escrow accounts, Regulation X", "publisher": "CFPB", "href": "https://www.consumerfinance.gov/rules-policy/regulations/1024/17/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
