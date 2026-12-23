import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="process-capability-cp-cpk-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-process-capability-cp-cpk-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Enter independent process estimates"}, {"id": "detail-2", "label": "Distinguish Cp and Cpk from Pp and Ppk"}, {"id": "detail-3", "label": "Check stability before interpretation"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Enter independent process estimates"}>
      <p>{"Specification limits come from requirements, not control limits. Supply the process mean and separately estimated within and overall standard deviations; this tool does not derive subgroup estimates."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Distinguish Cp and Cpk from Pp and Ppk"}>
      <p>{"Cp compares specification width to six within-process standard deviations; Cpk uses the smaller distance to either limit divided by three within standard deviations. Pp and Ppk use the overall estimate in the same expressions."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check stability before interpretation"}>
      <p>{"A mean outside specification gives a negative centering index, not an arithmetic error. No index is an automatic acceptance decision. Establish a stable process, valid measurement system, representative samples and an appropriate distribution before drawing capability conclusions."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Cp=(USL−LSL)/(6σwithin); Cpk=min(USL−mean,mean−LSL)/(3σwithin). Replace within by overall σ for Pp and Ppk."}</p>
      <p>{"LSL 90, USL 110, mean 102, sigma 2 -> Cp 1.666667, Cpk 1.333333."}</p>
      <p>{"Reject sigma<=0 and reversed limits; negative Cpk valid outside spec; require stable process and appropriate distribution before interpretation; no automatic acceptance or defect-rate prediction."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Enter independent process estimates.", "Distinguish Cp and Cpk from Pp and Ppk.", "Check stability before interpretation."]} />
    <KeyTakeaways id="takeaways" items={["LSL 90, USL 110, mean 102, sigma 2 -> Cp 1.666667, Cpk 1.333333.", "Reject sigma<=0 and reversed limits; negative Cpk valid outside spec; require stable process and appropriate distribution before interpretation; no automatic acceptance or defect-rate prediction."]} />
    <Sources id="sources" sources={[{"title": "Two-sided capability indices", "publisher": "NIST", "href": "https://www.itl.nist.gov/div898/handbook/pmc/section1/pmc16.htm"}, {"title": "Within and overall standard deviations", "publisher": "Minitab", "href": "https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/capability-analysis/how-to/capability-analysis/normal-capability-analysis/interpret-the-results/all-statistics-and-graphs/process-data/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
