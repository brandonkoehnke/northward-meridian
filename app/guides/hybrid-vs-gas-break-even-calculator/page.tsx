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

const slug="hybrid-vs-gas-break-even-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-hybrid-vs-gas-break-even-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Weight gallons rather than MPG"},{"id":"detail-2","label":"Enter marginal fuel price"},{"id":"detail-3","label":"Treat the premium as incremental"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Weight gallons rather than MPG"}>
      <p>{"An arithmetic average of city and highway MPG does not represent fuel use. Weight reciprocal MPG by distance."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Enter marginal fuel price"}>
      <p>{"Use the price you pay for the required grade. Compare scenarios at multiple fuel prices."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Treat the premium as incremental"}>
      <p>{"Compare equivalent purchase quotes; include non-fuel cost differences separately. No positive savings means a positive premium is never recovered under these assumptions."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Gallons = city miles / city MPG + highway miles / highway MPG. Annual net savings = avoided fuel cost − hybrid additional annual costs. Break-even years = premium / positive annual net savings."}</p>
      <p>{"6,000 city and 6,000 highway miles use 500 gallons at 20/30 MPG versus 300 at 40/40 MPG. At $4/gal, $800 annual fuel savings recover $3,000 in 3.75 years."}</p>
      <p>{"Fuel comparison only, plus entered premium and annual cost difference. No predicted resale, fuel prices, battery reliability or financing. Positive premium is assumed; a zero premium needs no recovery but operating savings can still be negative."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Weight gallons rather than MPG.","Enter marginal fuel price.","Treat the premium as incremental."]} />
    <KeyTakeaways id="takeaways" items={["6,000 city and 6,000 highway miles use 500 gallons at 20/30 MPG versus 300 at 40/40 MPG. At $4/gal, $800 annual fuel savings recover $3,000 in 3.75 years.","Fuel comparison only, plus entered premium and annual cost difference. No predicted resale, fuel prices, battery reliability or financing. Positive premium is assumed; a zero premium needs no recovery but operating savings can still be negative."]} />
    <Sources id="sources" sources={[{"title":"Fuel economy and fuel consumption","publisher":"EPA and U.S. Department of Energy","href":"https://www.fueleconomy.gov/feg/findacar.shtml"},{"title":"Electric vehicle fuel consumption label","publisher":"EPA and U.S. Department of Energy","href":"https://fueleconomy.gov/feg/label/learn-more-electric-label.shtml"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
