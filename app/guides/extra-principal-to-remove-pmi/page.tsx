import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="extra-principal-to-remove-pmi";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-extra-principal-to-remove-pmi", "label": "Interactive tool"}, {"id": "detail-1", "label": "Find the correct original value"}, {"id": "detail-2", "label": "Separate borrower request from automatic termination"}, {"id": "detail-3", "label": "Ask the servicer before paying extra"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Find the correct original value"}>
      <p>{"For many conventional borrower-paid PMI loans covered by the Homeowners Protection Act, the 80% borrower-request threshold uses original value, generally the lower of purchase price and original appraisal; for a refinance it is generally the refinance appraisal. Do not use a current online home-value estimate unless your servicer confirms an alternative investor rule."}</p>
      <p>{"FHA, VA, lender-paid mortgage insurance and certain high-risk or other nonstandard loans can have different requirements. The tool intentionally stops for those cases."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Separate borrower request from automatic termination"}>
      <p>{"If the covered loan reaches 80% of original value through scheduled or extra payments, you may request cancellation, subject to conditions such as a written request, payment history, current payments, no junior liens and evidence of value as required. The 78% automatic termination rule generally refers to the scheduled balance date, not simply today’s actual balance. Midpoint rules can also apply."}</p>
      <p>{"For an original value of $300,000, the 80% reference is $240,000. A $252,000 balance needs $12,000 additional principal to reach that reference. This is arithmetic, not confirmation that PMI will be removed."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Ask the servicer before paying extra"}>
      <p>{"The current annual PMI expense is provided for context only. Extra principal is not an expense equal to a fee; it reduces debt and liquidity. Compare your options and ask for exact cancellation requirements, effective date and appraisal charges before sending funds. A canceled PMI payment may not change other escrow components."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm the loan is covered.", "Read your PMI disclosure and current principal.", "Request written cancellation conditions and costs."]} />
    <KeyTakeaways id="takeaways" items={["For a covered conventional borrower-paid PMI loan, calculate 80% of applicable original value and verify the other cancellation requirements. The 78% automatic rule refers to scheduled principal.", "80/78 arithmetic only, not a right-to-cancel determination. Threshold rounded down to cents; verify your original value and servicer requirements."]} />
    <Sources id="sources" sources={[{"title": "When can I remove private mortgage insurance?", "publisher": "CFPB", "href": "https://www.consumerfinance.gov/ask-cfpb/when-can-i-remove-private-mortgage-insurance-pmi-from-my-loan-en-202/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
