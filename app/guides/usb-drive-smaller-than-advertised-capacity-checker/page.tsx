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
const slug="usb-drive-smaller-than-advertised-capacity-checker";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-usb-drive-smaller-than-advertised-capacity-checker", "label": "Interactive tool"}, {"id": "detail-1", "label": "Decimal versus binary reporting"}, {"id": "detail-2", "label": "Read the whole disk separately from volumes"}, {"id": "detail-3", "label": "A discrepancy is not a diagnosis"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Decimal versus binary reporting"}>
      <p>{"Manufacturers typically use decimal GB (1,000,000,000 bytes) or TB (1,000,000,000,000 bytes). A binary GiB equals 1,073,741,824 bytes. Thus a 1 TB drive is about 931.32 GiB before considering partition and formatting overhead. Some operating-system screens display binary quantities with GB labels."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Read the whole disk separately from volumes"}>
      <p>{"In Windows, Disk Management lists the physical disk, partitions and unallocated regions. The target volume’s capacity is not the same as whole-disk capacity, and free space is not the same as capacity. Enter the displayed sizes in GiB consistently and allow a small rounding discrepancy; on systems reporting decimal units convert first."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"A discrepancy is not a diagnosis"}>
      <p>{"Other partitions, unallocated space, filesystem overhead and manufacturer-reserved space can explain differences. The tool reconciles numbers you enter, not the actual device. It cannot verify flash media authenticity or physical health. Back up data and contact the seller or manufacturer if a material whole-disk discrepancy remains. Do not format, initialize, delete or resize partitions to perform this comparison."}</p><p><Link className="font-semibold text-[var(--accent)] underline" href="/guides/size-on-disk-larger-than-file-size">{"Size on disk vs file size"}</Link></p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm decimal vs binary units.", "Read whole-disk and all region capacities without making changes.", "Back up important files before any independent storage troubleshooting."]} />
    <KeyTakeaways id="takeaways" items={["Reconcile advertised decimal GB/TB with OS-reported binary capacity, partition sizes, unallocated space and free space without changing the disk.", "Read-only arithmetic; no disk access, counterfeit detection, recovery or partition modification."]} />
    <Sources id="sources" sources={[{"title": "Storage capacity measurement standards", "publisher": "Seagate", "href": "https://www.seagate.com/support/kb/storage-capacity-measurement-standards-002046en/"}, {"title": "Disk Management in Windows", "publisher": "Microsoft", "href": "https://support.microsoft.com/en-us/windows/experience/storage-filemanagement/disk-management-in-windows"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
