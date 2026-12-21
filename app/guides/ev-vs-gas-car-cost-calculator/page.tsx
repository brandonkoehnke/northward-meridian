import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="ev-vs-gas-car-cost-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-ev-vs-gas-car-cost-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Choose the same mileage and horizon"},{"id":"detail-2","label":"Use billed charging energy"},{"id":"detail-3","label":"Enter all vehicle-specific costs"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose the same mileage and horizon"}>
      <p>{"Fuel savings depend on distance; equal years and comparable vehicle use avoid an unfair comparison."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use billed charging energy"}>
      <p>{"Home and public charging have different tariffs. Public share is a fraction of kWh, not trips. If using measured battery-only consumption, account for charging losses before entering."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Enter all vehicle-specific costs"}>
      <p>{"Use written out-the-door quotes and conservative resale scenarios. Only enter incentives that have been independently verified and are not already in the quote."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Annual EV energy = miles × billed kWh/100 mi ÷ 100; weighted electric rate uses the fraction of billed energy at each price. Annual gas gallons = miles/mpg. Total = net upfront + annual energy and other costs × years − resale."}</p>
      <p>{"At 12,000 miles per year, 30 billed kWh/100 mi and a blended $0.20/kWh, annual EV energy costs $720. A 30-mpg gas car at $3.50/gal costs $1,400."}</p>
      <p>{"Cash purchases and constant prices; no financing, discounting, tax incentive eligibility or predicted resale. Use wall/billed energy per mile including charging losses; do not add losses again to a wall-based rating. Enter separate time/session fees in annual other costs."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose the same mileage and horizon.","Use billed charging energy.","Enter all vehicle-specific costs."]} />
    <KeyTakeaways id="takeaways" items={["At 12,000 miles per year, 30 billed kWh/100 mi and a blended $0.20/kWh, annual EV energy costs $720. A 30-mpg gas car at $3.50/gal costs $1,400.","Cash purchases and constant prices; no financing, discounting, tax incentive eligibility or predicted resale. Use wall/billed energy per mile including charging losses; do not add losses again to a wall-based rating. Enter separate time/session fees in annual other costs."]} />
    <Sources id="sources" sources={[{"title":"Electric vehicle fuel consumption label","publisher":"EPA and U.S. Department of Energy","href":"https://fueleconomy.gov/feg/label/learn-more-electric-label.shtml"},{"title":"Financing and leasing contract considerations","publisher":"Federal Trade Commission","href":"https://consumer.ftc.gov/articles/financing-or-leasing-car"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
