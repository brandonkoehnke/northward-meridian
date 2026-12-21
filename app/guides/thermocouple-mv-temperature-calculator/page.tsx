import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="thermocouple-mv-temperature-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-thermocouple-mv-temperature-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Confirm the letter designation"},{"id":"detail-2","label":"Account for the actual reference junction"},{"id":"detail-3","label":"Use a bounded inversion"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Confirm the letter designation"}>
      <p>{"K and J use different reference curves. A millivolt value alone does not identify the thermocouple type."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Account for the actual reference junction"}>
      <p>{"The reference tables are relative to a 0 °C junction. For a measured voltage at another junction temperature, compensate with the reference EMF before inverting."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use a bounded inversion"}>
      <p>{"The tool solves the forward equation only on the declared interval, rather than extrapolating. A numerical result does not establish actual sensor accuracy or rated operating range."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Use NIST ITS-90 forward reference E(T) relative to 0 °C. Measured mV = E(hot) − E(cold). For inverse, add E(cold) and solve E(hot) by bisection on the bounded monotonic interval. Type K uses separate negative and positive polynomials plus its positive-range exponential term; Type J uses its lower-range polynomial."}</p>
      <p>{"With a 0 °C cold junction, 100 °C gives about 4.096 mV for Type K and 5.269 mV for Type J. At nonzero cold-junction temperature, subtract the reference EMF at that temperature."}</p>
      <p>{"Only Type K −200 to 1000 °C and Type J −200 to 760 °C; cold junction −50 to 100 °C. These are tool reference bounds, not sensor ratings. Ideal reference functions, no extension-wire, inhomogeneity, calibration, amplifier, junction or safety guarantee."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm the letter designation.","Account for the actual reference junction.","Use a bounded inversion."]} />
    <KeyTakeaways id="takeaways" items={["With a 0 °C cold junction, 100 °C gives about 4.096 mV for Type K and 5.269 mV for Type J. At nonzero cold-junction temperature, subtract the reference EMF at that temperature.","Only Type K −200 to 1000 °C and Type J −200 to 760 °C; cold junction −50 to 100 °C. These are tool reference bounds, not sensor ratings. Ideal reference functions, no extension-wire, inhomogeneity, calibration, amplifier, junction or safety guarantee."]} />
    <Sources id="sources" sources={[{"title":"ITS-90 thermocouple database and reference functions","publisher":"NIST","href":"https://www.nist.gov/publications/nist-60-nist-its-90-thermocouple-database"},{"title":"Type J reference polynomial transcription","publisher":"Aviatechno (NIST-derived reference)","href":"https://aviatechno.net/thermo/table_its90_typej.php"},{"title":"NIST Monograph 175: ITS-90 reference functions and tables","publisher":"NIST","href":"https://www.nist.gov/publications/temperature-electromotive-force-reference-functions-and-tables-letter-designated"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
