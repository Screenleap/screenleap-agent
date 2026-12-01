#!/usr/bin/env node
// Runs the screenleap program for this computer, which npm installed from the matching
// screenleap-<os>-<arch> package, and adds one command of its own: install-skill.
"use strict";

const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const PLATFORMS = {
  "darwin-arm64": "screenleap-darwin-arm64",
  "darwin-x64": "screenleap-darwin-x64",
  "linux-x64": "screenleap-linux-x64",
  "linux-arm64": "screenleap-linux-arm64",
};

function binaryPath() {
  const key = `${process.platform}-${process.arch}`;
  const pkg = PLATFORMS[key];
  if (!pkg) {
    console.error(`screenleap: no build for ${key} yet. Builds exist for: ${Object.keys(PLATFORMS).join(", ")}.`);
    process.exit(2);
  }
  try {
    return require.resolve(`${pkg}/bin/screenleap`);
  } catch (e) {
    console.error(
      `screenleap: the ${pkg} package is missing, so npm skipped this computer's build.\n` +
        `Install again without --no-optional or --omit=optional: npm install -g screenleap`
    );
    process.exit(2);
  }
}

// Agents that read skills from a folder in the home directory. A skill goes into each one that exists.
const SKILL_HOMES = [
  [".claude", "skills"],
  [".codex", "skills"],
  [".openclaw", "skills"],
];

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function installSkill(args) {
  if (args.includes("-h") || args.includes("--help") || args.includes("-help")) {
    console.log(
      "Usage: screenleap install-skill [folder]\n\n" +
        "Copies the screenleap skill, which tells an agent how to hand its browser to you, into\n" +
        "~/.claude/skills, ~/.codex/skills, and ~/.openclaw/skills, for each of those agents found\n" +
        "on this computer. Give a folder to copy it there instead."
    );
    return 0;
  }
  const src = path.join(__dirname, "..", "skills", "screenleap");
  let targets;
  if (args[0]) {
    targets = [path.resolve(args[0])];
  } else {
    targets = SKILL_HOMES.filter(([agent]) => fs.existsSync(path.join(os.homedir(), agent))).map((parts) =>
      path.join(os.homedir(), ...parts)
    );
    if (targets.length === 0) {
      console.error(
        "screenleap: found no ~/.claude, ~/.codex, or ~/.openclaw folder. Name the folder your agent reads skills from:\n" +
          "  screenleap install-skill <folder>"
      );
      return 2;
    }
  }
  for (const dir of targets) {
    const dst = path.join(dir, "screenleap");
    copyDir(src, dst);
    console.log(`Installed the screenleap skill in ${dst}`);
  }
  return 0;
}

function main() {
  const args = process.argv.slice(2);
  if (args[0] === "install-skill") {
    process.exit(installSkill(args.slice(1)));
  }
  const result = spawnSync(binaryPath(), args, { stdio: "inherit" });
  if (result.error) {
    console.error(`screenleap: ${result.error.message}`);
    process.exit(2);
  }
  if (result.signal) {
    process.kill(process.pid, result.signal);
  }
  process.exit(result.status === null ? 1 : result.status);
}

main();
