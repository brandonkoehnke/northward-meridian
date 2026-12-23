import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="net-present-value-payback-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-net-present-value-payback-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Build the cash-flow timeline"}, {"id": "detail-2", "label": "Match the discount rate to the period"}, {"id": "detail-3", "label": "Separate payback from lasting recovery"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Build the cash-flow timeline"}>
      <p className="[overflow-wrap:anywhere]">{"Enter the initial outlay first as a negative amount at time zero. Subsequent amounts occur at the ends of equal-length periods. Use zero for a period with no flow and include any actual terminal cash flow explicitly."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Match the discount rate to the period"}>
      <p className="[overflow-wrap:anywhere]">{"The entered rate applies to each period, not automatically each year. Each later flow is translated to present value, and NPV is their signed sum including the initial outlay. A negative rate is permitted within the stated numerical bounds."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Separate payback from lasting recovery"}>
      <p className="[overflow-wrap:anywhere]">{"The first nonnegative cumulative present value is a whole-period crossing, not a precise date within a period. A later outlay may reverse that crossing, and NPV covers the entire entered horizon. The calculation does not evaluate project risk or funding constraints."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"NPV = sum(CF_t/(1+r)^t), including CF_0. Payback is the first subsequent period with cumulative discounted flows >= 0; no within-period interpolation."}</p>
      <p className="[overflow-wrap:anywhere]">{"An initial outlay of $100 followed by $60 at the end of each of two periods, discounted at 10% per period, has NPV about $4.132231 and first discounted payback at period 2."}</p>
      <p className="[overflow-wrap:anywhere]">{"Initial outlay must be negative. Rate per period > -100% within stated bounds; equally spaced periods, no invented terminal value, no IRR, no investment approval. Near-zero cancellation within eight machine epsilons of absolute discounted flows is treated as zero."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Build the cash-flow timeline.", "Match the discount rate to the period.", "Separate payback from lasting recovery."]} />
    <KeyTakeaways id="takeaways" items={["An initial outlay of $100 followed by $60 at the end of each of two periods, discounted at 10% per period, has NPV about $4.132231 and first discounted payback at period 2.", "Initial outlay must be negative. Rate per period > -100% within stated bounds; equally spaced periods, no invented terminal value, no IRR, no investment approval. Near-zero cancellation within eight machine epsilons of absolute discounted flows is treated as zero."]} />
    <Sources id="sources" sources={[{"title": "Net present value method", "publisher": "OpenStax", "href": "https://openstax.org/books/principles-finance-2e/pages/16-2-net-present-value-npv-method"}, {"title": "Discounted payback and alternative methods", "publisher": "OpenStax", "href": "https://openstax.org/books/principles-finance-2e/pages/16-4-alternative-methods"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
