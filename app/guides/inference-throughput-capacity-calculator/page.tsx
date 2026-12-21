import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="inference-throughput-capacity-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-inference-throughput-capacity-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Define a worker consistently"},{"id":"detail-2","label":"Prefill and decode behave differently"},{"id":"detail-3","label":"Capacity does not determine latency"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Define a worker consistently"}>
      <p>{"A worker can be one accelerator or a multi-accelerator serving replica; use measured aggregate throughput for that same unit. Do not multiply a replica-wide measurement by its GPU count."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Prefill and decode behave differently"}>
      <p>{"Prefill processes input tokens and decode produces output tokens. Throughput depends on sequence length, batching and hardware; use a representative workload rather than advertised peak FLOPS."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Capacity does not determine latency"}>
      <p>{"Mean workload and available worker-hours provide a planning comparison. Use measured end-to-end latency for the in-flight estimate, and separately load-test peak bursts and tail latency before sizing production services."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Service seconds = prompt tokens/prefill throughput + generated tokens/decode throughput. Daily capacity = workers × 86,400 × busy fraction / service seconds. Mean in-flight = arrival rate × observed mean latency."}</p>
      <p>{"1,000 input tokens at 2,000/s plus 200 output tokens at 100/s occupy 2.5 serial-equivalent worker seconds. 10,000 requests consume about 6.94 worker-hours."}</p>
      <p>{"Additive, non-overlapped phase approximation using representative measured throughput per equivalent worker. Batching, caching, overlapping phases, scheduling, queueing, peak arrivals and tensor parallelism can change results. No exact GPU capacity or performance guarantee."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Define a worker consistently.","Prefill and decode behave differently.","Capacity does not determine latency."]} />
    <KeyTakeaways id="takeaways" items={["1,000 input tokens at 2,000/s plus 200 output tokens at 100/s occupy 2.5 serial-equivalent worker seconds. 10,000 requests consume about 6.94 worker-hours.","Additive, non-overlapped phase approximation using representative measured throughput per equivalent worker. Batching, caching, overlapping phases, scheduling, queueing, peak arrivals and tensor parallelism can change results. No exact GPU capacity or performance guarantee."]} />
    <Sources id="sources" sources={[{"title":"Benchmarking serving performance","publisher":"vLLM","href":"https://vllm.ai/blog/2025-09-05-anatomy-of-vllm"},{"title":"How attention caching works","publisher":"Hugging Face","href":"https://huggingface.co/docs/transformers/main/cache_explanation"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
