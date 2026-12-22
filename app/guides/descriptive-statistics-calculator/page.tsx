import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="descriptive-statistics-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-descriptive-statistics-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Prepare a clean list"}, {"id": "detail-2", "label": "Choose sample or population variance"}, {"id": "detail-3", "label": "Interpret spread and quartiles"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Prepare a clean list"}>
      <p>{"Separate observations with whitespace or commas. A decimal point is the decimal separator. Do not include thousands separators, headers or missing-value codes; invalid tokens are rejected rather than silently removed."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Choose sample or population variance"}>
      <p>{"The same sum of squared deviations is divided by n for the complete population or n−1 for sample variance. A single observation has population variance zero, but sample variance is undefined."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Interpret spread and quartiles"}>
      <p>{"Variance has squared units; standard deviation restores original units. Quartiles use type-7 interpolation: rank (n−1)p on the sorted zero-indexed list. Other software conventions can produce different quartiles, particularly with small samples."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Mean=Σx/n; population variance=Σ(x−mean)²/n; sample variance=Σ(x−mean)²/(n−1); standard deviation=√variance. Type-7 quartile interpolates at rank (n−1)p."}</p>
      <p>{"1,2,3,4 -> mean 2.5, population variance 1.25, sample variance 5/3."}</p>
      <p>{"Reject invalid tokens rather than skip; sample n<2 undefined; scaled/centered computation and stable summation; no inference of distribution. Commas separate values, not thousands groups. Maximum 1,000 observations."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Prepare a clean list.", "Choose sample or population variance.", "Interpret spread and quartiles."]} />
    <KeyTakeaways id="takeaways" items={["1,2,3,4 -> mean 2.5, population variance 1.25, sample variance 5/3.", "Reject invalid tokens rather than skip; sample n<2 undefined; scaled/centered computation and stable summation; no inference of distribution. Commas separate values, not thousands groups. Maximum 1,000 observations."]} />
    <Sources id="sources" sources={[{"title": "Measures of the center of data", "publisher": "OpenStax", "href": "https://openstax.org/books/introductory-statistics-2e/pages/2-5-measures-of-the-center-of-the-data"}, {"title": "Measures of scale", "publisher": "NIST", "href": "https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm"}, {"title": "Type-7 sample quantiles", "publisher": "R documentation", "href": "https://stat.ethz.ch/R-manual/R-patched/RHOME/library/stats/help/quantile.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
