import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="ssd-endurance-tbw-dwpd-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-ssd-endurance-tbw-dwpd-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Find the rating for the exact capacity"},{"id":"detail-2","label":"Measure host writes over several days"},{"id":"detail-3","label":"Treat the allowance as a planning budget"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Find the rating for the exact capacity"}>
      <p>{"TBW typically differs between capacities in the same product family. Use the specific datasheet and warranty period, not an endurance rating from a different model. DWPD is an average normalized to drive capacity."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Measure host writes over several days"}>
      <p>{"Record the change in the manufacturer-reported host-write counter and divide by elapsed days. Do not mix NAND writes with host writes or confuse percentage-used indicators with bytes written."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Treat the allowance as a planning budget"}>
      <p>{"A drive can fail before reaching TBW or continue to operate after it. Maintain backups; do not intentionally stress a drive to its rating. Compare replacement options using expected workload and actual warranty conditions."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"DWPD = TBW ÷ (365 × rating years × user TB). Average GB/day = TBW × 1,000 ÷ (365 × years). Remaining years = remaining TB × 1,000 ÷ daily GB ÷ 365."}</p>
      <p>{"A 2 TB drive rated 600 TBW over five years has a 328.77 GB/day rating budget. With 100 TB already written and 100 GB/day, the remaining 500 TB corresponds to about 13.70 years of writing, not an extended warranty."}</p>
      <p>{"Use host-write TB in matching decimal units; vendor SMART counters may require conversion. The rating is defined under specified workloads, not a life prediction or warranty extension. Calendar age, failures, workload and write amplification matter; warranty may expire first."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Find the rating for the exact capacity.","Measure host writes over several days.","Treat the allowance as a planning budget."]} />
    <KeyTakeaways id="takeaways" items={["A 2 TB drive rated 600 TBW over five years has a 328.77 GB/day rating budget. With 100 TB already written and 100 GB/day, the remaining 500 TB corresponds to about 13.70 years of writing, not an extended warranty.","Use host-write TB in matching decimal units; vendor SMART counters may require conversion. The rating is defined under specified workloads, not a life prediction or warranty extension. Calendar age, failures, workload and write amplification matter; warranty may expire first."]} />
    <Sources id="sources" sources={[{"title":"Understanding TBW and DWPD","publisher":"Kingston Technology","href":"https://www.kingston.com/unitedkingdom/en/blog/servers-and-data-centers/understanding-ssd-endurance-tbw-dwpd"},{"title":"Binary prefixes and bytes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
