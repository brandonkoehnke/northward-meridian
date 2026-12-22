import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="compressed-air-volume-cost-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-compressed-air-volume-cost-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Match the flow reference conditions"},{"id":"detail-2","label":"Measure at a consistent boundary"},{"id":"detail-3","label":"Interpret allocations as estimates"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Match the flow reference conditions"}>
      <p>{"Standard cubic feet are a mass-related flow convention. Use the same reference temperature and pressure for delivered flow and end use; do not mix actual compressed cubic feet with standard volume."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Measure at a consistent boundary"}>
      <p>{"Include the compressor and relevant auxiliaries in the measured power if they are included in the cost calculation. Average loaded/unloaded behavior over a representative period."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Interpret allocations as estimates"}>
      <p>{"An avoided cubic foot may not save the same average energy immediately because of compressor control behavior. Verify proposed changes with measurements, and follow equipment safety procedures."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Specific energy = system kW/(delivered scfm × 60) in kWh/scf. Event volume = end-use scfm × seconds/60. Annual volume = event volume × events/day × days. Energy allocation = annual volume × specific energy."}</p>
      <p>{"20 kW delivering 100 scfm uses 3.3333 kWh per 1,000 scf. A 20 scfm use lasting 30 s is 10 scf; 100 events/day for 250 days allocate 833.3333 kWh/year or $100 at $0.12/kWh."}</p>
      <p>{"Average allocation at the entered representative load, not necessarily marginal avoided compressor energy. Standard flow basis must match between measurements. No compressed-air pressure sizing, leaks diagnosis, blow-off recommendation or safety evaluation."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Match the flow reference conditions.","Measure at a consistent boundary.","Interpret allocations as estimates."]} />
    <KeyTakeaways id="takeaways" items={["20 kW delivering 100 scfm uses 3.3333 kWh per 1,000 scf. A 20 scfm use lasting 30 s is 10 scf; 100 events/day for 250 days allocate 833.3333 kWh/year or $100 at $0.12/kWh.","Average allocation at the entered representative load, not necessarily marginal avoided compressor energy. Standard flow basis must match between measurements. No compressed-air pressure sizing, leaks diagnosis, blow-off recommendation or safety evaluation."]} />
    <Sources id="sources" sources={[{"title":"Compressor energy cost from package power and operating time","publisher":"Atlas Copco","href":"https://www.atlascopco.com/en-us/compressors/replacement/cost-of-air-generation"},{"title":"CAGI specific package power and operating cost","publisher":"Compressed Air Best Practices","href":"https://www.airbestpractices.com/standards/iso-and-cagi/cagi-performance-verification-program-air-compressor-and-dryer-selection"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
