import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="backup-retention-storage-planner";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-backup-retention-storage-planner","label":"Interactive tool"},{"id":"detail-1","label":"Why seven restore points can need more than seven files"},{"id":"detail-2","label":"Measure changes and stored size independently"},{"id":"detail-3","label":"Plan for the write-before-cleanup peak"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Why seven restore points can need more than seven files"}>
      <p>{"An incremental backup depends on earlier files in its chain. If a recent restore point still needs the older full, the entire chain must remain. The model counts all retained physical backup files, not just the requested most recent points."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Measure changes and stored size independently"}>
      <p>{"Use a representative daily changed-byte measurement rather than total writes. Enter the observed stored/original percentage, which can exceed 100% for overhead. Already compressed media may save little space."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Plan for the write-before-cleanup peak"}>
      <p>{"The daily table reports after-cleanup capacity; the peak card also counts the newly written backup before expiration. Add operational space for verification, snapshot merges and failed jobs. Test restores and confirm actual software retention behavior."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Full stored GB = dataset × stored-size ratio; increment = full × daily change rate. Append the backup first, then remove whole chains whose last restore point is outside the retention window."}</p>
      <p>{"A 1,000 GB dataset stored at 80% yields 800 GB full backups and 40 GB daily increments at 5% change. With weekly fulls and seven daily points, creating day 14 requires 2,080 GB before removing days 1–7, leaving 1,040 GB."}</p>
      <p>{"Forward-incremental chains with one successful point per day, constant data size and changed-byte estimate; no synthetic-full merge, GFS, deduplication, metadata, temporary workspace or replication. This is a sizing model, not instructions to delete actual backup files."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Why seven restore points can need more than seven files.","Measure changes and stored size independently.","Plan for the write-before-cleanup peak."]} />
    <KeyTakeaways id="takeaways" items={["A 1,000 GB dataset stored at 80% yields 800 GB full backups and 40 GB daily increments at 5% change. With weekly fulls and seven daily points, creating day 14 requires 2,080 GB before removing days 1–7, leaving 1,040 GB.","Forward-incremental chains with one successful point per day, constant data size and changed-byte estimate; no synthetic-full merge, GFS, deduplication, metadata, temporary workspace or replication. This is a sizing model, not instructions to delete actual backup files."]} />
    <Sources id="sources" sources={[{"title":"Forward incremental backup retention policy","publisher":"Veeam","href":"https://helpcenter.veeam.com/docs/vbr/userguide/retention_incremental.html"},{"title":"Binary prefixes and bytes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
