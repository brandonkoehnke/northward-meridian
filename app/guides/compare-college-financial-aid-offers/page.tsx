import Link from "next/link";
import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";
const slug="compare-college-financial-aid-offers";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-compare-college-financial-aid-offers", "label": "Interactive tool"}, {"id": "detail-1", "label": "Build a complete cost of attendance"}, {"id": "detail-2", "label": "Compare net price before financing"}, {"id": "detail-3", "label": "Test renewal assumptions"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Build a complete cost of attendance"}>
      <p>{"Use the school’s actual award letter and add tuition, fees, housing, food, books, transportation and other required costs not already included. Federal Student Aid recommends distinguishing nonrepayable gift aid, earned work-study and borrowed funds. The headline award can include loans."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare net price before financing"}>
      <p>{"Subtract grants and scholarships you expect to keep from all-in attendance cost. Loans finance that net price rather than lowering it. The first-year gap after listed loans shows funding still needed, before work or savings. Work-study is not guaranteed cash; a job must be obtained and hours worked."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Test renewal assumptions"}>
      <p>{"Enter separate later-year gift aid; a one-time grant may not recur. The model increases each school’s cost by the entered annual rate and holds later aid constant. It excludes loan interest, eligibility determinations, future award changes and time to degree uncertainty. Confirm renewal and academic conditions with the aid offices."}</p><p><Link className="font-semibold text-[var(--accent)] underline" href="/guides/college-meal-plan-cost-per-meal">{"Compare college meal-plan costs"}</Link></p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use actual award letters for the same academic period.", "Separate grants, work-study and loans.", "Verify recurring scholarships and renewal conditions."]} />
    <KeyTakeaways id="takeaways" items={["Normalize two real college award letters: separate gift aid, work-study and borrowing, and compare first-year and multi-year costs under explicit renewal assumptions.", "Educational comparison only; no FAFSA eligibility, tax, loan selection or aid award prediction. Do not enter identifying information."]} />
    <Sources id="sources" sources={[{"title": "How to evaluate your aid offers", "publisher": "Federal Student Aid", "href": "https://studentaid.gov/articles/evaluating-financial-aid-offers/"}, {"title": "Financial aid terminology", "publisher": "Federal Student Aid", "href": "https://studentaid.gov/articles/financial-aid-dictionary/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
