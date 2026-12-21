import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="internet-data-cap-planner";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-internet-data-cap-planner","label":"Interactive tool"},{"id":"detail-1","label":"Use your own usage meter"},{"id":"detail-2","label":"Distinguish speed from volume"},{"id":"detail-3","label":"Enter the provider-specific allowance and charge"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use your own usage meter"}>
      <p>{"Start with the provider dashboard for one complete billing cycle. Count combined hours across devices and include updates, uploads and backup traffic if the plan counts them. Streaming data varies with quality, compression and adaptive delivery."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Distinguish speed from volume"}>
      <p>{"Mbps describes how quickly data moves; GB describes how much is transferred. Faster service alone does not change the bytes required for a particular download, but can change usage behavior."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Enter the provider-specific allowance and charge"}>
      <p>{"Check the broadband label or contract for data included, any extra charge, fee maximum or speed reduction. Set the entered price to zero for plans that do not charge an overage fee, but still interpret any capacity difference."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Total GB = days × (stream hours × GB/h + call hours × GB/h) + downloads + backups + other. Extra fee = ceil(max(0, usage − cap) / billing increment) × entered fee."}</p>
      <p>{"Six hours/day at 3 GB/h and two call hours/day at 1 GB/h produce 600 GB over 30 days. Adding 250 GB of other activities gives 850 GB, leaving 150 GB of a 1 TB allowance."}</p>
      <p>{"Decimal GB, user-entered rates and both directions as billed by your provider. Assumes a simple recurring fee per started overage block, no fee ceiling or throttling; does not estimate application-specific bitrates or carrier plan rules. Usage quantities accept up to six decimal places; the whole overage increment uses integer arithmetic at that input precision. Verify allowance thresholds and rounding against the provider meter."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use your own usage meter.","Distinguish speed from volume.","Enter the provider-specific allowance and charge."]} />
    <KeyTakeaways id="takeaways" items={["Six hours/day at 3 GB/h and two call hours/day at 1 GB/h produce 600 GB over 30 days. Adding 250 GB of other activities gives 850 GB, leaving 150 GB of a 1 TB allowance.","Decimal GB, user-entered rates and both directions as billed by your provider. Assumes a simple recurring fee per started overage block, no fee ceiling or throttling; does not estimate application-specific bitrates or carrier plan rules. Usage quantities accept up to six decimal places; the whole overage increment uses integer arithmetic at that input precision. Verify allowance thresholds and rounding against the provider meter."]} />
    <Sources id="sources" sources={[{"title":"47 CFR 8.1: Broadband service transparency and labels","publisher":"Cornell Legal Information Institute (CFR text)","href":"https://www.law.cornell.edu/cfr/text/47/8.1"},{"title":"Binary prefixes and bytes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
