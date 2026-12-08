import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="national-park-annual-pass-cost-comparison";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-national-park-annual-pass-cost-comparison", "label": "Interactive tool"}, {"id": "detail-1", "label": "Start with the pass you are eligible to use"}, {"id": "detail-2", "label": "Count admission windows rather than repeated gates"}, {"id": "detail-3", "label": "Compare the rest of the trip separately"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Start with the pass you are eligible to use"}>
      <p>{"America the Beautiful passes cover qualifying entrance and standard amenity fees at participating federal recreation sites. Coverage depends on site, pass type and how your party enters. The NPS currently distinguishes resident and nonresident passes, other special eligibility categories and per-vehicle or per-person admission. Confirm current prices, eligibility, validity dates and passholder presence on the official pages before entering quotes."}</p>
      <p>{"Rules for nonresident fees and commercial tours have recently changed. This tool covers private visits only; do not extrapolate pass coverage to commercial tours, large groups or separate vehicles. No fee table is hardcoded. Enter actual group admission with and without the specific eligible pass."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Count admission windows rather than repeated gates"}>
      <p>{"If an entrance fee covers multiple days, count it once within its validity period. For a park with no qualifying admission charge, enter zero. For each independent admission window, enter the group’s confirmed fee without a pass and any remaining admission due with the pass. Include residual fees for uncovered people or vehicle arrangements rather than assuming universal coverage."}</p>
      <p>{"The modeled avoided fee is the difference between these two quotes. For $35, $35 and $30 of fully covered admissions, an $80 example pass avoids $100 and saves $20. Other unchanged charges cancel from the savings but appear in both totals."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare the rest of the trip separately"}>
      <p>{"Campgrounds, reservation fees, concession services, some parking and state or tribal lands may not be covered. Put unchanged fees in the separate field and verify any different fees in each admission quote. Consider cheaper site-specific passes or free/special eligibility passes if available. The result is arithmetic, not a claim of entitlement."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm the pass you are eligible to purchase.", "Check each site’s admission rules and fee validity.", "Separate uncovered and reservation fees."]} />
    <KeyTakeaways id="takeaways" items={["Add confirmed admission windows the pass would cover and compare with the eligible pass’s all-in price. Verify party coverage and separate uncovered charges before buying.", "Private visits only. All fees must be checked for the actual trip date, party, eligibility and pass period. No live pricing or entitlement prediction."]} />
    <Sources id="sources" sources={[{"title": "Entrance passes and eligibility", "publisher": "National Park Service", "href": "https://www.nps.gov/planyourvisit/passes.htm"}, {"title": "Entrance fees by park", "publisher": "National Park Service", "href": "https://www.nps.gov/aboutus/entrance-fee-prices.htm"}, {"title": "Nonresident fees and pass policy", "publisher": "National Park Service", "href": "https://www.nps.gov/aboutus/nonresident-fees.htm"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
