import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="machining-speed-feed-converter";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-machining-speed-feed-converter","label":"Interactive tool"},{"id":"detail-1","label":"Choose the right cutting diameter"},{"id":"detail-2","label":"Keep units consistent"},{"id":"detail-3","label":"Distinguish feed quantities"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose the right cutting diameter"}>
      <p>{"A round insert or ball-nose cutter can have an effective diameter different from its nominal diameter at the chosen depth of cut."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Keep units consistent"}>
      <p>{"In metric mode enter diameter and chip load in mm and surface speed in m/min; in inch mode enter inches and ft/min. RPM is identical across both systems."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Distinguish feed quantities"}>
      <p>{"Chip load per effective tooth is not feed per revolution. Use the effective cutting tooth count and independently check the programmed feed with the tool and machine documentation."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Metric cutting speed = π × diameter(mm) × RPM/1000; inch surface speed = π × diameter(in) × RPM/12. Invert for RPM. Feed/rev = feed/tooth × effective teeth. Table feed = feed/rev × RPM."}</p>
      <p>{"10 mm cutter at 1,000 RPM, four effective teeth and 0.05 mm/tooth gives 31.4159 m/min and 200 mm/min table feed."}</p>
      <p>{"Unit conversion only, not recommended speed/feed, tool selection, machining program, chip thinning, machine limitations or cutting safety. Use the verified cutting diameter and process data."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose the right cutting diameter.","Keep units consistent.","Distinguish feed quantities."]} />
    <KeyTakeaways id="takeaways" items={["10 mm cutter at 1,000 RPM, four effective teeth and 0.05 mm/tooth gives 31.4159 m/min and 200 mm/min table feed.","Unit conversion only, not recommended speed/feed, tool selection, machining program, chip thinning, machine limitations or cutting safety. Use the verified cutting diameter and process data."]} />
    <Sources id="sources" sources={[{"title":"Milling formulas and definitions","publisher":"Sandvik Coromant","href":"https://www.sandvik.coromant.com/en-gb/knowledge/machining-formulas-definitions/milling-formulas-definitions"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
