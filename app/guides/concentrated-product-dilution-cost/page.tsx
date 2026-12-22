import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import { localeAlternates } from "@/lib/locales";
import GuideTool from "./GuideTool";
const slug="concentrated-product-dilution-cost";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-concentrated-product-dilution-cost", "label": "Interactive tool"}, {"id": "detail-1", "label": "Read the ratio direction"}, {"id": "detail-2", "label": "Use comparable product service"}, {"id": "detail-3", "label": "Include discarded prepared volume"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Read the ratio direction"}>
      <p>{"A ratio of concentrate to water differs from a ratio of concentrate to total mixture. Enter parts of concentrate and parts of water separately using the label."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use comparable product service"}>
      <p>{"Compare the same labeled use and effectiveness. Price per liter alone is not a reason to substitute a product or increase dilution."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Include discarded prepared volume"}>
      <p>{"Shelf life, storage and container residue can reduce usable volume. Estimate loss only from appropriate product use and disposal instructions."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Prepared liters = concentrate liters × (concentrate parts + water parts) / concentrate parts. Usable liters = prepared liters × (1 − discarded fraction). Cost per usable liter = (concentrate price + water liters × water price) / usable liters."}</p>
      <p>{"A 1 L, $12 concentrate with a verified 1 part concentrate to 9 parts water ratio prepares 10 L. With 10% loss and $0.09 water cost, 9 L usable cost $12.09, or $1.3433/L."}</p>
      <p>{"Cost arithmetic only for products whose manufacturer already specifies the entered water ratio and permits preparation. No concentration, chemical compatibility, sanitizing efficacy, pesticide, medical, food safety or mixing instructions. Never change a labeled ratio to reduce price; compare only equivalent usable products. Assumes volumes add."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the ratio direction.", "Use comparable product service.", "Include discarded prepared volume."]} />
    <KeyTakeaways id="takeaways" items={["A 1 L, $12 concentrate with a verified 1 part concentrate to 9 parts water ratio prepares 10 L. With 10% loss and $0.09 water cost, 9 L usable cost $12.09, or $1.3433/L.", "Cost arithmetic only for products whose manufacturer already specifies the entered water ratio and permits preparation. No concentration, chemical compatibility, sanitizing efficacy, pesticide, medical, food safety or mixing instructions. Never change a labeled ratio to reduce price; compare only equivalent usable products. Assumes volumes add."]} />
    <Sources id="sources" sources={[{"title": "SI units of volume: milliliters and liters", "publisher": "NIST", "href": "https://www.nist.gov/pml/owm/si-units-volume"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
