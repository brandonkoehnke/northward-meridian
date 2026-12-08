import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";
const slug="phone-trade-in-vs-private-sale";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-phone-trade-in-vs-private-sale", "label": "Interactive tool"}, {"id": "detail-1", "label": "Translate both offers into usable value"}, {"id": "detail-2", "label": "Include sale friction"}, {"id": "detail-3", "label": "Protect your information"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Translate both offers into usable value"}>
      <p>{"A trade-in credit may be spread over monthly bills or require a new service plan. Enter only the amount you realistically expect to realize after conditions; compare it with a private-sale price for the same device and condition. Do not double-count a purchase discount."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Include sale friction"}>
      <p>{"Marketplace fees, payment processing, shipping and packaging reduce gross proceeds. Model a failed-sale alternative separately and use your own probability. Subtract extra time only if you value it for this decision; the cash result remains visible."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Protect your information"}>
      <p>{"Before handing over a phone, back up and erase personal data, remove cards and unlink accounts using the manufacturer’s instructions. The FTC offers a checklist. Check trade-in condition rules, payment protection and return deadlines; a higher expected price is not guaranteed."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Obtain both real offers.", "Check payout conditions and sale fees.", "Back up, unlink and erase personal information before transfer."]} />
    <KeyTakeaways id="takeaways" items={["Compare actual trade-in offers and resale quotes after fees, shipping, time and a failed-sale fallback scenario.", "No device price database, sale prediction, scam detection or tax estimate."]} />
    <Sources id="sources" sources={[{"title": "Remove personal information from a phone", "publisher": "FTC", "href": "https://consumer.ftc.gov/articles/how-remove-your-personal-information-you-get-rid-your-phone"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
