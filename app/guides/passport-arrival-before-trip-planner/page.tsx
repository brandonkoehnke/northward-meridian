import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="passport-arrival-before-trip-planner";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-passport-arrival-before-trip-planner", "label": "Interactive tool"}, {"id": "detail-1", "label": "Separate agency processing from mailing"}, {"id": "detail-2", "label": "Compare a range with a travel buffer"}, {"id": "detail-3", "label": "Confirm the actual travel requirements"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Separate agency processing from mailing"}>
      <p>{"The State Department currently lists routine processing at four to six weeks and expedited at two to three weeks, as reviewed December 8, 2026. These are estimates for processing at an agency or center, excluding mailing. Its published guidance also allows up to two weeks for each mailing direction; confirm current guidance before using these numbers. Requests for more information or other delays can extend the time."}</p>
      <p>{"Enter the actual or planned handoff date and your current lower/upper processing estimates. If the agency has already received the application and you know that date, select agency receipt to exclude outbound mailing. This is not a status tracker; it does not know the processing stage, when a passport was printed or actual postal progress."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare a range with a travel buffer"}>
      <p>{"Add estimated outbound mailing, processing and return mailing to the start date. Use the early and later ranges separately and compare the latter with your desired buffer date. The later modeled arrival is not an upper bound or promise. For an application already outside its modeled window, check actual status rather than extrapolating a new deadline."}</p>
      <p>{"For urgent international travel, the State Department describes agency appointments within the applicable urgent window, generally 14 calendar days before travel, or an applicable visa-related window. If travel is near or the range conflicts with your trip, review the official urgent-travel instructions. Appointments are not guaranteed and this tool cannot secure one."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Confirm the actual travel requirements"}>
      <p>{"A passport arriving on time may still be unsuitable if a destination requires additional validity, a visa or a different document. Verify your travel requirements and official status directly. Do not enter passport numbers or personal identity information into this calculator."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Check the current official processing range.", "Use a confirmed start date and separate mailing estimates.", "Check urgent-travel and destination document rules."]} />
    <KeyTakeaways id="takeaways" items={["Add processing and mailing estimates separately, compare a later scenario with the desired buffer, and verify current government timing and actual application status.", "U.S. passport illustrative dates, not an arrival guarantee or status lookup. Verify live ranges and eligibility; mailing, application issues and appointment availability vary."]} />
    <Sources id="sources" sources={[{"title": "Current passport processing and mailing times", "publisher": "U.S. Department of State", "href": "https://travel.state.gov/content/travel/en/passports/how-apply/processing-times.html"}, {"title": "Get your passport fast", "publisher": "U.S. Department of State", "href": "https://travel.state.gov/en/passports/apply/get-fast.html"}, {"title": "Urgent appointment guidance", "publisher": "U.S. Department of State", "href": "https://travel.state.gov/en/passports/apply/get-fast/make-appointment.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
