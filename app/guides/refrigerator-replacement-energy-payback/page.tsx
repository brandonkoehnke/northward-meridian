import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="refrigerator-replacement-energy-payback";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-refrigerator-replacement-energy-payback","label":"Interactive tool"},{"id":"detail-1","label":"Measure or obtain annual consumption"},{"id":"detail-2","label":"Use net incremental purchase cost"},{"id":"detail-3","label":"Account for the displaced appliance"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Measure or obtain annual consumption"}>
      <p>{"Use a representative measurement or an EnergyGuide annual kWh rating. Actual consumption changes with temperature, use, size and seals."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use net incremental purchase cost"}>
      <p>{"Include delivery, installation and disposal, subtract only verified rebates or sale proceeds. If replacement is already necessary, compare incremental costs of alternative models instead."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Account for the displaced appliance"}>
      <p>{"Savings require removing the old load. Keeping an old refrigerator in a garage can materially change total consumption."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Annual energy savings = old kWh − new kWh; annual dollar savings = kWh savings × rate. Net outlay = purchase + disposal − verified proceeds; simple payback = net outlay / positive annual savings."}</p>
      <p>{"Replacing a 900 kWh/year appliance with a 400 kWh/year model saves 500 kWh, or $100 per year at $0.20/kWh. A $900 net outlay pays back in nine years."}</p>
      <p>{"Energy-only replacement comparison; not a predicted failure date or recommendation to replace a working appliance. Constant tariffs, no financing, time discounting or future repairs. If the old appliance is kept as a second unit, the modeled avoided consumption is not realized."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Measure or obtain annual consumption.","Use net incremental purchase cost.","Account for the displaced appliance."]} />
    <KeyTakeaways id="takeaways" items={["Replacing a 900 kWh/year appliance with a 400 kWh/year model saves 500 kWh, or $100 per year at $0.20/kWh. A $900 net outlay pays back in nine years.","Energy-only replacement comparison; not a predicted failure date or recommendation to replace a working appliance. Constant tariffs, no financing, time discounting or future repairs. If the old appliance is kept as a second unit, the modeled avoided consumption is not realized."]} />
    <Sources id="sources" sources={[{"title":"Refrigerator selection and recycling","publisher":"ENERGY STAR","href":"https://www.energystar.gov/products/refrigerators"},{"title":"Estimating appliance and home electronic energy use","publisher":"Virginia Cooperative Extension","href":"https://www.pubs.ext.vt.edu/content/pubs_ext_vt_edu/en/2901/2901-9014/2901-9014.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
