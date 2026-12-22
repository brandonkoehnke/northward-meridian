import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import { localeAlternates } from "@/lib/locales";
import GuideTool from "./GuideTool";
const slug="printer-subscription-vs-cartridge-cost";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-printer-subscription-vs-cartridge-cost", "label": "Interactive tool"}, {"id": "detail-1", "label": "Count billable pages"}, {"id": "detail-2", "label": "Use effective cartridge yield"}, {"id": "detail-3", "label": "Review rollover and exit terms"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Count billable pages"}>
      <p>{"Some plans count printed sides rather than sheets. Verify treatment of duplex pages, photos and test pages in your specific contract."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use effective cartridge yield"}>
      <p>{"A nominal yield may differ from your printing patterns or cleaning-cycle consumption. Use an observed or conservative replacement-set yield."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Review rollover and exit terms"}>
      <p>{"The model intentionally does not credit carried-over pages. Irregular printing, unused page balances and subscription-only cartridges can alter actual costs."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Extra blocks per month = ceiling(max(0, printed pages − included pages) / block size). Subscription horizon cost = months × (plan fee + block charges) + setup/exit costs. Cartridge consumption cost = printed pages × effective replacement-set cost / effective yield."}</p>
      <p>{"At 100 pages/month, a $6 plan including 50 pages with $1.50 per 10 additional pages costs $162 over 12 months. A $45 set yielding 300 usable pages costs $180 on a consumption basis."}</p>
      <p>{"Constant representative monthly usage; no rollover balance, annual plan, trial, printer purchase, paper, tax unless entered, or whole-cartridge purchase timing. Extra pages are charged in whole blocks; verify actual plan rules. Effective cartridge yield is an entered estimate, not a guarantee. Compare identical print quality."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Count billable pages.", "Use effective cartridge yield.", "Review rollover and exit terms."]} />
    <KeyTakeaways id="takeaways" items={["At 100 pages/month, a $6 plan including 50 pages with $1.50 per 10 additional pages costs $162 over 12 months. A $45 set yielding 300 usable pages costs $180 on a consumption basis.", "Constant representative monthly usage; no rollover balance, annual plan, trial, printer purchase, paper, tax unless entered, or whole-cartridge purchase timing. Extra pages are charged in whole blocks; verify actual plan rules. Effective cartridge yield is an entered estimate, not a guarantee. Compare identical print quality."]} />
    <Sources id="sources" sources={[{"title": "Illustrative vendor terms for page-based subscriptions", "publisher": "HP", "href": "https://www.hp.com/us-en/subscriptions/instant-ink/faq.html"}, {"title": "Subscription terms and cancellation", "publisher": "FTC", "href": "https://consumer.ftc.gov/articles/getting-and-out-free-trials-auto-renewals-and-negative-option-subscriptions"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
