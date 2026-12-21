import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="dns-ttl-cache-expiry-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-dns-ttl-cache-expiry-calculator","label":"Interactive tool"},{"id":"detail-1","label":"A TTL is a caching instruction, not propagation time"},{"id":"detail-2","label":"Stage a lower TTL before planned changes"},{"id":"detail-3","label":"Check actual DNS behavior separately"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"A TTL is a caching instruction, not propagation time"}>
      <p>{"A resolver can reuse a cached answer until its lifetime expires. Changing an authoritative record or TTL does not send an instruction to every existing cache."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Stage a lower TTL before planned changes"}>
      <p>{"If you lower TTL first, original cached copies may survive for the original TTL. After sufficient staging, a resolver fetching the old record should receive the lower TTL, assuming the authoritative change is visible."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check actual DNS behavior separately"}>
      <p>{"Different resolver policies and cached negative answers can affect observed behavior. Verify the authoritative record, then check representative recursive resolvers. The calculator does not query DNS or reveal private domains."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Remaining TTL = original TTL − cache age. Current cached answer remaining at change = max(0, remaining − staging delay). Conservative exposure = maximum remaining current/old cache and TTL of a fresh cache just before change."}</p>
      <p>{"With a one-hour original TTL and reduction to five minutes, wait a full original TTL before changing the record to exhaust older caches in the ordinary model. A resolver refreshing just before the change may still hold the old answer for the new five-minute TTL."}</p>
      <p>{"Ordinary positive-answer TTL arithmetic, assuming TTL changes become visible at all authoritative servers immediately. Excludes stale-answer extensions, negative caching, resolver TTL caps, delegation, recursive cache layers, client caching and propagation delays. Not a guarantee of global convergence."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["A TTL is a caching instruction, not propagation time.","Stage a lower TTL before planned changes.","Check actual DNS behavior separately."]} />
    <KeyTakeaways id="takeaways" items={["With a one-hour original TTL and reduction to five minutes, wait a full original TTL before changing the record to exhaust older caches in the ordinary model. A resolver refreshing just before the change may still hold the old answer for the new five-minute TTL.","Ordinary positive-answer TTL arithmetic, assuming TTL changes become visible at all authoritative servers immediately. Excludes stale-answer extensions, negative caching, resolver TTL caps, delegation, recursive cache layers, client caching and propagation delays. Not a guarantee of global convergence."]} />
    <Sources id="sources" sources={[{"title":"Domain names: concepts and facilities","publisher":"RFC Editor","href":"https://www.rfc-editor.org/rfc/rfc1034"},{"title":"Domain names: implementation and specification","publisher":"RFC Editor","href":"https://www.rfc-editor.org/rfc/rfc1035"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
