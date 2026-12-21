import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="home-insurance-deductible-break-even";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-home-insurance-deductible-break-even","label":"Interactive tool"},{"id":"detail-1","label":"Compare otherwise equivalent policies"},{"id":"detail-2","label":"Use an actual covered loss scenario"},{"id":"detail-3","label":"Check liquidity immediately"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare otherwise equivalent policies"}>
      <p>{"Confirm coverage limits, exclusions and settlement terms before comparing premiums. Different peril deductibles may apply."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use an actual covered loss scenario"}>
      <p>{"The deductible difference may not be incurred for a small loss. Enter a hypothetical amount before deductible."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check liquidity immediately"}>
      <p>{"Premium savings accumulate over time, but an event can occur tomorrow. Compare each deductible with cash available now."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Out-of-pocket per event = min(covered loss, deductible). Total scenario cost = years × annual premium + event count × out-of-pocket per event. Years of premium savings to recover one full deductible difference = deductible difference / positive annual premium savings."}</p>
      <p>{"A $300 annual premium reduction for increasing a deductible from $1,000 to $2,500 takes five claim-free years to accumulate the $1,500 difference. One covered loss of at least $2,500 uses that entire difference."}</p>
      <p>{"Identical coverage, limits and claim settlement basis assumed; fixed dollar per-occurrence deductible only, not catastrophe percentage or annual aggregate deductibles. Hypothetical event counts are not probabilities; excludes premium changes after claims, coverage exclusions and claim filing decisions."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare otherwise equivalent policies.","Use an actual covered loss scenario.","Check liquidity immediately."]} />
    <KeyTakeaways id="takeaways" items={["A $300 annual premium reduction for increasing a deductible from $1,000 to $2,500 takes five claim-free years to accumulate the $1,500 difference. One covered loss of at least $2,500 uses that entire difference.","Identical coverage, limits and claim settlement basis assumed; fixed dollar per-occurrence deductible only, not catastrophe percentage or annual aggregate deductibles. Hypothetical event counts are not probabilities; excludes premium changes after claims, coverage exclusions and claim filing decisions."]} />
    <Sources id="sources" sources={[{"title":"Homeowners insurance coverage and deductibles","publisher":"New York State Department of Financial Services","href":"https://www.dfs.ny.gov/consumers/help_for_homeowners/insurance/basic_coverage"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
