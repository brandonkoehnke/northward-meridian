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

const slug="water-meter-leak-cost-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-water-meter-leak-cost-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Conduct a no-use measurement"}, {"id": "detail-2", "label": "Translate the measured rate to a variable charge"}, {"id": "detail-3", "label": "Treat the projection as a test, not a diagnosis"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Conduct a no-use measurement"}>
      <p>{"EPA WaterSense recommends comparing meter readings before and after a two-hour interval when no water is being used. A changed reading during that interval suggests a possible leak. Turn off ordinary water use for the observation, including automatic consumers when practical, and note meter resolution. Do not access a meter that is unsafe or restricted; ask the utility for help."}</p>
      <p>{"Some meters report gallons, cubic feet or hundred cubic feet (CCF). One cubic foot is about 7.48052 US gallons; one CCF is 100 cubic feet. Enter readings with their actual decimal scale. The tool does not handle meter rollover or replacement."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Translate the measured rate to a variable charge"}>
      <p>{"If a meter advances four gallons over two hours, observed flow is two gallons per hour. If it continued unchanged for 30 days, that would be 1,440 gallons. At $12 per thousand gallons for water and applicable sewer combined, the modeled extra variable charge is $17.28."}</p>
      <p>{"Use marginal rates from the relevant bill tier. Fixed charges do not increase proportionally with water use, and sewer bills may use a seasonal average or separate measurement. Enter zero sewer charge if the additional water would not be billed for sewer."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Treat the projection as a test, not a diagnosis"}>
      <p>{"A short or contaminated test cannot determine a leak rate reliably. Automatic water use, meter resolution and intermittent leaks can affect the reading. Repeating a clean test and contacting the utility or a plumber can help locate the source. No observed change does not rule out intermittent leakage."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read meter units and scale.", "Repeat the test with no water use for two hours.", "Use actual marginal water/sewer charges and investigate unusual flow."]} />
    <KeyTakeaways id="takeaways" items={["A changed meter during a two-hour no-use period suggests possible leakage. Project the observed flow using marginal water and sewer rates, not fixed charges.", "Constant-flow projection only, no diagnosis or tariff tiering. Fixed fees and sewer adjustments excluded. Annualized values are not forecasts."]} />
    <Sources id="sources" sources={[{"title": "WaterSense home maintenance and meter test", "publisher": "EPA", "href": "https://www.epa.gov/watersense/home-maintenance"}, {"title": "Fix a Leak Week", "publisher": "EPA", "href": "https://www.epa.gov/watersense/fix-leak-week"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
