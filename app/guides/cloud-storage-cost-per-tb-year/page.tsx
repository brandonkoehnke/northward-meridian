import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="cloud-storage-cost-per-tb-year";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-cloud-storage-cost-per-tb-year","label":"Interactive tool"},{"id":"detail-1","label":"Match the billable units and quote horizon"},{"id":"detail-2","label":"Provisioned and occupied capacity answer different questions"},{"id":"detail-3","label":"Compare restore economics, not only subscription price"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Match the billable units and quote horizon"}>
      <p>{"Storage providers can charge for capacity, operations, retrieval and transfer separately. Copy values from the quote, use an appropriate average monthly cost and compare the same retention period."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Provisioned and occupied capacity answer different questions"}>
      <p>{"A fixed-size subscription may be underused. The provisioned metric describes the purchased allowance, while occupied cost describes the average stored data. A zero occupancy has no occupied-unit denominator."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare restore economics, not only subscription price"}>
      <p>{"Storage classes can have minimum durations or retrieval costs. Check the restore-time and fee terms, including request costs. Enter a realistic combined rate only when applied to the same traffic."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Total = setup + months × (base monthly cost + charged monthly GB × combined per-GB rate). Divide by provisioned TB × years or occupied TB × years."}</p>
      <p>{"Plan A at $10/month plus 50 GB/month at $0.09/GB costs $174 in a year. For 2 TB provisioned and 75% occupancy that is $87 per provisioned TB-year or $116 per occupied TB-year."}</p>
      <p>{"User-entered quotes, constant average occupancy and traffic. Combine only fees that apply to the same charged GB, otherwise include them in the base estimate. Excludes tiered/minimum-duration billing, operations, taxes, discounts and policy changes unless reflected in entered quote. No provider price database."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Match the billable units and quote horizon.","Provisioned and occupied capacity answer different questions.","Compare restore economics, not only subscription price."]} />
    <KeyTakeaways id="takeaways" items={["Plan A at $10/month plus 50 GB/month at $0.09/GB costs $174 in a year. For 2 TB provisioned and 75% occupancy that is $87 per provisioned TB-year or $116 per occupied TB-year.","User-entered quotes, constant average occupancy and traffic. Combine only fees that apply to the same charged GB, otherwise include them in the base estimate. Excludes tiered/minimum-duration billing, operations, taxes, discounts and policy changes unless reflected in entered quote. No provider price database."]} />
    <Sources id="sources" sources={[{"title":"S3 pricing: storage, requests, retrieval and transfer","publisher":"Amazon Web Services","href":"https://aws.amazon.com/s3/pricing/"},{"title":"Binary prefixes and bytes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
