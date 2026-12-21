import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="backup-restore-time-cost-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-backup-restore-time-cost-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Measure the recovery path"},{"id":"detail-2","label":"Separate archive staging from copying"},{"id":"detail-3","label":"Read the actual fee schedule"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Measure the recovery path"}>
      <p>{"A download speed test is a starting point, not a restore test. For local recovery, use the slower sustained read or destination write speed for a representative set of files. An advertised disk speed is not the end-to-end rate."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Separate archive staging from copying"}>
      <p>{"Cold storage may require a restore request before objects can be downloaded. Enter this wait separately rather than treating it as network throughput. The model reports active transfer windows, not a promised completion date."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Read the actual fee schedule"}>
      <p>{"A storage subscription does not necessarily include retrieval or transfer. Use current prices for the region, tier and destination; add request or handling charges in the fixed field. Verify data restored before removing any copy."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Hours = GB × 1,000 / (MB/s × 3,600) locally; cloud hours = GB × 8,000 / (Mbps × 3,600). Cost = GB × (retrieval + egress) + other charges."}</p>
      <p>{"A 1,000 GB restore at 100 MB/s takes 2.78 hours locally. At 100 Mbps, the cloud transfer takes 22.22 hours and three eight-hour windows. The entered fees total $65."}</p>
      <p>{"Decimal units, sustained delivered payload rates, serial staging then transfer, no concurrency or retry model. Rate tiers, free allowances, early deletion charges, request counts, taxes and write/verification delays must be supplied or checked separately. Local device and labor costs are not modeled. Fee sensitivity varies only the entered per-GB rates; it does not predict actual bills."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Measure the recovery path.","Separate archive staging from copying.","Read the actual fee schedule."]} />
    <KeyTakeaways id="takeaways" items={["A 1,000 GB restore at 100 MB/s takes 2.78 hours locally. At 100 Mbps, the cloud transfer takes 22.22 hours and three eight-hour windows. The entered fees total $65.","Decimal units, sustained delivered payload rates, serial staging then transfer, no concurrency or retry model. Rate tiers, free allowances, early deletion charges, request counts, taxes and write/verification delays must be supplied or checked separately. Local device and labor costs are not modeled. Fee sensitivity varies only the entered per-GB rates; it does not predict actual bills."]} />
    <Sources id="sources" sources={[{"title":"S3 pricing: storage, requests, retrieval and transfer","publisher":"Amazon Web Services","href":"https://aws.amazon.com/s3/pricing/"},{"title":"Binary prefixes and bytes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
