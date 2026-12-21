import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="wifi-link-rate-transfer-time-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-wifi-link-rate-transfer-time-calculator","label":"Interactive tool"},{"id":"detail-1","label":"PHY rate is not file throughput"},{"id":"detail-2","label":"Keep storage and internet limits separate"},{"id":"detail-3","label":"Use a range rather than a promise"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"PHY rate is not file throughput"}>
      <p>{"Link rate is the negotiated signaling rate. Airtime contention, protocol overhead and retransmissions reduce useful throughput. Measure a representative local transfer rather than assuming the displayed link speed."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Keep storage and internet limits separate"}>
      <p>{"A slow destination disk can cap a fast local link. Enter source and destination sustained throughput in MB/s. For an internet transfer include the measured applicable upload or download cap, not just the plan headline."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use a range rather than a promise"}>
      <p>{"The sensitivity changes the estimated Wi-Fi payload by ±20%, never above the entered PHY rate. Other bottlenecks stay fixed. A busy wireless network or many small files may fall outside this range."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Payload Mbps = PHY Mbps × efficiency. Effective Mbps = min(Wi-Fi payload, source MB/s × 8, destination MB/s × 8, optional other cap). Minutes = decimal GB × 8,000 / Mbps / 60."}</p>
      <p>{"An 866.7 Mbps link at 60% useful efficiency delivers an assumed 520.02 Mbps. A 25 GB transfer then takes about 6.41 minutes if the other components are faster."}</p>
      <p>{"Single steady-state direction, user-entered efficiency and decimal units. Does not model airtime sharing, retransmissions, multiple wireless hops, small-file metadata or changing signal conditions. Measured sustained payload can replace the Wi-Fi estimate with a 100% fraction."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["PHY rate is not file throughput.","Keep storage and internet limits separate.","Use a range rather than a promise."]} />
    <KeyTakeaways id="takeaways" items={["An 866.7 Mbps link at 60% useful efficiency delivers an assumed 520.02 Mbps. A 25 GB transfer then takes about 6.41 minutes if the other components are faster.","Single steady-state direction, user-entered efficiency and decimal units. Does not model airtime sharing, retransmissions, multiple wireless hops, small-file metadata or changing signal conditions. Measured sustained payload can replace the Wi-Fi estimate with a 100% fraction."]} />
    <Sources id="sources" sources={[{"title":"Validate and test wireless throughput","publisher":"Cisco","href":"https://www.cisco.com/c/en/us/support/docs/wireless-mobility/wireless-lan-wlan/212892-802-11ac-wireless-throughput-testing-and.html"},{"title":"Binary prefixes and bytes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
