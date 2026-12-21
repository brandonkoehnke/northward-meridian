import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="ipv6-prefix-subnet-planner";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-ipv6-prefix-subnet-planner","label":"Interactive tool"},{"id":"detail-1","label":"Prefix arithmetic is different from host policy"},{"id":"detail-2","label":"Read compressed addresses correctly"},{"id":"detail-3","label":"Plan child blocks without enumeration"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Prefix arithmetic is different from host policy"}>
      <p>{"IPv6 addresses contain 128 bits. A /64 is a common subnet size for address autoconfiguration, not a mandatory size for every route. The tool counts address positions, including positions that may have reserved meanings."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Read compressed addresses correctly"}>
      <p>{"The double colon replaces one or more groups of zeroes and can appear at most once. Canonical display removes leading zeroes and compresses the longest zero run, preferring the first when tied. Embedded IPv4 is accepted as the final 32 bits and displayed in hex."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Plan child blocks without enumeration"}>
      <p>{"Select a child length at least as long as the parent. Zero-based index 0 is the first child. Exact integer arithmetic retains very large counts without rounding; copy the chosen prefix into a separate network plan and check the assignment policy."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Parent size = 2^(128 − parent length); child count = 2^(child length − parent length). Align by integer division; selected start = parent start + index × child size."}</p>
      <p>{"A /56 contains 256 /64 prefixes. For 2001:db8:abcd:1234::42/56, index 3 selects 2001:db8:abcd:1203::/64."}</p>
      <p>{"Exact 128-bit arithmetic; zone identifiers and prefix suffixes in the address field are rejected. Embedded IPv4 displays in hexadecimal. Does not validate routing policy, special addresses, SLAAC suitability, DNS or actual allocation."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Prefix arithmetic is different from host policy.","Read compressed addresses correctly.","Plan child blocks without enumeration."]} />
    <KeyTakeaways id="takeaways" items={["A /56 contains 256 /64 prefixes. For 2001:db8:abcd:1234::42/56, index 3 selects 2001:db8:abcd:1203::/64.","Exact 128-bit arithmetic; zone identifiers and prefix suffixes in the address field are rejected. Embedded IPv4 displays in hexadecimal. Does not validate routing policy, special addresses, SLAAC suitability, DNS or actual allocation."]} />
    <Sources id="sources" sources={[{"title":"IPv6 addressing architecture","publisher":"RFC Editor","href":"https://www.rfc-editor.org/rfc/rfc4291"},{"title":"IPv6 text representation","publisher":"RFC Editor","href":"https://www.rfc-editor.org/rfc/rfc5952"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
