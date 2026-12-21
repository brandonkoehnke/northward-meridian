import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="tolerance-stackup-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-tolerance-stackup-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Build a signed dimension chain"},{"id":"detail-2","label":"Use limits for guaranteed arithmetic"},{"id":"detail-3","label":"Treat RSS separately"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Build a signed dimension chain"}>
      <p>{"Choose a common axis and define the gap as a sum of positive dimensions and negative dimensions. Do not combine dimensions in different directions as though they were collinear."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use limits for guaranteed arithmetic"}>
      <p>{"In a subtraction, the largest subtracted component creates the smallest gap. The worst-case interval covers independent combinations of the supplied limits; actual geometry may constrain the combinations."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Treat RSS separately"}>
      <p>{"Only provide measured or otherwise justified standard deviations. A drawing tolerance is not a standard deviation. Correlated processes, drift and nonlinearity require a different analysis. Compare the worst-case interval to the required gap, not RSS."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Add signed nominal dimensions. For positive terms lower = nominal − minus and upper = nominal + plus; for negative terms reverse the endpoints. Sum the exact endpoint intervals. RSS = sqrt(sum of entered independent standard deviations squared), not a tolerance bound."}</p>
      <p>{"100 +0.2/−0.1 minus 60 +0.1/−0.05 minus 30 +0.05/−0.1 gives nominal 10 mm, minimum 9.75 mm, maximum 10.35 mm."}</p>
      <p>{"One-dimensional linear stack only. RSS is conditional on independent zero-mean process variation with actual standard deviations; no yield, probability, GD&T interpretation or acceptance certification. All dimensions in mm, at most six decimal places."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Build a signed dimension chain.","Use limits for guaranteed arithmetic.","Treat RSS separately."]} />
    <KeyTakeaways id="takeaways" items={["100 +0.2/−0.1 minus 60 +0.1/−0.05 minus 30 +0.05/−0.1 gives nominal 10 mm, minimum 9.75 mm, maximum 10.35 mm.","One-dimensional linear stack only. RSS is conditional on independent zero-mean process variation with actual standard deviations; no yield, probability, GD&T interpretation or acceptance certification. All dimensions in mm, at most six decimal places."]} />
    <Sources id="sources" sources={[{"title":"Tolerance limits and dimensioning","publisher":"GD&T Basics","href":"https://www.gdandtbasics.com/how-are-tolerance-limits-defined/"},{"title":"Combining uncorrelated standard uncertainties","publisher":"NIST","href":"https://www.nist.gov/pml/nist-technical-note-1297/nist-tn-1297-5-combined-standard-uncertainty"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
