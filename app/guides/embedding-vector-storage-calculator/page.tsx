import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="embedding-vector-storage-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-embedding-vector-storage-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Count the vectors you will actually retain"},{"id":"detail-2","label":"Distinguish dimensions from precision"},{"id":"detail-3","label":"Measure the overhead in a real index"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Count the vectors you will actually retain"}>
      <p>{"A document may produce multiple embeddings from chunks. Include duplicate versions, historical snapshots or separate fields when they are independently stored."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Distinguish dimensions from precision"}>
      <p>{"A 1,536-dimensional float32 vector contains 6,144 payload bytes before row or vector headers. Different numeric representations can require different index implementations and may change retrieval quality."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Measure the overhead in a real index"}>
      <p>{"A database may store vector values, graph edges, row metadata, indexes and multiple copies. Build a sample and compare actual on-disk size against raw bytes, then use a measured allowance."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Raw bytes = vectors × dimensions × bytes/component. Total = (raw bytes + metadata + raw bytes × index allowance) × stored copies."}</p>
      <p>{"One million 1,536-dimensional float32 vectors require 6.144 GB raw. Add 0.2 GB metadata and 30% index allowance, then two copies: 16.3744 GB total."}</p>
      <p>{"Raw numeric payload, user-entered overhead and copies only. Actual row headers, alignment, index topology, WAL, compression, deleted rows, backup and runtime RAM vary by implementation. No precision-conversion or recall prediction."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Count the vectors you will actually retain.","Distinguish dimensions from precision.","Measure the overhead in a real index."]} />
    <KeyTakeaways id="takeaways" items={["One million 1,536-dimensional float32 vectors require 6.144 GB raw. Add 0.2 GB metadata and 30% index allowance, then two copies: 16.3744 GB total.","Raw numeric payload, user-entered overhead and copies only. Actual row headers, alignment, index topology, WAL, compression, deleted rows, backup and runtime RAM vary by implementation. No precision-conversion or recall prediction."]} />
    <Sources id="sources" sources={[{"title":"Vector types and storage size","publisher":"pgvector","href":"https://github.com/pgvector/pgvector"},{"title":"Binary prefixes and bytes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
