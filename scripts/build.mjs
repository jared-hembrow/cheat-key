#!/usr/bin/env node

import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { platform } from "node:os";
import { parseArgs } from "node:util";

const APP_NAME = "cheat-key";

const { values } = parseArgs({
  options: {
    dest: { type: "string", short: "d" },
    help: { type: "boolean", short: "h" },
  },
  strict: true,
});

if (values.help) {
  console.log(`Usage: node scripts/build.mjs [--dest|-d <path>]

Build the ${APP_NAME} Tauri app and optionally copy the result to a destination.

Options:
  -d, --dest <path>   Directory to copy the built app into (e.g. /Applications)
  -h, --help          Show this help message`);
  process.exit(0);
}

const projectRoot = resolve(import.meta.dirname, "..");
const targetDir = join(projectRoot, "src-tauri", "target", "release");

// -- Build --
console.log("Building cheat-key...\n");
execSync("pnpm tauri build", { cwd: projectRoot, stdio: "inherit" });
console.log("\nBuild complete.");

// -- Locate artifact --
const os = platform();
let artifact;

if (os === "darwin") {
  const bundleDir = join(targetDir, "bundle", "macos");
  artifact = join(bundleDir, `${APP_NAME}.app`);
} else if (os === "win32") {
  const bundleDir = join(targetDir, "bundle", "nsis");
  artifact = join(bundleDir, `${APP_NAME}_0.1.0_x64-setup.exe`);
} else {
  const bundleDir = join(targetDir, "bundle", "deb");
  artifact = join(bundleDir, `${APP_NAME}_0.1.0_amd64.deb`);
}

if (!existsSync(artifact)) {
  console.error(`Could not find built artifact at: ${artifact}`);
  console.error("Check src-tauri/target/release/bundle/ for the output.");
  process.exit(1);
}

console.log(`Artifact: ${artifact}`);

// -- Copy to destination --
if (values.dest) {
  const dest = resolve(values.dest);

  if (!existsSync(dest)) {
    mkdirSync(dest, { recursive: true });
  }

  const target = join(dest, basename(artifact));
  console.log(`Copying to ${target}...`);
  cpSync(artifact, target, { recursive: true });
  console.log("Done.");
} else {
  console.log("\nTip: pass --dest <path> to copy the app somewhere (e.g. --dest /Applications)");
}
