import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="api-pagination-call-time-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-api-pagination-call-time-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Find the pagination contract"},{"id":"detail-2","label":"Concurrency requires independent requests"},{"id":"detail-3","label":"Keep a separate request and time budget"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Find the pagination contract"}>
      <p>{"Check the endpoint documentation for default and maximum page size. Some APIs provide next links, cursor tokens or unknown total counts. Use a confirmed count or a bounded estimate rather than assuming the first response describes the whole dataset."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Concurrency requires independent requests"}>
      <p>{"Offset-based pages may be independently requestable, but cursor pages often require the previous response. In that case set concurrency to one. Use the provider rate-limit headers and allowed concurrency, not the fastest possible loop."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Keep a separate request and time budget"}>
      <p>{"Use the remaining quota, not an advertised total allowance. The planner compares quota and a simple sustained pacing model; real servers may return throttling or errors. Honor retry guidance and do not repeatedly poll when the service asks you to wait."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Pages = ceil(records/page size); serial seconds = pages × latency; independent batches = ceil(pages/concurrency). Planning duration is the greater of batched latency time and calls/rate budget time."}</p>
      <p>{"10,000 records at 100 per page means 100 calls. At 250 ms and four independent concurrent requests the no-pacing estimate is 6.25 seconds. At 60 calls/minute, reserve 100 seconds of rate budget."}</p>
      <p>{"Known record count and fixed full page size except last page. Zero records means no data-page calls; endpoint discovery, empty-page probes, cursor dependencies, retries, backoff, variable response sizes and burst limits are excluded. Rate budget time is a pacing assumption, not an exact completion or permission to bypass API limits."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Find the pagination contract.","Concurrency requires independent requests.","Keep a separate request and time budget."]} />
    <KeyTakeaways id="takeaways" items={["10,000 records at 100 per page means 100 calls. At 250 ms and four independent concurrent requests the no-pacing estimate is 6.25 seconds. At 60 calls/minute, reserve 100 seconds of rate budget.","Known record count and fixed full page size except last page. Zero records means no data-page calls; endpoint discovery, empty-page probes, cursor dependencies, retries, backoff, variable response sizes and burst limits are excluded. Rate budget time is a pacing assumption, not an exact completion or permission to bypass API limits."]} />
    <Sources id="sources" sources={[{"title":"Using pagination in the REST API","publisher":"GitHub Docs","href":"https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api"},{"title":"Binary prefixes and bytes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
