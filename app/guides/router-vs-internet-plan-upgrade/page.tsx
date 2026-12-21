import type { Metadata } from "next";
import { localeAlternates } from "@/lib/locales";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="router-vs-internet-plan-upgrade";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-router-vs-internet-plan-upgrade","label":"Interactive tool"},{"id":"detail-1","label":"Establish a wired baseline first"},{"id":"detail-2","label":"Separate aggregate demand from signal coverage"},{"id":"detail-3","label":"Compare costs only after identifying a constraint"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Establish a wired baseline first"}>
      <p>{"Connect a compatible computer directly to the existing router using a verified Ethernet link and test without other large transfers. Repeat the same test over Wi-Fi in the location that has trouble. A congested test server can distort both readings."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Separate aggregate demand from signal coverage"}>
      <p>{"Estimate the simultaneously active applications, not the sum of all connected device maximums. If wired throughput meets demand but Wi-Fi does not, investigate placement, interference and access points before paying for a faster plan. If both are low, check the wired path and provider."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare costs only after identifying a constraint"}>
      <p>{"Enter the total equipment quote and monthly price increase. A plan upgrade cannot fix poor coverage, and a new router cannot exceed the service path. Review upload and latency requirements separately."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Demand margin = measured speed − simultaneous estimated demand. Horizon plan cost = monthly increase × months. These are separate diagnostic and cost outputs, not a purchase score."}</p>
      <p>{"With wired 280 Mbps, Wi-Fi 80 Mbps and demand 150 Mbps, wired margin is +130 Mbps and Wi-Fi margin is −70 Mbps. A $180 equipment quote is less than 24 × $20 = $480 of added plan cost, but neither purchase is proven necessary."}</p>
      <p>{"Single-direction download screening only; do not infer latency, upload capability, coverage or provider fault. Test comparable wired and Wi-Fi paths; entered plan rate is advertised, not guaranteed. Excludes installation, taxes and equipment compatibility unless included in quotes."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Establish a wired baseline first.","Separate aggregate demand from signal coverage.","Compare costs only after identifying a constraint."]} />
    <KeyTakeaways id="takeaways" items={["With wired 280 Mbps, Wi-Fi 80 Mbps and demand 150 Mbps, wired margin is +130 Mbps and Wi-Fi margin is −70 Mbps. A $180 equipment quote is less than 24 × $20 = $480 of added plan cost, but neither purchase is proven necessary.","Single-direction download screening only; do not infer latency, upload capability, coverage or provider fault. Test comparable wired and Wi-Fi paths; entered plan rate is advertised, not guaranteed. Excludes installation, taxes and equipment compatibility unless included in quotes."]} />
    <Sources id="sources" sources={[{"title":"Validate and test wireless throughput","publisher":"Cisco","href":"https://www.cisco.com/c/en/us/support/docs/wireless-mobility/wireless-lan-wlan/212892-802-11ac-wireless-throughput-testing-and.html"},{"title":"47 CFR 8.1: Broadband service transparency and labels","publisher":"Cornell Legal Information Institute (CFR text)","href":"https://www.law.cornell.edu/cfr/text/47/8.1"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
