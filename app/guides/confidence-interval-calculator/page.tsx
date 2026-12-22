import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="confidence-interval-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-confidence-interval-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Choose the statistic and uncertainty"}, {"id": "detail-2", "label": "Use Wilson for a proportion"}, {"id": "detail-3", "label": "Interpret coverage rather than probability of the parameter"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose the statistic and uncertainty"}>
      <p>{"Use Student t when estimating a mean from a sample standard deviation, with n−1 degrees of freedom. Use z only when the population standard deviation is known. Both require suitable representative independent observations."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use Wilson for a proportion"}>
      <p>{"Enter a whole-number count of successes and the total trials. The Wilson interval uses a shifted center and respects the 0 to 1 limits, including all-failure and all-success cases."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Interpret coverage rather than probability of the parameter"}>
      <p>{"A 95% confidence procedure covers the fixed population parameter in about 95% of repeated samples under its assumptions. It does not establish a 95% posterior probability for this particular interval. Small samples, clustering and selection bias require additional care."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Mean interval = mean ± critical×SD/√n. Wilson center = (p+z²/(2n))/(1+z²/n); half-width = z√(p(1−p)/n+z²/(4n²))/(1+z²/n)."}</p>
      <p>{"Mean 10, s=2, n=25, 95% t interval approximately [9.17444,10.82556]."}</p>
      <p>{"Independent representative observations; small-n t assumptions; proportion count integer 0..n, Wilson not Wald; no interpretation as posterior probability. Sample size 1 to 100,001; Student t requires at least two. Standard deviation is positive."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose the statistic and uncertainty.", "Use Wilson for a proportion.", "Interpret coverage rather than probability of the parameter."]} />
    <KeyTakeaways id="takeaways" items={["Mean 10, s=2, n=25, 95% t interval approximately [9.17444,10.82556].", "Independent representative observations; small-n t assumptions; proportion count integer 0..n, Wilson not Wald; no interpretation as posterior probability. Sample size 1 to 100,001; Student t requires at least two. Standard deviation is positive."]} />
    <Sources id="sources" sources={[{"title": "Confidence limits for a mean", "publisher": "NIST", "href": "https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm"}, {"title": "Wilson proportion confidence limits", "publisher": "NIST", "href": "https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
