import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="pcie-lane-bandwidth-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-pcie-lane-bandwidth-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Read negotiated generation and width"},{"id":"detail-2","label":"Convert transfer rate with the correct encoding"},{"id":"detail-3","label":"Investigate the actual bottleneck"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Read negotiated generation and width"}>
      <p>{"A physical x16 slot does not establish the electrical lane count, and a device can negotiate a lower generation or width. Read both values from trusted system or firmware diagnostics."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Convert transfer rate with the correct encoding"}>
      <p>{"Generations 1 and 2 use 8b/10b coding; generations 3–5 use 128b/130b. Divide bits by eight for bytes, using decimal GB/s. This is before packet overhead."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Investigate the actual bottleneck"}>
      <p>{"Compare your measured sequential and random workloads against the encoding-adjusted ceiling. The storage controller, drive, software and negotiated link can all be limits. Gen 6 introduces different signaling and packet handling, so this model stops at Gen 5."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"One-way GB/s = GT/s per lane × line coding ratio × lane count / 8; 8b/10b for Gen 1–2, 128b/130b for Gen 3–5. Multiply by a user allowance for additional protocol/workload losses."}</p>
      <p>{"Gen 4 x4 has an encoding-adjusted ceiling of about 7.8769 GB/s one-way. Gen 3 x4 has half that, about 3.9385 GB/s before packet and workload overhead."}</p>
      <p>{"Gen 1–5 conventional NRZ links only. Gen 6 and later FLIT/PAM4 modes are not modeled. Excludes TLP/DLLP overhead, transaction patterns, controllers, power states and thermal limits. Does not read hardware or guarantee throughput."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read negotiated generation and width.","Convert transfer rate with the correct encoding.","Investigate the actual bottleneck."]} />
    <KeyTakeaways id="takeaways" items={["Gen 4 x4 has an encoding-adjusted ceiling of about 7.8769 GB/s one-way. Gen 3 x4 has half that, about 3.9385 GB/s before packet and workload overhead.","Gen 1–5 conventional NRZ links only. Gen 6 and later FLIT/PAM4 modes are not modeled. Excludes TLP/DLLP overhead, transaction patterns, controllers, power states and thermal limits. Does not read hardware or guarantee throughput."]} />
    <Sources id="sources" sources={[{"title":"PCIe generation signaling rates","publisher":"PCI-SIG","href":"https://pcisig.com/what-bit-rates-does-pcie-50-specification-support-and-how-does-it-compare-prior-pcie-generations"},{"title":"PCIe encoding and delivered bandwidth","publisher":"PCI-SIG","href":"https://pcisig.com/how-does-pcie-30-8gts-double-pcie-20-5gts-bit-rate"},{"title":"Binary prefixes and bytes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
