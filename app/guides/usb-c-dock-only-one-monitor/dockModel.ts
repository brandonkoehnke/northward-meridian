export type DockInputs = {
  os: "windows" | "mac" | "other";
  architecture: "unknown" | "mst" | "thunderbolt" | "displaylink" | "splitter" | "other";
  symptom: "missing" | "mirrored" | "neither";
  individual: "unknown" | "yes" | "no";
  hostLimit: "unknown" | "one" | "two";
  dockPair: "unknown" | "yes" | "no";
  software: "unknown" | "yes" | "no";
  lowerResolution: "unknown" | "yes" | "no";
};

export const dockDefaults: DockInputs = {
  os: "windows", architecture: "unknown", symptom: "missing", individual: "unknown",
  hostLimit: "unknown", dockPair: "unknown", software: "unknown", lowerResolution: "unknown",
};

type Plan = { headline: string; steps: string[] };

export function getDockPlan(i: DockInputs): Plan {
  const common = "Use the manufacturer-approved power supply and host cable. Record the laptop model, dock model, operating system, output ports and both displays' resolutions and refresh rates.";
  const plan = (headline: string, ...steps: string[]): Plan => ({ headline, steps: [...steps, common] });
  if (i.symptom === "neither") return plan("Resolve the first display connection first", "This checker assumes at least one working external display. Try the existing single-monitor USB-C connection checker before diagnosing two-display capability.");
  if (i.individual !== "yes") return plan("Test each monitor alone first", "Disconnect the other display. Test each monitor and cable on a known working output, then swap outputs with the same monitor and cable.", i.individual === "no" ? "A failure that follows a cable or display is an isolation clue, not proof that the dock lacks dual-display support. Resolve it first." : "Record whether both displays work individually. A working first screen does not establish the capability of the second output.");
  if (i.architecture === "splitter") return plan("A simple splitter cannot create two independent desktops", "A splitter repeats an existing signal. For separate desktops, verify two independently driven video paths or a supported USB graphics solution.");
  if (i.architecture === "unknown" || i.architecture === "other") return plan("Identify the dock's actual display architecture", "Find the exact dock model and its display configuration table. USB-C connector shape and the number of HDMI sockets do not establish independent video streams.", "Look for DisplayPort MST, Thunderbolt native displays, USB graphics such as DisplayLink, or a hybrid arrangement. For hybrid docks, identify the technology used by the specific output pair.");
  if (i.os === "mac" && i.architecture === "mst") return plan("Check the macOS MST limitation", "A typical DisplayPort MST hub does not provide two independent extended desktops on macOS. Mirroring or a single screen can be expected even when both monitors work individually.", "Check the Mac's exact native external-display support. Use a manufacturer-supported independent native path, Thunderbolt configuration or compatible USB graphics solution only if supported by the devices and your organization.");
  if (i.architecture !== "displaylink" && i.hostLimit !== "two") return plan(i.hostLimit === "one" ? "The confirmed native display limit is one" : "Verify the computer's native display limit", "Consult specifications for the exact computer, chip/GPU, active built-in display or lid state, and requested resolutions. A native dock cannot increase the host's native display limit.", "If a vendor documents a different supported topology or USB graphics solution, verify that separately before buying equipment.");
  if (i.dockPair !== "yes") return plan(i.dockPair === "no" ? "Use a supported pair of dock outputs" : "Verify the dock's dual-display output combination", "Read the model-specific display table for your host, operating system, cable and requested resolutions. Two sockets may share a video path or be mutually exclusive.", "Use only combinations explicitly supported for two independent displays. Thunderbolt support alone is not a guarantee.");
  if (i.architecture === "displaylink" && i.software !== "yes") return plan("Verify the required USB graphics software", "Check the dock's documentation for the supported operating system, correct DisplayLink software and required permissions. Use the official driver or your IT-approved package.", "Do not install DisplayLink software for a dock that does not use DisplayLink. On a managed computer, request approval for installation and screen-capture permissions.");
  if (i.symptom === "mirrored") return plan("Check the operating system's extend setting", i.os === "windows" ? "Press Windows + P and select Extend. In Display settings, confirm both external screens are detected separately." : i.os === "mac" ? "In Displays settings, check whether both external displays appear individually and whether mirroring is enabled." : "Use the operating system's display settings to select independent extended displays if supported.", "If the OS only sees one external display, recheck the dock topology and output pairing rather than treating it as a display arrangement setting.");
  if (i.lowerResolution === "yes") return plan("Bandwidth or display-mode limits are plausible", "Both displays working at a lower supported resolution or refresh rate is a clue. Compare the exact dock display table, host capability, cable and display modes before raising resolution again.", "This result does not measure link bandwidth or prove that a particular cable is defective.");
  if (i.lowerResolution === "unknown") return plan("Test a lower supported display mode", "If available, lower the resolution and refresh rate of the working display (for example, 1080p at 60 Hz), then reconnect the other display. Confirm the new settings are supported by both displays.", "If both work at reduced settings, compare the actual supported dual-display configuration. If not, investigate the port pairing, firmware and drivers.");
  return plan("Escalate with the isolated test results", "Both displays work alone and the selected configuration is reported as supported, but the second display remains unavailable. Check manufacturer-approved firmware and graphics drivers and try a direct display connection.", "Contact the dock or computer vendor with the exact model numbers, port pairing and results rather than replacing hardware based on the connector alone.");
}
