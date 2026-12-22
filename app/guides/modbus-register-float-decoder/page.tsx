import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="modbus-register-float-decoder";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-modbus-register-float-decoder","label":"Interactive tool"},{"id":"detail-1","label":"Separate the protocol register from the composite value"},{"id":"detail-2","label":"Check byte and word order independently"},{"id":"detail-3","label":"Reverse encode a known reference value"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Separate the protocol register from the composite value"}>
      <p>{"A single register is 16 bits. A 32- or 64-bit value spans multiple registers; their order must come from the device documentation."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Check byte and word order independently"}>
      <p>{"Some devices or clients expose the bytes or register words in a different order. The table compares four explicit conventions; it does not guess which is correct."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Reverse encode a known reference value"}>
      <p>{"Use a known test value to verify an offline representation. An apparently plausible decoded value does not establish correctness or authorize a live device write."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Modbus registers contain 16 bits. Treat each input as two bytes; optionally swap bytes within each register and reverse the register sequence. Interpret canonical bytes as unsigned, two’s-complement or IEEE-754. Reverse encoding applies the same self-inverse order transform."}</p>
      <p>{"Registers 3F80 0000 in high-word/high-byte order represent binary32 1.0. The same words can represent other values under different order conventions."}</p>
      <p>{"Offline inspector only; no controller connections, packet generation, writes, addresses or protocol discovery. Word order of composite values is manufacturer-specific. Four-register mode supports normal or fully reversed words, not every arbitrary permutation. Confirm actual type and order with the device documentation."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Separate the protocol register from the composite value.","Check byte and word order independently.","Reverse encode a known reference value."]} />
    <KeyTakeaways id="takeaways" items={["Registers 3F80 0000 in high-word/high-byte order represent binary32 1.0. The same words can represent other values under different order conventions.","Offline inspector only; no controller connections, packet generation, writes, addresses or protocol discovery. Word order of composite values is manufacturer-specific. Four-register mode supports normal or fully reversed words, not every arbitrary permutation. Confirm actual type and order with the device documentation."]} />
    <Sources id="sources" sources={[{"title":"Modbus Application Protocol Specification","publisher":"Modbus Organization","href":"https://www.modbus.org/file/secure/modbusprotocolspecification.pdf"},{"title":"DataView byte order and numeric representations","publisher":"MDN","href":"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DataView"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
