import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="hvac-repair-vs-replace-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-hvac-repair-vs-replace-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Establish whether repair is feasible"},{"id":"detail-2","label":"Compare equivalent service"},{"id":"detail-3","label":"Use ranges, not failure probabilities"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Establish whether repair is feasible"}>
      <p>{"Obtain a qualified diagnosis, parts and labor quote, and an assessment of safety and equipment condition."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare equivalent service"}>
      <p>{"If energy usage estimates are based on different weather or indoor temperatures, normalize before entering. Include future service estimates separately."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use ranges, not failure probabilities"}>
      <p>{"Calculate both favorable and unfavorable cases. Overlapping ranges show uncertainty, not a statistical confidence interval."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Repair total = repair quote + years × (old energy + entered future service). Replacement total = net installation + years × (replacement energy + service). Compare favorable and unfavorable range endpoints without assigning probabilities."}</p>
      <p>{"Over eight years, the repair example totals $17,800 to $21,000; replacement totals $20,200 to $23,400. The ranges overlap."}</p>
      <p>{"Equal service horizon and comparable comfort assumed. No reliability, remaining life, system sizing, installation, tax eligibility or performance prediction; repeated major replacement costs, financing and resale are excluded unless separately reflected in quotes. Use professional safety assessment."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Establish whether repair is feasible.","Compare equivalent service.","Use ranges, not failure probabilities."]} />
    <KeyTakeaways id="takeaways" items={["Over eight years, the repair example totals $17,800 to $21,000; replacement totals $20,200 to $23,400. The ranges overlap.","Equal service horizon and comparable comfort assumed. No reliability, remaining life, system sizing, installation, tax eligibility or performance prediction; repeated major replacement costs, financing and resale are excluded unless separately reflected in quotes. Use professional safety assessment."]} />
    <Sources id="sources" sources={[{"title":"Home energy usage assessment","publisher":"ENERGY STAR","href":"https://www.energystar.gov/campaign/home-energy-yardstick/how-it-works"},{"title":"Residential air-source heat pump efficiency","publisher":"U.S. Department of Energy","href":"https://www.energy.gov/cmei/femp/purchasing-energy-efficient-residential-air-source-heat-pumps"},{"title":"Residential furnace efficiency and AFUE","publisher":"U.S. Department of Energy","href":"https://www.energy.gov/cmei/femp/purchasing-energy-efficient-residential-furnaces"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
