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
const slug="usps-in-transit-next-facility-arriving-late";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url, languages: {en: url, es: `${site}/es/guides/usps-en-transito-llegando-tarde`}},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-usps-in-transit-next-facility-arriving-late", "label": "Interactive tool"}, {"id": "detail-1", "label": "What the in-transit status means"}, {"id": "detail-2", "label": "When a delay merits follow-up"}, {"id": "detail-3", "label": "Use the official tracking action"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <div className="mx-auto max-w-4xl px-6 pt-6"><Link lang="es" className="text-sm font-semibold text-[var(--accent)] underline" href="/es/guides/usps-en-transito-llegando-tarde">Leer la guía en español</Link></div>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"What the in-transit status means"}>
      <p>{"USPS reports that a parcel is being processed or transported in its network. The generic in-transit message does not identify a live location or establish a new physical scan. Read the latest event and the last named facility separately. A shipping-partner or label-only status is different."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"When a delay merits follow-up"}>
      <p>{"The expected delivery date is not always a guarantee. Check the actual mail class and current USPS service standards; weekends and holidays can change the relevant interval. If the expected window or applicable standard is exceeded, contact USPS and the sender. Do not treat a fixed number of days since an automatic update as a universal lost-mail threshold."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use the official tracking action"}>
      <p>{"If tracking offers a research or service-request step, use that step. Keep the mailing receipt, order delivery promise and seller deadlines; missing-mail searches and claims have separate eligibility rules. If the status changes, follow the new status rather than this screen."}</p><p><Link className="font-semibold text-[var(--accent)] underline" href="/guides/usps-shipping-partner-awaiting-item">{"Shipping Partner, USPS Awaiting Item"}</Link></p><p><Link className="font-semibold text-[var(--accent)] underline" href="/guides/usps-shipping-label-created-awaiting-item">{"Label creation and handoff"}</Link></p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the latest official tracking event.", "Check mail-class service standards and the expected date.", "Use the investigation action if offered; preserve seller deadlines."]} />
    <KeyTakeaways id="takeaways" items={["Separate an in-transit update from the last physical scan and choose a next step using your delivery window and USPS service standard.", "No live tracking, delivery estimate, guarantee or claim eligibility determination. Do not enter a tracking number."]} />
    <Sources id="sources" sources={[{"title": "USPS tracking status help", "publisher": "USPS", "href": "https://faq.usps.com/articles/FAQ/Where-is-my-package"}, {"title": "Delayed mail and packages", "publisher": "USPS", "href": "https://faq.usps.com/articles/Knowledge/Delayed-Mail-and-Packages"}, {"title": "Contact USPS", "publisher": "USPS", "href": "https://www.usps.com/help/contact-us.htm"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
