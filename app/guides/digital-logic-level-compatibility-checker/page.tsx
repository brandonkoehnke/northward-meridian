import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="digital-logic-level-compatibility-checker";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-digital-logic-level-compatibility-checker","label":"Interactive tool"},{"id":"detail-1","label":"Use guaranteed rather than typical output levels"},{"id":"detail-2","label":"Separate recognition from overstress"},{"id":"detail-3","label":"Resolve unknown conditions before drawing conclusions"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use guaranteed rather than typical output levels"}>
      <p>{"A nominal 3.3 V supply does not mean the driver guarantees 3.3 V high. Match output load and operating conditions in both datasheets."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Separate recognition from overstress"}>
      <p>{"Positive noise margins indicate recognition under entered static assumptions. The receiver may still be damaged or operated outside its recommended range."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Resolve unknown conditions before drawing conclusions"}>
      <p>{"If voltage limits are unavailable, mark them unknown. A missing datasheet is not proof of compatibility; check timing, drive current and transient behavior separately."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"High noise margin = VOH(min) − VIH(min); low margin = VIL(max) − VOL(max). Separately compare the entered driver pin extrema against the receiver operating and absolute input range."}</p>
      <p>{"VOH 2.9 V, VIH 2.0 V, VOL 0.4 V and VIL 0.8 V give margins 0.9 V high and 0.4 V low. A 0–3.3 V driver fits the entered 0–3.6 V operating range."}</p>
      <p>{"Static single-ended DC screening only, using guaranteed limits at the relevant supply, load and temperature. Absolute maximum is not a normal operating target. Does not verify currents, timing, power sequencing, clamps, open-drain pullups, isolation or safety."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use guaranteed rather than typical output levels.","Separate recognition from overstress.","Resolve unknown conditions before drawing conclusions."]} />
    <KeyTakeaways id="takeaways" items={["VOH 2.9 V, VIH 2.0 V, VOL 0.4 V and VIL 0.8 V give margins 0.9 V high and 0.4 V low. A 0–3.3 V driver fits the entered 0–3.6 V operating range.","Static single-ended DC screening only, using guaranteed limits at the relevant supply, load and temperature. Absolute maximum is not a normal operating target. Does not verify currents, timing, power sequencing, clamps, open-drain pullups, isolation or safety."]} />
    <Sources id="sources" sources={[{"title":"Interpreting standard logic datasheets","publisher":"Texas Instruments","href":"https://www.ti.com/lit/an/szza036c/szza036c.pdf"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
