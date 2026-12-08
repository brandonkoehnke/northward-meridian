import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="wallpaper-pattern-repeat-roll-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-wallpaper-pattern-repeat-roll-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Measure drops, not just square feet"}, {"id": "detail-2", "label": "Check how many full strips fit on each roll"}, {"id": "detail-3", "label": "Order whole rolls and keep the batch consistent"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Measure drops, not just square feet"}>
      <p>{"Wallpaper is cut in strips spanning the full wall height. The pattern label gives the vertical repeat and match type. For a straight match, round height plus trimming up to a complete repeat so successive strips can start at the same motif. For free match use zero repeat. Offset and half-drop patterns need a separate cut layout; the calculator intentionally does not model them."}</p>
      <p>{"Measure the physical roll length and width rather than relying on marketing names such as single or double roll. Round the width of each wall run up separately; do not assume partial strips can turn a corner. Use the tallest height and do not subtract ordinary doors or windows unless you have a confirmed offcut layout."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Check how many full strips fit on each roll"}>
      <p>{"A 96-inch wall plus four inches of trim needs a 100-inch cut. With a 21-inch repeat the modeled matched cut is 105 inches. A 33-foot roll has 396 inches; after reserving ten inches for initial motif alignment, three whole matched cuts fit, leaving 71 inches beyond the reserved start."}</p>
      <p>{"The first motif may require cutting off additional material; enter a per-roll start allowance and confirm it with the supplier. This conservative repeat-rounded method can overestimate when a final drop needs no subsequent alignment or when offcuts can be reused."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Order whole rolls and keep the batch consistent"}>
      <p>{"Round required strips up to whole rolls and add the chosen spare count. Compare the result with a plain paper scenario without initial alignment. Costs depend on actual physical roll pricing. Buy compatible batch numbers and follow the product-specific instructions for complicated patterns, corners and irregular walls."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the match type and physical roll dimensions.", "Confirm trim and initial motif alignment.", "Confirm whole-roll count and batch numbers with the supplier."]} />
    <KeyTakeaways id="takeaways" items={["Count full-height drops and round the cut length to the straight repeat. Confirm the physical roll, first-motif allowance and spare count; area alone can underestimate rolls.", "Straight/free match only, equal maximum height, conservative repeat rounding and entered start reserve. No offcut optimization, offset pattern, mural or opening deduction."]} />
    <Sources id="sources" sources={[{"title": "Wallpaper measuring and match terminology", "publisher": "Graham & Brown", "href": "https://www.grahambrown.com/us/page/wallpaper-faq/"}, {"title": "Wallpaper roll planning and pattern repeat", "publisher": "Graham & Brown", "href": "https://www.grahambrown.com/us/blog/how-much-wallpaper-do-i-need/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
