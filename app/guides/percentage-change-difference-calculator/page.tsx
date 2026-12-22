import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="percentage-change-difference-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-percentage-change-difference-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Choose the denominator"}, {"id": "detail-2", "label": "Compare peers without a baseline"}, {"id": "detail-3", "label": "Distinguish rates from changes in rates"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose the denominator"}>
      <p>{"An 80-to-100 increase is 25% of the starting 80; the reverse trip from 100 to 80 is a 20% decrease. Do not use the ending value as the baseline."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare peers without a baseline"}>
      <p>{"When neither of two measurements is the reference, divide their absolute difference by the average of their absolute magnitudes. This convention is symmetric and is bounded by 200%; two zeros provide no denominator."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Distinguish rates from changes in rates"}>
      <p>{"A rate moving from 20% to 25% rises five percentage points, or 25% relative to its former level. Reverse mode divides a positive ending value by one plus the entered rate, and requires a rate greater than −100%."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Percent change = 100(new−old)/old; difference = 200|new−old|/(|old|+|new|); points = new−old; starting value = ending/(1+rate/100)."}</p>
      <p>{"80 to 100: +25%; 80 vs 100: 22.222222%; 20% to 25%: +5 percentage points."}</p>
      <p>{"Zero baseline undefined; negative baseline not interpreted as conventional growth; both zero difference reported undefined; reverse -100% nonunique/impossible. Reverse mode requires a positive ending value and rate greater than −100%."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose the denominator.", "Compare peers without a baseline.", "Distinguish rates from changes in rates."]} />
    <KeyTakeaways id="takeaways" items={["80 to 100: +25%; 80 vs 100: 22.222222%; 20% to 25%: +5 percentage points.", "Zero baseline undefined; negative baseline not interpreted as conventional growth; both zero difference reported undefined; reverse -100% nonunique/impossible. Reverse mode requires a positive ending value and rate greater than −100%."]} />
    <Sources id="sources" sources={[{"title": "Percent and proportion formulas", "publisher": "OpenStax", "href": "https://openstax.org/books/prealgebra-2e/pages/6-key-concepts"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
