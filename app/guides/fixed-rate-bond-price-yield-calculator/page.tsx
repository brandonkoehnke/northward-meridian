import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="fixed-rate-bond-price-yield-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-fixed-rate-bond-price-yield-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Specify the remaining cash flows"}, {"id": "detail-2", "label": "Distinguish coupon rate and yield"}, {"id": "detail-3", "label": "Understand the price-yield relationship"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Specify the remaining cash flows"}>
      <p className="[overflow-wrap:anywhere]">{"Enter face value, annual coupon rate, payment frequency and number of remaining coupon payments. The final scheduled payment includes face value. Assume the valuation date is immediately after a coupon payment, so no partial-period or accrued-interest adjustment is needed."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Distinguish coupon rate and yield"}>
      <p className="[overflow-wrap:anywhere]">{"Coupon rate determines the stated payments; yield is the discount rate consistent with a specified price. Nominal annual yield divides by payment frequency; effective annual yield compounds that periodic rate. Current yield is annual coupon dollars divided by price and excludes principal gain or loss."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Understand the price-yield relationship"}>
      <p className="[overflow-wrap:anywhere]">{"For positive scheduled cash flows, increasing the discount rate lowers price, giving a unique inverse within the supported interval. The result is a contractual cash-flow yield, not a guarantee of actual returns. Credit, call, market, reinvestment and transaction risks are not modeled."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Coupon = face * annual coupon rate / frequency. Price = sum((coupon + principal_if_final)/(1+y/f)^period). Inverse yield solves monotonic price with bisection over nominal -50% to 1000%."}</p>
      <p className="[overflow-wrap:anywhere]">{"A $1,000 face-value bond with a 5% annual coupon, three remaining annual payments and a 5% nominal annual yield has a price of $1,000."}</p>
      <p className="[overflow-wrap:anywhere]">{"Plain fixed-rate noncallable bond, coupon date immediately after prior payment, integer remaining periods, no accrual, default, fees, tax, call provisions or reinvestment guarantee. Nominal yield bounded -50% to 1000%."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Specify the remaining cash flows.", "Distinguish coupon rate and yield.", "Understand the price-yield relationship."]} />
    <KeyTakeaways id="takeaways" items={["A $1,000 face-value bond with a 5% annual coupon, three remaining annual payments and a 5% nominal annual yield has a price of $1,000.", "Plain fixed-rate noncallable bond, coupon date immediately after prior payment, integer remaining periods, no accrual, default, fees, tax, call provisions or reinvestment guarantee. Nominal yield bounded -50% to 1000%."]} />
    <Sources id="sources" sources={[{"title": "Bond valuation and yield to maturity", "publisher": "OpenStax", "href": "https://openstax.org/books/principles-finance/pages/10-2-bond-valuation"}, {"title": "Time value of money basics", "publisher": "OpenStax", "href": "https://openstax.org/books/principles-finance/pages/7-2-time-value-of-money-tvm-basics"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
