import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="display-bandwidth-monitor-scaling-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-display-bandwidth-monitor-scaling-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Compare pixels per inch rather than diagonal alone"},{"id":"detail-2","label":"Distinguish timing demand from cable signaling"},{"id":"detail-3","label":"Check the shared upstream path"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare pixels per inch rather than diagonal alone"}>
      <p>{"Two screens of different resolutions can render the same logical font at different physical sizes. Enter diagonal and resolution, then adjust the second scale toward the computed matching percentage if your operating system supports it."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Distinguish timing demand from cable signaling"}>
      <p>{"Active pixels are a lower-bound arithmetic payload. A timing allowance is a user assumption for blanking; exact modes require their actual pixel clocks and transport overhead. Do not add the same encoding overhead twice when entering an effective payload budget."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check the shared upstream path"}>
      <p>{"If both monitors share a dock link, compare their combined requirement. The modeled margin is not evidence that a dock or GPU supports two streams, the refresh rate or the chosen color format. Verify device documentation and supported modes."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"PPI = sqrt(width² + height²) / diagonal inches. Active Gbps = width × height × Hz × bits/pixel / 10^9. Timing estimate = active × (1 + allowance). Matching scale B = scale A × PPI B / PPI A."}</p>
      <p>{"1080p60 RGB at 24 bits per pixel requires 2.985984 Gbps of active pixels; 4K60 requires 11.943936 Gbps. With 10% extra timing, their combined estimate is 16.422912 Gbps."}</p>
      <p>{"Simplified uncompressed payload, common bits/pixel and allowance. Actual blanking, coding, audio, transport packets, chroma subsampling, DSC, MST and link negotiation vary. Use an effective payload budget, not raw signaling. Physical UI size is approximate and OS scaling may differ."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare pixels per inch rather than diagonal alone.","Distinguish timing demand from cable signaling.","Check the shared upstream path."]} />
    <KeyTakeaways id="takeaways" items={["1080p60 RGB at 24 bits per pixel requires 2.985984 Gbps of active pixels; 4K60 requires 11.943936 Gbps. With 10% extra timing, their combined estimate is 16.422912 Gbps.","Simplified uncompressed payload, common bits/pixel and allowance. Actual blanking, coding, audio, transport packets, chroma subsampling, DSC, MST and link negotiation vary. Use an effective payload budget, not raw signaling. Physical UI size is approximate and OS scaling may differ."]} />
    <Sources id="sources" sources={[{"title":"DisplayPort capabilities, channel coding and DSC","publisher":"VESA","href":"https://www.displayport.org/faq/"},{"title":"Binary prefixes and bytes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
