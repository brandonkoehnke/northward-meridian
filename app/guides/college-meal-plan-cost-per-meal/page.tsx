import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";
const slug="college-meal-plan-cost-per-meal";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-college-meal-plan-cost-per-meal", "label": "Interactive tool"}, {"id": "detail-1", "label": "Check when the balance expires"}, {"id": "detail-2", "label": "Count realistic redemptions"}, {"id": "detail-3", "label": "Compare equivalent food purchases"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Check when the balance expires"}>
      <p>{"Some plans reset swipes weekly; others supply a term-wide block. University policies differ, and dining dollars may expire on a different date. Use the plan document rather than assuming all swipes roll over. Enter the weeks you are actually on campus."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Count realistic redemptions"}>
      <p>{"For 16 weeks with 12 weekly swipes, 192 swipes are available. If you attend 14 weeks and use 10 each week, you use 140. Credit only dining dollars you expect to spend on purchases you would otherwise make, not their face value if they expire."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare equivalent food purchases"}>
      <p>{"Add purchased meals that exceed plan swipes and any non-meal dining spending not covered by redeemed dollars. Compare the same consumption without the plan. Meal quality, convenience, dietary needs and mandatory residence-hall plan requirements may override a lower modeled cost."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read swipe reset and refund rules.", "Use a realistic campus schedule and dining-dollar redemption.", "Compare the same meals and purchases; check mandatory plan requirements."]} />
    <KeyTakeaways id="takeaways" items={["Compare meal-plan price with realistically used swipes and dining dollars, unused entitlements, supplemental meals and a no-plan alternative.", "No school database or dining-plan eligibility determination; even distribution of meals per present week."]} />
    <Sources id="sources" sources={[{"title": "Example meal plan reset and expiry policy", "publisher": "University of North Texas", "href": "https://dining.unt.edu/about/policies.html"}, {"title": "Meal plan options and terms", "publisher": "USC Hospitality", "href": "https://hospitality.usc.edu/meal-plan-options/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
