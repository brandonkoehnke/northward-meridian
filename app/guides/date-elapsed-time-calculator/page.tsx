import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="date-elapsed-time-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-date-elapsed-time-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Decide whether to count elapsed or inclusive days"}, {"id": "detail-2", "label": "Use the Gregorian leap-year rule"}, {"id": "detail-3", "label": "Do not interpret civil days as clock hours"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Decide whether to count elapsed or inclusive days"}>
      <p className="[overflow-wrap:anywhere]">{"Elapsed days count the number of civil-date steps between endpoints. Inclusive dates count both endpoints, so a one-date interval has zero elapsed days and one inclusive date. The signed result is negative for reversed dates."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use the Gregorian leap-year rule"}>
      <p className="[overflow-wrap:anywhere]">{"Years divisible by four are leap years except century years not divisible by 400. For example, 2000 was a leap year, but 1900 was not. The tool uses the rule across the entire supported range, not each region's historical calendar adoption."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Do not interpret civil days as clock hours"}>
      <p className="[overflow-wrap:anywhere]">{"Calendar subtraction is independent of local daylight-saving transitions and time zones. It is not a duration between timestamps. Check separate rules for workdays, holidays, legal notice periods or travel deadlines."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Convert valid YYYY-MM-DD dates to UTC-midnight day ordinals; subtract ordinals for elapsed days, or add an integer offset. Inclusive dates = absolute elapsed days + 1."}</p>
      <p className="[overflow-wrap:anywhere]">{"February 28, 2024 to March 1, 2024 spans 2 elapsed civil days and includes 3 calendar dates because February 29 is a leap day."}</p>
      <p className="[overflow-wrap:anywhere]">{"Years 0001-9999, proleptic Gregorian dates, no time-of-day, DST, local timezone, business holidays, historical calendar adoption or legal deadline advice."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Decide whether to count elapsed or inclusive days.", "Use the Gregorian leap-year rule.", "Do not interpret civil days as clock hours."]} />
    <KeyTakeaways id="takeaways" items={["February 28, 2024 to March 1, 2024 spans 2 elapsed civil days and includes 3 calendar dates because February 29 is a leap day.", "Years 0001-9999, proleptic Gregorian dates, no time-of-day, DST, local timezone, business holidays, historical calendar adoption or legal deadline advice."]} />
    <Sources id="sources" sources={[{"title": "Gregorian leap-year rule", "publisher": "US Naval Observatory", "href": "https://aa.usno.navy.mil/faq/leap_years"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
