import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="sample-size-margin-of-error-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-sample-size-margin-of-error-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Choose a planning quantity"}, {"id": "detail-2", "label": "Use a simple random sample model"}, {"id": "detail-3", "label": "Round up and check the design"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose a planning quantity"}>
      <p>{"For a proportion enter an expected fraction between 0 and 1; 0.5 maximizes p(1−p) and is conservative for variance. For a mean enter a justified population standard deviation in the data units."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use a simple random sample model"}>
      <p>{"The initial sample size is z²v/E², where v is the planning variance and E the absolute target margin. With sampling without replacement from N units use n=N/(1+(N−1)/n0), where v uses denominator N for the population mean model."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Round up and check the design"}>
      <p>{"Round the required size upward to a whole observation. At 95%, p=0.5 and E=0.05 require 385 under the large-population approximation. Cluster effects, nonresponse, small expected counts and hypothesis-test power are not included."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Large-population n₀=z²v/E²; finite n=N/(1+(N−1)/n₀). Round up. E=z√[v/n×(N−n)/(N−1)] for finite sampling, or z√(v/n) otherwise."}</p>
      <p>{"95%, p=.5, margin .05 -> 385 before finite population correction."}</p>
      <p>{"Positive margin and sigma, integer population; design effect/nonresponse not automatic; no hypothesis-test power claims. For finite mean planning, entered sigma uses population denominator N. Proportion p strictly between zero and one."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose a planning quantity.", "Use a simple random sample model.", "Round up and check the design."]} />
    <KeyTakeaways id="takeaways" items={["95%, p=.5, margin .05 -> 385 before finite population correction.", "Positive margin and sigma, integer population; design effect/nonresponse not automatic; no hypothesis-test power claims. For finite mean planning, entered sigma uses population denominator N. Proportion p strictly between zero and one."]} />
    <Sources id="sources" sources={[{"title": "Finite population correction and sample planning", "publisher": "Penn State STAT 506", "href": "https://online.stat.psu.edu/stat506/Lesson02"}, {"title": "Confidence limits for a mean", "publisher": "NIST", "href": "https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
