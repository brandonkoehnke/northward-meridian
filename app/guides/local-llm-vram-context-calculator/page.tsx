import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="local-llm-vram-context-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-local-llm-vram-context-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Read model configuration, not just its name"},{"id":"detail-2","label":"Use KV heads rather than query heads"},{"id":"detail-3","label":"Reserve memory and test a representative workload"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Read model configuration, not just its name"}>
      <p>{"Use the actual parameter count and effective storage precision. Quantized formats add scale and block metadata, and some tensors may use higher precision; replace the overhead with a measured value when possible."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use KV heads rather than query heads"}>
      <p>{"Grouped-query attention can share keys and values across query heads. The cache grows with stored tokens and independent sequences. Include both prompt and generated tokens; do not multiply by a context window that is not retained by the runtime."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Reserve memory and test a representative workload"}>
      <p>{"Model files on disk, device memory and total system memory are different quantities. Inference runtime, temporary activations, CUDA graphs and fragmentation can consume substantial additional memory. Compare measured peak usage against this planning estimate."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Weight GiB = parameter count × effective weight bits / 8 × (1 + overhead) / 2^30. KV GiB = 2 × layers × KV heads × head dimension × retained tokens × sequences × KV bits / 8 / 2^30."}</p>
      <p>{"An 8B model at 4 bits plus 10% weight overhead uses about 4.10 GiB. With 32 layers, 8 KV heads, 128 values/head and 8,192 tokens at 16-bit cache precision, KV uses exactly 1 GiB per sequence."}</p>
      <p>{"Conventional decoder-only attention with equal K/V dimensions and a fully retained cache; no model-specific sliding window, MLA, hybrid architecture, quantization packing or tensor-parallel distribution. User reserve must cover activations, allocator and runtime. The bare payload excludes weight overhead and runtime reserve; the full budget includes both entered allowances. Neither is a measured minimum or upper guarantee. No hardware or model database."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read model configuration, not just its name.","Use KV heads rather than query heads.","Reserve memory and test a representative workload."]} />
    <KeyTakeaways id="takeaways" items={["An 8B model at 4 bits plus 10% weight overhead uses about 4.10 GiB. With 32 layers, 8 KV heads, 128 values/head and 8,192 tokens at 16-bit cache precision, KV uses exactly 1 GiB per sequence.","Conventional decoder-only attention with equal K/V dimensions and a fully retained cache; no model-specific sliding window, MLA, hybrid architecture, quantization packing or tensor-parallel distribution. User reserve must cover activations, allocator and runtime. The bare payload excludes weight overhead and runtime reserve; the full budget includes both entered allowances. Neither is a measured minimum or upper guarantee. No hardware or model database."]} />
    <Sources id="sources" sources={[{"title":"How attention caching works","publisher":"Hugging Face","href":"https://huggingface.co/docs/transformers/main/cache_explanation"},{"title":"Binary prefixes and bytes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
