import { spawnSync } from "node:child_process";

const mode = process.argv[2] ?? "full";
const validModes = ["full", "quick", "screenshots"];

if (!validModes.includes(mode)) {
    console.error(`Invalid QA mode: ${mode}`);
    process.exit(1);
}

const npmCli = process.env.npm_execpath;

if (!npmCli) {
    console.error("Run this script through npm run qa.");
    process.exit(1);
}

const startTime = Date.now();

const env = {
    ...process.env,
    NEXT_PUBLIC_GA_MEASUREMENT_ID: "",
    NM_SCREENSHOTS: mode === "screenshots" ? "1" : "0",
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

run("validate-guides");
run("validate-tools");
run("test-guides");
run("lint");
run("build");

if (mode !== "quick") {
    run(
        "qa:browser",
        mode === "screenshots"
            ? ["--", "screenshots.spec.mjs"]
            : [],
    );
}

const totalElapsed = ((Date.now() - startTime) / 1000).toFixed(1);

console.log(`\n${"=".repeat(60)}`);
console.log("AUTOMATED QA PASSED");
console.log(`Total execution time: ${totalElapsed}s`);
console.log("Review test coverage and visual/editorial quality.");
console.log("=".repeat(60));