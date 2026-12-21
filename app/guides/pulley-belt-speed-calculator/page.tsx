import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="pulley-belt-speed-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-pulley-belt-speed-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use pitch diameters"},{"id":"detail-2","label":"Check center distance"},{"id":"detail-3","label":"Use length as geometry only"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use pitch diameters"}>
      <p>{"Pitch diameter depends on the belt and pulley system; outside diameter is not always the working diameter. Enter the values from the actual drive data."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Check center distance"}>
      <p>{"The ideal open belt consists of two external tangent segments and arcs on each pitch circle. Non-overlapping pitch circles are required; allow real assembly clearance separately."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use length as geometry only"}>
      <p>{"Standard belts come in discrete sizes. Tensioning range, wrap, stretch, load and guarding must be assessed from the manufacturer design procedure."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Driven RPM = driver RPM × driver diameter/driven diameter. Belt speed = π × driver diameter × RPM/60000 (m/s). For an open belt, r = |D−d|/2; θ = asin(r/C); exact ideal pitch length = 2 sqrt(C²−r²) + π(D+d)/2 + 2rθ."}</p>
      <p>{"100 mm driving 200 mm at 1,200 RPM gives 600 driven RPM and approximately 6.2832 m/s belt speed. Equal 100 mm pulleys at 400 mm centers have length 1,114.1593 mm."}</p>
      <p>{"Ideal non-slipping open belt with coplanar pitch circles. No tension, belt selection, tooth engagement, shaft load, guards, permissible speed or drive certification."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use pitch diameters.","Check center distance.","Use length as geometry only."]} />
    <KeyTakeaways id="takeaways" items={["100 mm driving 200 mm at 1,200 RPM gives 600 driven RPM and approximately 6.2832 m/s belt speed. Equal 100 mm pulleys at 400 mm centers have length 1,114.1593 mm.","Ideal non-slipping open belt with coplanar pitch circles. No tension, belt selection, tooth engagement, shaft load, guards, permissible speed or drive certification."]} />
    <Sources id="sources" sources={[{"title":"Belt sizing and pitch length geometry","publisher":"Gates","href":"https://www.gates.com/content/dam/documents-library/installation-guides/BeltSizingGuide.pdf"},{"title":"Gear equations and compound ratios","publisher":"Precision Microdrives","href":"https://www.precisionmicrodrives.com/ab-024"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
