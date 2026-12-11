import { spawnSync } from "node:child_process";
import { rmSync, readFileSync, statSync } from "node:fs";
import { guides } from "../lib/guides.ts";

const mode = process.argv[2] ?? "full";
const validModes = ["full", "quick", "screenshots", "populated"];

if (!validModes.includes(mode)) {
    console.error(`Invalid QA mode: ${mode}`);
    process.exit(1);
}

const npmCli = process.env.npm_execpath;

if (!npmCli) {
    console.error("Run this script through npm run qa.");
    process.exit(1);
}

const requestedSlugs = [...new Set(process.argv.slice(3))];
if (requestedSlugs.length && !["screenshots", "populated"].includes(mode)) {
    console.error("Guide slugs are only supported in screenshot modes.");
    process.exit(1);
}
const eligible = guides.filter(g => g.published && (mode !== "populated" || g.tool));
for (const slug of requestedSlugs) {
    if (!eligible.some(g => g.slug === slug)) {
        console.error(`Unknown or ineligible guide slug: ${slug}`);
        process.exit(1);
    }
}
const screenshotTargets = eligible.filter(g => !requestedSlugs.length || requestedSlugs.includes(g.slug));
const screenshotMode = mode === "screenshots" || mode === "populated";
const screenshotPaths = screenshotMode ? screenshotTargets.flatMap(g => ["desktop", "mobile"].map(size => `qa-reports/${mode}/${size}/${g.slug}.png`)) : [];
const startTime = Date.now();

const env = {
    ...process.env,
    NEXT_PUBLIC_GA_MEASUREMENT_ID: "",
    NEXT_PUBLIC_NM_ANALYTICS_READY: "0",
    NM_SCREENSHOTS: mode === "screenshots" ? "1" : "0",
    NM_POPULATED_SCREENSHOTS: mode === "populated" || (mode === "full" && process.env.NM_POPULATED_SCREENSHOTS === "1") ? "1" : "0",
    NM_SCREENSHOT_SLUGS: requestedSlugs.join(","),
    NM_REQUIRE_FULL_COVERAGE: mode === "full" ? "1" : "0",
};

function run(script, args = []) {
    const stepStart = Date.now();

    console.log(`\n${"=".repeat(60)}`);
    console.log(`RUNNING: ${script}`);
    console.log("=".repeat(60));

    const result = spawnSync(
        process.execPath,
        [npmCli, "run", script, ...args],
        {
            stdio: "inherit",
            shell: false,
            env,
        },
    );

    const elapsed = ((Date.now() - stepStart) / 1000).toFixed(1);

    if (result.error) {
        console.error(`ERROR: ${script}`);
        console.error(result.error.message);
        process.exit(1);
    }

    if (result.status !== 0) {
        console.error(`\nFAIL: ${script} (${elapsed}s)`);
        process.exit(result.status ?? 1);
    }

    console.log(`\nPASS: ${script} (${elapsed}s)`);
}

console.log("\nNORTHWARD MERIDIAN - AUTOMATED QA");
console.log(`Mode: ${mode.toUpperCase()}`);

// Never let a stale coverage report satisfy the release gate.
if (mode !== "quick") rmSync("qa-reports/coverage.json", { force: true });
for (const path of screenshotPaths) rmSync(path, { force: true });
run("validate-guides");
run("validate-tools");
run("test-guides");
run("lint");
run("build");

if (mode !== "quick") {
    const targets = mode === "screenshots" ? ["screenshots.spec.mjs"] : mode === "populated" ? ["--grep", requestedSlugs.length ? `functional (?:${requestedSlugs.join("|")})$` : "functional "] : [];
    run("qa:browser", ["--", "--forbid-only", ...targets]);
    if (screenshotMode) {
        for (const path of screenshotPaths) {
            try {
                if (!statSync(path).isFile() || statSync(path).size === 0) throw new Error("Empty or non-file screenshot");
            } catch (error) {
                console.error(`Missing or invalid screenshot: ${path}`, error.message);
                process.exit(1);
            }
        }
        console.log(`SCREENSHOTS VERIFIED: ${screenshotPaths.length} nonempty files`);
    }
    if (mode === "full") {
        try {
            const report = JSON.parse(readFileSync("qa-reports/coverage.json", "utf8"));
            const published = guides.filter(g => g.published);
            if (report.releaseGate?.passed !== true || report.releaseGate?.required !== true || report.guides !== published.length || report.tools !== published.filter(g=>g.tool).length || report.structuralPassed !== report.guides || report.functionalPassed !== report.tools) throw new Error("Incomplete or invalid full-run coverage report");
        } catch (error) {
            console.error("RELEASE COVERAGE GATE FAILED:", error.message);
            process.exit(1);
        }
    }
}

const totalElapsed = ((Date.now() - startTime) / 1000).toFixed(1);

console.log(`\n${"=".repeat(60)}`);
console.log(mode === "full" ? "AUTOMATED QA PASSED" : `${mode.toUpperCase()} CHECKS PASSED (not a full release gate)`);
console.log(`Total execution time: ${totalElapsed}s`);
console.log("Review test coverage and visual/editorial quality.");
console.log("=".repeat(60));