import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="401k-direct-indirect-rollover-withholding";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-401k-direct-indirect-rollover-withholding", "label": "Interactive tool"}, {"id": "detail-1", "label": "Identify the payee and eligibility before calculating"}, {"id": "detail-2", "label": "Replacing withheld cash is not the same as paying a fee"}, {"id": "detail-3", "label": "When the simple model does not apply"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Identify the payee and eligibility before calculating"}>
      <p>{"A direct rollover sends an eligible distribution to another eligible retirement plan or IRA. A check payable to the receiving plan can count as direct even if it is mailed to you. IRS guidance says mandatory withholding does not apply to direct rollovers."}</p>
      <p>{"For a fully taxable eligible employer retirement plan distribution paid to you, federal withholding is generally 20%; you can elect higher withholding. The tool uses actual net cash for the replacement calculation rather than assuming the standard rate always describes your check."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Replacing withheld cash is not the same as paying a fee"}>
      <p>{"Suppose the gross distribution is $10,000 and you receive $8,000. Rolling over the full gross amount requires $2,000 from other funds. If you roll over only the $8,000, the unrolled $2,000 can be taxable and may be subject to an additional tax. Withholding is a tax payment, not a final tax determination."}</p>
      <p>{"For a paid-to-you rollover the usual deadline is the 60th day after receipt. The tool uses elapsed calendar days supplied by you, not a date guessed from the statement. Exceptions or waivers may apply, but this checker does not determine them."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"When the simple model does not apply"}>
      <p>{"Confirm eligibility with both plan administrators before a distribution. Required minimum distributions, hardship withdrawals, deemed plan-loan distributions, Roth conversions and after-tax basis need separate analysis. The calculator does not compute final income tax or penalties."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm the distribution is eligible.", "Check the payee and actual net amount.", "Confirm the receiving plan and applicable deadline."]} />
    <KeyTakeaways id="takeaways" items={["A direct eligible rollover avoids mandatory federal withholding; a paid-to-you eligible distribution generally requires replacing withheld cash to roll over the full gross amount.", "Fully pre-tax eligible employer plan amounts only; no tax estimate, Roth conversion, IRA distribution or loan offset. Direct mode assumes the target is transferred directly; any separate payout needs its own analysis."]} />
    <Sources id="sources" sources={[{"title": "Rollovers of retirement plan and IRA distributions", "publisher": "IRS", "href": "https://www.irs.gov/retirement-plans/plan-participant-employee/rollovers-of-retirement-plan-and-ira-distributions"}, {"title": "Topic 413 — rollovers", "publisher": "IRS", "href": "https://www.irs.gov/taxtopics/tc413"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
