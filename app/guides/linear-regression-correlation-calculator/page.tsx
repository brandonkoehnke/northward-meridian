import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="linear-regression-correlation-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-linear-regression-correlation-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Pair the observations correctly"}, {"id": "detail-2", "label": "Interpret slope, intercept and fit"}, {"id": "detail-3", "label": "Inspect the scatter and residuals"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Pair the observations correctly"}>
      <p>{"Each predictor value must correspond to the response at the same list position. At least two distinct predictor values are required. Sorting the two lists independently destroys the relationship."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Interpret slope, intercept and fit"}>
      <p>{"The ordinary least-squares line with intercept minimizes squared vertical residuals. Pearson r describes linear association; R² equals its square for this model with intercept when response variance is nonzero. Constant responses make r and R² undefined."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Inspect the scatter and residuals"}>
      <p>{"Residuals show where the fitted line disagrees with observations. A strong fit is not a causal claim. Predictions outside the observed x range are flagged, and this tool does not provide inferential or prediction intervals."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Slope=Sxy/Sxx; intercept=mean(y)−slope×mean(x); r=Sxy/√(SxxSyy); R²=r². Residual=y−fitted y."}</p>
      <p>{"(1,2),(2,4),(3,6) -> slope 2, intercept 0, r=1."}</p>
      <p>{"Require distinct x for slope; constant y correlation/R2 undefined; reject mismatched pairs; no causation or unsupported interval inference."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Pair the observations correctly.", "Interpret slope, intercept and fit.", "Inspect the scatter and residuals."]} />
    <KeyTakeaways id="takeaways" items={["(1,2),(2,4),(3,6) -> slope 2, intercept 0, r=1.", "Require distinct x for slope; constant y correlation/R2 undefined; reject mismatched pairs; no causation or unsupported interval inference."]} />
    <Sources id="sources" sources={[{"title": "Least squares criterion", "publisher": "NIST", "href": "https://www.itl.nist.gov/div898/handbook/pmd/section4/pmd431.htm"}, {"title": "Scatter plots and association", "publisher": "NIST", "href": "https://www.itl.nist.gov/div898/handbook/eda/section3/eda33q.htm"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
