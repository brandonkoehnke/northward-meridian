import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="series-parallel-capacitance-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-series-parallel-capacitance-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Select a common unit and connection"}, {"id": "detail-2", "label": "Distinguish common charge from common voltage"}, {"id": "detail-3", "label": "Treat stored energy and ratings separately"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Select a common unit and connection"}>
      <p className="[overflow-wrap:anywhere]">{"Enter positive values in pF, nF, µF, mF or F, all using the same selected unit. Results are expressed in microfarads and charge in microcoulombs. Series capacitance is no greater than the smallest element; parallel capacitance is the sum."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Distinguish common charge from common voltage"}>
      <p className="[overflow-wrap:anywhere]">{"For initially uncharged ideal capacitors brought to DC equilibrium, series elements carry equal charge magnitude and smaller capacitance has larger voltage. In parallel, every element sees the same voltage and charge is proportional to capacitance."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Treat stored energy and ratings separately"}>
      <p className="[overflow-wrap:anywhere]">{"Stored energy is one half C times voltage squared. Ideal series voltage division does not guarantee real voltage balancing; leakage, tolerances and initial charge matter. Capacitors may retain hazardous energy; this calculator provides no discharge procedure or safe working rating."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Cseries = 1 / Σ(1/Ci); Cparallel = ΣCi. Q = Ceq V; series Vi = Q/Ci; parallel Qi = Ci V. E = ½ Ceq V²."}</p>
      <p className="[overflow-wrap:anywhere]">{"10 µF and 20 µF give 6.666667 µF in series or 30 µF in parallel. At 12 V the series voltages are 8 V and 4 V."}</p>
      <p className="[overflow-wrap:anywhere]">{"Initially uncharged ideal capacitors, DC equilibrium, pure series or parallel groups only. No transient, leakage, ESR, voltage balancing, discharge safety or component selection."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Select a common unit and connection.", "Distinguish common charge from common voltage.", "Treat stored energy and ratings separately."]} />
    <KeyTakeaways id="takeaways" items={["10 µF and 20 µF give 6.666667 µF in series or 30 µF in parallel. At 12 V the series voltages are 8 V and 4 V.", "Initially uncharged ideal capacitors, DC equilibrium, pure series or parallel groups only. No transient, leakage, ESR, voltage balancing, discharge safety or component selection."]} />
    <Sources id="sources" sources={[{"title": "Capacitors in series and parallel", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-2/pages/8-2-capacitors-in-series-and-in-parallel"}, {"title": "Energy stored in a capacitor", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-2/pages/8-3-energy-stored-in-a-capacitor"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
