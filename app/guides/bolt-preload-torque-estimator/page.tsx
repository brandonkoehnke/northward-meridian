import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="bolt-preload-torque-estimator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-bolt-preload-torque-estimator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Treat the nut factor as measured input"}, {"id": "detail-2", "label": "Choose what is held fixed"}, {"id": "detail-3", "label": "Use the correct installation procedure"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Treat the nut factor as measured input"}>
      <p className="[overflow-wrap:anywhere]">{"The nut factor is a dimensionless empirical factor that represents the combined effect of geometry and friction in a particular fastening condition. The example is synthetic, not a recommendation. Enter nominal diameter and a justified nut factor range from applicable joint-specific evidence."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Choose what is held fixed"}>
      <p className="[overflow-wrap:anywhere]">{"In torque mode, enter a hypothetical preload and calculate the torque implied by the nominal K. In preload mode, enter hypothetical torque and calculate the modeled preload. The sensitivity table independently holds the nominal preload or torque fixed across the same K range. A lower K raises preload when torque is fixed."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use the correct installation procedure"}>
      <p className="[overflow-wrap:anywhere]">{"A calculated value is not a tightening specification. Thread and bearing surface conditions, lubrication, running torque, proof load, joint stiffness, embedment and variation can materially affect the actual joint. The cited NASA material illustrates the relation and uncertainty, not an endorsement of any hardware or installation."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"T = K F d; F = T / (K d). d is nominal diameter in m, T in N·m and F in N. At fixed torque, modeled preload is inversely proportional to K."}</p>
      <p className="[overflow-wrap:anywhere]">{"Synthetic K = 0.2, hypothetical preload 10,000 N and diameter 10 mm give 20 N·m in this model. At fixed 20 N·m, K = 0.15 gives 13,333.33 N and K = 0.25 gives 8,000 N."}</p>
      <p className="[overflow-wrap:anywhere]">{"Illustrative model only. No target preload, tightening recommendation, fastener capacity, joint design, installation instruction or compliance assertion. Use the applicable manufacturer procedure and qualified engineering review."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Treat the nut factor as measured input.", "Choose what is held fixed.", "Use the correct installation procedure."]} />
    <KeyTakeaways id="takeaways" items={["Synthetic K = 0.2, hypothetical preload 10,000 N and diameter 10 mm give 20 N·m in this model. At fixed 20 N·m, K = 0.15 gives 13,333.33 N and K = 0.25 gives 8,000 N.", "Illustrative model only. No target preload, tightening recommendation, fastener capacity, joint design, installation instruction or compliance assertion. Use the applicable manufacturer procedure and qualified engineering review."]} />
    <Sources id="sources" sources={[{"title": "Fastener Design Manual, torque derivations and limitations", "publisher": "NASA Reference Publication 1228", "href": "https://ntrs.nasa.gov/citations/19900009424"}, {"title": "Appendix A.2, torque-controlled preload variation (Eq. 24)", "publisher": "NASA-STD-5020B", "href": "https://standards.nasa.gov/node/254"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
