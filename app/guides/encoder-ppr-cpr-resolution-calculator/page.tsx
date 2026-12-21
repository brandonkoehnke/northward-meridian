import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="encoder-ppr-cpr-resolution-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-encoder-ppr-cpr-resolution-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Resolve the manufacturer’s terminology"},{"id":"detail-2","label":"Use the correct mechanical ratio"},{"id":"detail-3","label":"Budget both channel cycles and decoded edges"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Resolve the manufacturer’s terminology"}>
      <p>{"Some datasheets use CPR for cycles and others for decoded counts. Decide whether the number is per channel cycle or already includes decoding, to avoid multiplying twice."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use the correct mechanical ratio"}>
      <p>{"Enter encoder shaft revolutions per one output shaft revolution. The output movement per count depends on both that ratio and distance traveled per output revolution."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Budget both channel cycles and decoded edges"}>
      <p>{"The physical channel frequency and receiver event rate are different when using x4 decoding. Check the relevant receiver specification for the quantity it limits."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Decoded counts = cycles × selected edge factor (or entered decoded counts). Counts/output revolution = counts × encoder/output ratio. Linear increment = travel/counts per output revolution. Channel cycle frequency = encoder RPM × cycles/60; edge count rate = RPM × counts/60."}</p>
      <p>{"1024 cycles, x4 decoding and two encoder revolutions per output revolution produce 8192 counts/output revolution. At 200 mm/revolution, nominal travel per count is 0.024414 mm."}</p>
      <p>{"Incremental encoder kinematics only. PPR and CPR terminology is not standardized across vendors; specify the intended meaning. Resolution is not accuracy, repeatability, backlash, missed-count or maximum-speed approval. Verify encoder, receiver and safety limits independently."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Resolve the manufacturer’s terminology.","Use the correct mechanical ratio.","Budget both channel cycles and decoded edges."]} />
    <KeyTakeaways id="takeaways" items={["1024 cycles, x4 decoding and two encoder revolutions per output revolution produce 8192 counts/output revolution. At 200 mm/revolution, nominal travel per count is 0.024414 mm.","Incremental encoder kinematics only. PPR and CPR terminology is not standardized across vendors; specify the intended meaning. Resolution is not accuracy, repeatability, backlash, missed-count or maximum-speed approval. Verify encoder, receiver and safety limits independently."]} />
    <Sources id="sources" sources={[{"title":"Encoder and linear measurement calculations","publisher":"Encoder Products Company","href":"https://www.encoder.com/tru-trac-and-linear-measurement-calculators"},{"title":"Encoder PPR/CPR terminology","publisher":"StepperOnline","href":"https://www.omc-stepperonline.com/support?journal_blog_post_id=40"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
