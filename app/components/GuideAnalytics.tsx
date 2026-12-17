"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { sendGuideAction, TOOL_ACTION_CHANNEL, type GuideAnalyticsContext } from "@/lib/analytics";

/** One listener per current guide, not per field/tool. Never inspect field values,
 * filenames, result text, selected options, clipboard contents, or URL query strings.
 * Result counts are explicitly opt-in through a ready marker on rendered results.
 */
export default function GuideAnalytics({ inventory }: { inventory: readonly GuideAnalyticsContext[] }) {
  const pathname = usePathname();

  useEffect(() => {
    const guide = inventory.find((item) => item.href === pathname);
    if (!guide) return;
    document.documentElement.dataset.nmAnalyticsGuide = guide.slug;
    let started = false;
    let resultCounted = false;
    let observer: MutationObserver | undefined;
    let frame = 0;
    const toolRoot = () => guide.tool ? document.getElementById(guide.tool.anchor) : null;
    const checkResult = () => {
      frame = 0;
      if (!started || resultCounted) return;
      const root = toolRoot();
      if ((root?.matches('[data-nm-result="ready"]') || root?.querySelector('[data-nm-result="ready"]')) && sendGuideAction("tool_result", guide)) {
        resultCounted = true;
        observer?.disconnect();
      }
    };
    const scheduleResultCheck = () => {
      if (!frame && !resultCounted) frame = window.requestAnimationFrame(checkResult);
    };
    const start = (root: HTMLElement) => {
      if (!started) started = sendGuideAction("tool_start", guide);
      if (!started || resultCounted || !(root.matches("[data-nm-result-scope]") || root.querySelector("[data-nm-result-scope]"))) return;
      if (!observer) {
        observer = new MutationObserver(scheduleResultCheck);
        observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-nm-result"] });
      }
      scheduleResultCheck();
    };
    const onInteraction = (event: Event) => {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const target = event.target;
      if (event.type === "click") {
        const link = target.closest<HTMLAnchorElement>("a[href]");
        if (link) {
          const url = new URL(link.href, window.location.origin);
          if (url.origin === window.location.origin) {
            const destination = inventory.find((item) => item.href === url.pathname);
            if (destination) sendGuideAction("related_tool_click", guide, destination);
          }
          return;
        }
      }
      const root = toolRoot();
      if (!root?.contains(target)) return;
      if (event.type === "click") {
        const button = target.closest<HTMLButtonElement>("button");
        // Reset is not a new start, and file inputs count when a selection changes.
        if (!button || button.disabled || ["reset", "cancel", "share"].includes(button.dataset.nmAction ?? "")) return;
      } else {
        if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement) || target.disabled) return;
        if ((target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) && target.readOnly) return;
        if (target instanceof HTMLInputElement && ["hidden", "button", "submit", "reset"].includes(target.type)) return;
      }
      start(root);
    };
    const onAction = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      if (detail === "guided_entry_selected" || detail === "guided_entry_destination_clicked") {
        sendGuideAction(detail, guide);
      } else if (typeof detail === "object" && detail !== null && "action" in detail && "anchor" in detail && detail.anchor === guide.tool?.anchor) {
        const action = detail.action;
        if (action !== "tool_reset" && action !== "tool_export") return;
        const root = toolRoot();
        if (!root) return;
        if (action === "tool_export" && !started) start(root);
        if (started) sendGuideAction(action, guide);
      }
    };
    document.addEventListener("click", onInteraction, true);
    document.addEventListener("input", onInteraction, true);
    document.addEventListener("change", onInteraction, true);
    window.addEventListener(TOOL_ACTION_CHANNEL, onAction);
    return () => {
      document.removeEventListener("click", onInteraction, true);
      document.removeEventListener("input", onInteraction, true);
      document.removeEventListener("change", onInteraction, true);
      window.removeEventListener(TOOL_ACTION_CHANNEL, onAction);
      observer?.disconnect();
      if (document.documentElement.dataset.nmAnalyticsGuide === guide.slug) delete document.documentElement.dataset.nmAnalyticsGuide;
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname, inventory]);

  return null;
}
