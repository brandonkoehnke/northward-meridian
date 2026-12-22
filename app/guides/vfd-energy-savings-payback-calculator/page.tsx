import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="vfd-energy-savings-payback-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-vfd-energy-savings-payback-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Start with measured electrical input"},{"id":"detail-2","label":"Use the cube law only as an illustration"},{"id":"detail-3","label":"Calculate net savings, not just gross energy"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Start with measured electrical input"}>
      <p>{"Record power for comparable service and load states before and after the proposed change. Include the drive and motor at the same measurement boundary. Enter separate rows for different duty periods."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use the cube law only as an illustration"}>
      <p>{"In a centrifugal system with negligible static head and similar efficiency, power can scale with the cube of speed. Real pumps, fans and controls can depart substantially from this relationship; reduced speed must still deliver the required service."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Calculate net savings, not just gross energy"}>
      <p>{"Use the marginal energy tariff and incremental installed cost. Include maintenance differences as an added recurring cost. Demand charges, incentives, financing and energy price changes need separate analysis."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Measured method: sum baseline kW × matched hours and proposed kW × matched hours. Ideal centrifugal illustration: proposed power = baseline × speed fraction³, assuming negligible static head and unchanged efficiencies. Net savings = energy difference × rate − added annual cost. Simple payback = incremental cost/net annual savings if positive."}</p>
      <p>{"15→10 kW for 2,000 h plus 5→3 kW for 1,000 h saves 12,000 kWh/year. At $0.12/kWh the energy savings are $1,440/year; a $5,000 installation has 3.4722 years simple payback if no extra recurring costs."}</p>
      <p>{"Screening only. Match service output and operating hours. Cube law is illustrative for suitable centrifugal loads, not conveyors or constant-torque loads; no guaranteed savings, utility demand charges, discounted cash flow, drive sizing, wiring or safety approval."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Start with measured electrical input.","Use the cube law only as an illustration.","Calculate net savings, not just gross energy."]} />
    <KeyTakeaways id="takeaways" items={["15→10 kW for 2,000 h plus 5→3 kW for 1,000 h saves 12,000 kWh/year. At $0.12/kWh the energy savings are $1,440/year; a $5,000 installation has 3.4722 years simple payback if no extra recurring costs.","Screening only. Match service output and operating hours. Cube law is illustrative for suitable centrifugal loads, not conveyors or constant-torque loads; no guaranteed savings, utility demand charges, discounted cash flow, drive sizing, wiring or safety approval."]} />
    <Sources id="sources" sources={[{"title":"Adjustable speed pumping applications","publisher":"U.S. Department of Energy","href":"https://www.energy.gov/sites/prod/files/2014/05/f16/adjust_speed_pumping.pdf"},{"title":"Industrial motor energy and input power","publisher":"U.S. Department of Energy","href":"https://www.energy.gov/sites/default/files/2014/04/f15/amo_motors_handbook_web.pdf"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
