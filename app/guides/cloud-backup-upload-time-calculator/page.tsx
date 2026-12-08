import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="cloud-backup-upload-time-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-cloud-backup-upload-time-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Upload speed and bytes are different units"}, {"id": "detail-2", "label": "Plan the first backup around your actual schedule"}, {"id": "detail-3", "label": "Use the file picker without uploading anything"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Upload speed and bytes are different units"}>
      <p>{"Internet plans quote bits per second; file sizes are bytes. Multiply bytes by eight and divide by effective bits per second. A decimal terabyte is one trillion bytes, whereas a tebibyte is 2 to the 40th bytes. Check the exact file properties rather than relying on a rounded disk label."}</p>
      <p>{"Use a measured upload result, not download speed. Cloud clients may offer bandwidth controls; Wi-Fi, other network use and server throttling may reduce actual throughput. If your test already measures delivered payload, set protocol overhead to zero to avoid counting it twice."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Plan the first backup around your actual schedule"}>
      <p>{"For 720 GB, 50 Mbps and 20% extra transmitted bytes, continuous time is 38.4 hours. At eight hours per day this occupies 4.8 daily windows, so reserve five days of available windows. This is not a calendar-date promise."}</p>
      <p>{"Subsequent incremental backups usually involve fewer changed bytes, but scanning, deduplication, many small files, retries and provider processing add work. Test a representative batch and replace the estimates with observed results."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use the file picker without uploading anything"}>
      <p>{"The file picker sums the size metadata of selected files; it does not open file contents, upload them or recursively select a directory. Use manual bytes for an entire collection from a trusted local inventory. The estimate cannot inspect exclusions or verify backup completeness."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Measure upload speed.", "Choose a realistic daily window and cap.", "Check the completed backup separately."]} />
    <KeyTakeaways id="takeaways" items={["Convert bytes to bits, use measured upload speed and reserve only the bandwidth and hours actually available. First-backup verification and interruptions add time.", "Constant effective throughput, no interruptions beyond the daily window, no verification or provider processing. Sensitivity changes effective throughput, not your subscription."]} />
    <Sources id="sources" sources={[{"title": "Change OneDrive sync upload and download rates", "publisher": "Microsoft", "href": "https://support.microsoft.com/en-us/onedrive/change-the-onedrive-sync-app-upload-or-download-rate"}, {"title": "Maximize upload and download speed", "publisher": "Microsoft", "href": "https://support.microsoft.com/en-us/onedrive/maximize-upload-and-download-speed"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
