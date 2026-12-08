import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import { InformationCard } from "@/app/components/article/GuidePrimitives";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import DualMonitorChecker from "./DualMonitorChecker";

const slug = "usb-c-dock-only-one-monitor";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "USB-C Dock Only Detects One Monitor? Dual Display Checker";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [
  { id: "dual-monitor-checker", label: "Interactive checker" },
  { id: "isolate", label: "Test monitors individually" },
  { id: "architectures", label: "MST, Thunderbolt and DisplayLink" },
  { id: "host", label: "Check exact host and output pairing" },
  { id: "settings", label: "Settings and bandwidth clues" },
  { id: "escalation", label: "When to contact the vendor" },
  { id: "checklist", label: "Decision checklist" },
  { id: "takeaways", label: "Key takeaways" },
  { id: "sources", label: "Sources" },
 ] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <DualMonitorChecker />
    <GuideSection id="isolate" eyebrow="Start here" title="First establish whether both displays work alone.">
      <p>If one display works but the other is blank, disconnect the first and test the second with a known working cable and output. Then swap the dock outputs using the same monitor and cable. Check the display power, selected input and connection at both ends. A fault that follows a cable is different from a fault that occurs only when both monitors are connected.</p>
      <p>If neither works, start with our <a className="font-semibold text-[var(--accent)] underline" href="/guides/usb-c-monitor-not-working">single-monitor USB-C video checker</a>. That guide addresses basic video capability, cable and input issues. This guide assumes that one independent display path is already working.</p>
      <p>For Windows, Microsoft recommends testing cables, displays and other video outputs, and checking whether the system supports another monitor. For Mac, Apple recommends checking exact display limits, cable capability and direct connections. Use these steps before purchasing another dock.</p>
    </GuideSection>
    <GuideSection id="architectures" eyebrow="The technology matters" title="Two video ports can represent very different display paths.">
      <div className="space-y-4"><InformationCard title="Native DisplayPort MST"><p>Multi-Stream Transport carries multiple display streams over a compatible DisplayPort connection. Windows systems with the required host, graphics and dock support can use independent displays. Typical macOS MST hubs cannot extend two independent desktops through that MST branch, even when both physical connectors work.</p></InformationCard><InformationCard title="Native Thunderbolt or USB4 paths"><p>A supported dock can expose independent native display paths. The exact computer and dock combination, upstream port, output combination, resolution and refresh rate all matter. A Thunderbolt connector alone does not establish the number of native streams.</p></InformationCard><InformationCard title="DisplayLink USB graphics"><p>Some docks use USB graphics software and dedicated hardware to drive additional displays. Only a supported DisplayLink output benefits from that software. Check the official compatibility and permissions requirements; a hybrid dock may use different technology for different ports.</p></InformationCard><InformationCard title="Simple HDMI splitter"><p>A typical splitter duplicates one signal. It does not give the operating system two independently addressable external desktops. An adapter that supports multiple independent outputs is a different product.</p></InformationCard></div>
    </GuideSection>
    <GuideSection id="host" eyebrow="Compatibility" title="Find the configuration table, not just the advertised port count.">
      <p>Open the manufacturer specification for your exact laptop model and chip or GPU. Check the maximum external display count with the built-in screen active, any lid-state conditions, and supported resolutions and refresh rates. Apple documents limits per Mac model; do not generalize all M-series devices as having the same limit.</p>
      <p>Read the dock manual for the exact pair of HDMI, DisplayPort or downstream Thunderbolt ports you are using. Two ports may share a path, and different combinations may be supported at different display modes. Dell&apos;s dock guide illustrates why host technology, operating system and model-specific display tables matter. Confirm the manufacturer&apos;s supported cable and power supply too.</p>
      <p>If a Mac shows two mirrored monitors through a typical MST adapter, installing a DisplayLink driver will not change that adapter into DisplayLink hardware. A compatible native path or a supported USB graphics device is a different solution. Check workplace restrictions before adding drivers or granting permissions.</p>
    </GuideSection>
    <GuideSection id="settings" eyebrow="Troubleshooting" title="Distinguish a missing monitor from a mirrored desktop.">
      <p>In Windows, press Windows + P and choose Extend, then inspect Display settings. If two external displays are detected independently, arrange them there. On Mac, use Displays settings and check whether both monitors appear separately, rather than assuming two physical screens mean two independent display devices.</p>
      <p>If both screens work at lower supported resolutions or refresh rates but fail at higher ones, the supported display-mode combination or link bandwidth may be the constraint. A useful isolation test is to temporarily try a supported 1080p/60 Hz mode where available, then reconnect the other monitor. Restore your desired settings only if the exact configuration supports them.</p>
      <p>This is not a bandwidth measurement. Cable rating, host lane allocation, display compression support and firmware can all affect supported configurations. Use the actual model documentation instead of assuming a universal dual-4K capability.</p>
    </GuideSection>
    <GuideSection id="escalation" eyebrow="Next steps" title="Bring evidence rather than a guess about the dock.">
      <p>If both monitors work alone, the native or USB graphics requirements are confirmed, and the exact output pairing is supported but only one still works, check manufacturer-approved graphics drivers and firmware. Try a direct video connection where supported. Do not disable security controls or install unapproved software on a managed computer.</p>
      <p>Provide the computer model, dock model, operating system version, exact output pair, cable types, both display modes, and the results of the individual and lower-resolution tests. The copyable checker summary can organize these observations without requesting serial numbers or account information.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Test each monitor and cable alone on a known working output.", "Verify the dock technology and whether both chosen outputs are independently driven.", "Check the exact computer display limit and the vendor display table.", "Check extend versus mirror settings and required approved USB graphics software.", "Try a lower supported display mode if appropriate, then contact the vendor with the isolated results."]} />
    <KeyTakeaways id="takeaways" items={["The USB-C connector does not establish independent display count.", "Native MST, native Thunderbolt/USB4 paths and DisplayLink USB graphics have different requirements.", "Typical macOS MST hubs cannot provide two independent extended desktops through one MST branch.", "Lower-mode success is a useful clue, not proof of a cable or bandwidth fault."]} />
    <Sources id="sources" sources={[
      { title: "Troubleshoot external monitor connections in Windows", publisher: "Microsoft Support", href: "https://support.microsoft.com/en-us/windows/hardware/display-graphics/troubleshoot-external-monitor-connections-in-windows" },
      { title: "If your external display is dark or low resolution", publisher: "Apple Support", href: "https://support.apple.com/en-us/102501" },
      { title: "Guide to Dell docking stations", publisher: "Dell Support", href: "https://www.dell.com/support/kbdoc/en-cs/000124295/guide-to-dell-docking-stations" },
      { title: "Multi-display MST adapter checks and macOS limitations", publisher: "Plugable Knowledge Base", href: "https://kb.plugable.com/en_US/what-should-i-check-if-my-usbc-msth3-displays-are-not-working-correctly" },
      { title: "DisplayLink macOS software and supported releases", publisher: "Synaptics", href: "https://www.synaptics.com/products/displaylink-graphics/downloads/macos" },
    ]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
