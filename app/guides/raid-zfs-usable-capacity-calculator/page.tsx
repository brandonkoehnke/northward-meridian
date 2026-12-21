import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="raid-zfs-usable-capacity-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-raid-zfs-usable-capacity-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Read the drive labels, not a filesystem report"},{"id":"detail-2","label":"Compare complete failure domains"},{"id":"detail-3","label":"Reserve space before choosing a layout"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Read the drive labels, not a filesystem report"}>
      <p>{"Enter the decimal manufacturer capacity of each identical disk. A 4 TB label means 4 trillion bytes; an operating system may report around 3.64 TiB. Mixed drive sizes, dRAID and special vdevs are outside this model."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare complete failure domains"}>
      <p>{"Two-way mirrors spend one of every two disks on the second copy. RAIDZ spends one, two or three disks worth of parity per group; this is a nominal arithmetic approximation. Four-wide RAIDZ3 has only one data disk per group. Leftover disks stay out of the layout rather than being silently counted."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Reserve space before choosing a layout"}>
      <p>{"Use your own capacity margin. ZFS usable space varies with record layout and implementation. Compare the result with an implementation-specific estimator and keep independent backups; RAID is not a backup."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Nominal data TB = floor(active disks / group width) × (group width − redundancy disks) × disk TB. TiB = TB × 10^12 / 2^40."}</p>
      <p>{"Eight 4 TB disks form two four-wide RAIDZ2 groups: 16 TB nominal data. Two-way mirrors also provide 16 TB. A 10% reserve leaves 14.4 TB in either layout."}</p>
      <p>{"Equal-size disks, complete groups only. Spares and leftovers do not contribute capacity. Reserve is a planning allowance, not a ZFS overhead model; metadata, allocation, padding, fragmentation, compression and filesystem overhead are excluded. No guarantee of survival, reliability or rebuild time."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the drive labels, not a filesystem report.","Compare complete failure domains.","Reserve space before choosing a layout."]} />
    <KeyTakeaways id="takeaways" items={["Eight 4 TB disks form two four-wide RAIDZ2 groups: 16 TB nominal data. Two-way mirrors also provide 16 TB. A 10% reserve leaves 14.4 TB in either layout.","Equal-size disks, complete groups only. Spares and leftovers do not contribute capacity. Reserve is a planning allowance, not a ZFS overhead model; metadata, allocation, padding, fragmentation, compression and filesystem overhead are excluded. No guarantee of survival, reliability or rebuild time."]} />
    <Sources id="sources" sources={[{"title":"ZFS capacity calculator and layout guidance","publisher":"TrueNAS","href":"https://www.truenas.com/docs/references/zfs-capacity-calculator/"},{"title":"ZFS pool property definitions and usable capacity","publisher":"OpenZFS","href":"https://openzfs.github.io/openzfs-docs/man/7/zpoolprops.7.html"},{"title":"Binary prefixes and bytes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
