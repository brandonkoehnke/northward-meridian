import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="ipv4-subnet-vlsm-planner";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-ipv4-subnet-vlsm-planner","label":"Interactive tool"},{"id":"detail-1","label":"Enter a host address and prefix"},{"id":"detail-2","label":"Handle /31 and /32 explicitly"},{"id":"detail-3","label":"Allocate larger LANs first"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Enter a host address and prefix"}>
      <p>{"The host bits need not be zero; the tool aligns them to the containing network. The subnet mask is the contiguous prefix mask. CIDR block size is the number of addresses, not the number of conventional LAN hosts."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Handle /31 and /32 explicitly"}>
      <p>{"A /31 on an appropriate point-to-point link uses both addresses rather than ordinary network/broadcast reservations. A /32 identifies a single address. Ordinary broadcast LAN planning still reserves the first and last addresses."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Allocate larger LANs first"}>
      <p>{"For variable-length subnet masks, enter each host requirement as a comma-separated whole number. The planner sorts by block size and aligns each to a legal boundary within the parent. An unallocated request is not a working network plan; check routing, gateways, DHCP and address policy."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Block size = 2^(32 − prefix); network = floor(address integer / block size) × block size. LAN block = smallest power of two ≥ hosts + 2, at least four; allocate largest first."}</p>
      <p>{"192.0.2.42/24 has network 192.0.2.0, last address .255 and 254 traditional host addresses. LAN requests 100, 50 and 20 fit in /25, /26 and /27 blocks, leaving 32 parent addresses."}</p>
      <p>{"Pure address arithmetic, not a network discovery or configuration tool. /31 shown only as point-to-point convention, /32 as a single address; LAN allocations deliberately use /30 or larger. Special-purpose addresses and routing policies require separate checks."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Enter a host address and prefix.","Handle /31 and /32 explicitly.","Allocate larger LANs first."]} />
    <KeyTakeaways id="takeaways" items={["192.0.2.42/24 has network 192.0.2.0, last address .255 and 254 traditional host addresses. LAN requests 100, 50 and 20 fit in /25, /26 and /27 blocks, leaving 32 parent addresses.","Pure address arithmetic, not a network discovery or configuration tool. /31 shown only as point-to-point convention, /32 as a single address; LAN allocations deliberately use /30 or larger. Special-purpose addresses and routing policies require separate checks."]} />
    <Sources id="sources" sources={[{"title":"CIDR addressing and aggregation","publisher":"RFC Editor","href":"https://www.rfc-editor.org/rfc/rfc4632"},{"title":"31-bit point-to-point prefixes","publisher":"RFC Editor","href":"https://www.rfc-editor.org/rfc/rfc3021"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
