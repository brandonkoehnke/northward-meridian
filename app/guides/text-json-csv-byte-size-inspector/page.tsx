import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="text-json-csv-byte-size-inspector";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-text-json-csv-byte-size-inspector","label":"Interactive tool"},{"id":"detail-1","label":"Count bytes, not characters"},{"id":"detail-2","label":"Newlines and quoting change the result"},{"id":"detail-3","label":"Use representative samples for projections"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Count bytes, not characters"}>
      <p>{"A text editor character count does not necessarily describe storage. UTF-8 encodes many non-ASCII code points with multiple bytes. The inspector also reports code points, not grapheme clusters or JavaScript string code units."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Newlines and quoting change the result"}>
      <p>{"LF occupies one byte and CRLF two in UTF-8. Normalizing line endings can also alter content inside a quoted field or JSON string; the sizes are estimates, not a file conversion recommendation. The CSV record counter respects quoted embedded line breaks and escaped quotes."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use representative samples for projections"}>
      <p>{"Sample short and long records, include header only once, and use a separate preflight check for delimiter and column problems. A projection cannot determine compression ratios, database overhead or the original file encoding."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"UTF-8 bytes = TextEncoder byte length; LF/CRLF sizes use explicit newline conversion. CSV projection = one header + average LF-terminated sample data record bytes × target records."}</p>
      <p>{"The example contains 21 UTF-8 bytes: header 9 bytes plus two 6-byte records, each including LF. A 1,000-record projection is 6,009 bytes with the header once."}</p>
      <p>{"Maximum 100,000 UTF-16 code units; no binary file decoding or encoding detection. Unpaired surrogates encode as replacement characters. CSV accepts comma separators and doubled quote escapes, counts logical records but does not validate column consistency. JSON minification removes syntax whitespace only. Clipboard summary excludes raw sample text."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Count bytes, not characters.","Newlines and quoting change the result.","Use representative samples for projections."]} />
    <KeyTakeaways id="takeaways" items={["The example contains 21 UTF-8 bytes: header 9 bytes plus two 6-byte records, each including LF. A 1,000-record projection is 6,009 bytes with the header once.","Maximum 100,000 UTF-16 code units; no binary file decoding or encoding detection. Unpaired surrogates encode as replacement characters. CSV accepts comma separators and doubled quote escapes, counts logical records but does not validate column consistency. JSON minification removes syntax whitespace only. Clipboard summary excludes raw sample text."]} />
    <Sources id="sources" sources={[{"title":"UTF-8 TextEncoder behavior","publisher":"MDN","href":"https://developer.mozilla.org/en-US/docs/Web/API/TextEncoder/encode"},{"title":"JSON syntax and whitespace","publisher":"RFC Editor","href":"https://www.rfc-editor.org/rfc/rfc8259"},{"title":"Common CSV format","publisher":"RFC Editor","href":"https://www.rfc-editor.org/rfc/rfc4180"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
