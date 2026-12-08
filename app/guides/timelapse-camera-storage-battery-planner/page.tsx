import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="timelapse-camera-storage-battery-planner";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-timelapse-camera-storage-battery-planner", "label": "Interactive tool"}, {"id": "detail-1", "label": "Count shots, not just finished video seconds"}, {"id": "detail-2", "label": "Use representative card and power measurements"}, {"id": "detail-3", "label": "Check the capture interval"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Count shots, not just finished video seconds"}>
      <p>{"Interval timer photography captures still images at a regular interval for later assembly; cameras may also provide a separate in-camera time-lapse movie mode. This calculator models one still-image capture beginning at time zero and subsequent starts strictly before the end of the chosen window. Divide the frame count by playback fps to get the approximate finished clip duration."}</p>
      <p>{"A two-hour window at a ten-second start-to-start interval gives 720 captures. At 24 frames per second, the finished clip is 30 seconds. Verify how your particular camera counts intervals, delays and maximum shots."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use representative card and power measurements"}>
      <p>{"Multiply the number of captures by the measured total file size per shot, including RAW+JPEG if applicable. Decimal GB equals 1,000 MB. At 25 MB per capture, 720 captures require about 18 GB. Leave actual free space for file-system overhead and any final movie/export."}</p>
      <p>{"For battery planning, multiply a measured average power over a similar shooting sequence by hours. At 5 W for two hours the modeled need is 10 Wh. Battery capacity under actual temperature, standby, display and camera settings can differ from nominal; reserve energy and test the interval in advance."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check the capture interval"}>
      <p>{"Exposure and file write time must fit between shot starts, with room for focus, processing and camera-specific delays. A nonpositive modeled timing margin signals a problem, not a prediction of how many frames will be skipped. Camera shot limits, weather, power interruptions and long-exposure noise reduction can change the result."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Capture a representative sample and measure its size.", "Measure power during the same recording mode.", "Check write time, camera limits and available card space."]} />
    <KeyTakeaways id="takeaways" items={["Count planned still captures, estimate their card space from representative files, and compare measured average camera power with usable energy and exposure/write timing.", "Fixed start-to-start interval, one modeled capture per interval, constant average power/file size; not a camera limit or battery guarantee."]} />
    <Sources id="sources" sources={[{"title": "Time-lapse tips and interval timer shooting", "publisher": "Nikon", "href": "https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/time-lapse-tips-and-tricks-using-nikon-mirrorless-cameras"}, {"title": "Capturing time-lapse video with a DSLR", "publisher": "Nikon", "href": "https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/top-tips-for-capturing-time-lapse-video-with-a-dslr"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
