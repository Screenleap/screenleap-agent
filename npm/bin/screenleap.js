#!/usr/bin/env node
// The screenleap launcher. `npx screenleap@latest setup` installs the screenleap program for this computer and the
// agent skill in one step; every other command runs the program, which npm installed from the matching
// screenleap-<os>-<arch> package.
//
//   setup [--skill-dir <folder>] [--no-skill]   install the program and the skill (run again to update)
//   uninstall                                   remove what setup installed
//   install-skill [folder]                      install only the skill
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

// Agents that read skills from a folder in the home directory. A skill goes into each one that exists.
const SKILL_HOMES = [
  [".claude", "skills"],
  [".codex", "skills"],
  [".openclaw", "skills"],
];

// Where setup keeps the program, outside npx's cache, which npm may clear. Not ~/.screenleap: that is the Mac app's
// settings file.
function dataDir() {
  const base = process.env.XDG_DATA_HOME || path.join(os.homedir(), ".local", "share");
  return path.join(base, "screenleap");
}
const programPath = () => path.join(dataDir(), "bin", "screenleap");
// The copy `screenleap service install` runs the service from, as service.go's serviceProgramPath names it.
const serviceProgramPath = () =>
  path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"), "screenleap", "service", "screenleap-service");
const linkDir = () => path.join(os.homedir(), ".local", "bin");

function packagedBinary() {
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
        `Run it again without --no-optional or --omit=optional: npx screenleap@latest setup`
    );
    process.exit(2);
  }
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

// Replaces a file by renaming a full copy over it, so a screenleap program already running keeps its old file.
function replaceFile(src, dst, mode) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  const tmp = `${dst}.new-${process.pid}`;
  fs.copyFileSync(src, tmp);
  fs.chmodSync(tmp, mode);
  fs.renameSync(tmp, dst);
}

function onPath(dir) {
  return (process.env.PATH || "").split(path.delimiter).some((p) => p && path.resolve(p) === path.resolve(dir));
}

function isOurLink(file) {
  try {
    return fs.lstatSync(file).isSymbolicLink() && path.resolve(path.dirname(file), fs.readlinkSync(file)) === programPath();
  } catch (e) {
    return false;
  }
}

// Puts a `screenleap` command on PATH that points at the program: in ~/.local/bin, or else in the first folder on
// PATH this user can write to, such as /opt/homebrew/bin. Never replaces a screenleap that isn't ours.
function linkCommand() {
  const candidates = [linkDir()];
  for (const dir of ["/opt/homebrew/bin", "/usr/local/bin"]) if (onPath(dir)) candidates.push(dir);
  const made = [];
  for (const dir of candidates) {
    const file = path.join(dir, "screenleap");
    let exists = false;
    try {
      fs.lstatSync(file);
      exists = true;
    } catch (e) {}
    if (exists && !isOurLink(file)) {
      continue;
    }
    try {
      fs.mkdirSync(dir, { recursive: true });
      if (exists) fs.unlinkSync(file);
      fs.symlinkSync(programPath(), file);
      made.push(dir);
      if (onPath(dir)) return { dir, onPath: true, made };
    } catch (e) {
      // Not writable: try the next folder.
    }
  }
  return { dir: made[0], onPath: false, made };
}

function skillTargets(args) {
  if (args.dir) return [path.resolve(args.dir)];
  return SKILL_HOMES.filter(([agent]) => fs.existsSync(path.join(os.homedir(), agent))).map((parts) =>
    path.join(os.homedir(), ...parts)
  );
}

function copySkill(targets) {
  const src = path.join(__dirname, "..", "skills", "screenleap");
  for (const dir of targets) {
    const dst = path.join(dir, "screenleap");
    copyDir(src, dst);
    console.log(`  skill    ${dst}`);
  }
}

function parseArgs(args, known) {
  const out = { _: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i].replace(/^--?/, "--");
    if (a === "--help" || a === "--h") out.help = true;
    else if (a === "--no-skill" && known.includes("no-skill")) out.noSkill = true;
    else if (a === "--skill-dir" && known.includes("skill-dir")) out.dir = args[++i];
    else if (args[i].startsWith("-")) {
      console.error(`screenleap: unknown option ${args[i]}`);
      process.exit(2);
    } else out._.push(args[i]);
  }
  return out;
}

function setup(argv) {
  const args = parseArgs(argv, ["no-skill", "skill-dir"]);
  if (args.help) {
    console.log(
      "Usage: npx screenleap@latest setup [--skill-dir <folder>] [--no-skill]\n\n" +
        "Installs the screenleap program for this computer and a `screenleap` command, and adds the\n" +
        "screenleap skill to Claude Code, Codex, and OpenClaw where they're installed (~/.claude/skills,\n" +
        "~/.codex/skills, ~/.openclaw/skills). Run it again to update. --skill-dir puts the skill in\n" +
        "that folder instead. Undo it with: npx screenleap@latest uninstall"
    );
    return 0;
  }
  const bin = packagedBinary();
  console.log("Installing Screenleap for agents:");
  replaceFile(bin, programPath(), 0o755);
  console.log(`  program  ${programPath()}`);
  if (fs.existsSync(serviceProgramPath())) {
    replaceFile(bin, serviceProgramPath(), 0o755);
    console.log(`  service  ${serviceProgramPath()}, which takes the update when it next starts, or now with: screenleap service install`);
  }

  const link = linkCommand();
  if (link.made.length) console.log(`  command  ${path.join(link.dir, "screenleap")}`);

  let skillCount = 0;
  if (!args.noSkill) {
    const targets = skillTargets(args);
    copySkill(targets);
    skillCount = targets.length;
  }

  const version = spawnSync(programPath(), ["version"], { encoding: "utf8" });
  if (version.status !== 0) {
    console.error(`screenleap: the installed program didn't run: ${(version.stderr || version.error || "").toString().trim()}`);
    return 1;
  }
  console.log(`  version  ${version.stdout.trim()}`);
  console.log("");
  if (!args.noSkill && skillCount === 0) {
    console.log(
      "No ~/.claude, ~/.codex, or ~/.openclaw folder found, so no skill was added. Name your agent's skills folder:\n" +
        "  npx screenleap@latest setup --skill-dir <folder>\n"
    );
  }
  if (!link.onPath) {
    const target = link.dir || path.dirname(programPath());
    console.log(
      `${target} isn't on your PATH yet. Add it so you and your agents can run screenleap:\n` +
        `  echo 'export PATH="${target}:$PATH"' >> ~/.${path.basename(process.env.SHELL || "zsh")}rc\n`
    );
  }
  console.log(
    "Done. Your agent can now hand you its browser on this computer.\n" +
      "To open it from your phone or anywhere else, sign in once:\n" +
      "  screenleap login"
  );
  return 0;
}

function uninstall(argv) {
  const args = parseArgs(argv, []);
  if (args.help) {
    console.log(
      "Usage: npx screenleap@latest uninstall\n\nRemoves the program, the screenleap command, and the skill that setup installed.\n" +
        "Your sign-in in ~/.config/screenleap stays; delete that folder too to sign out for good."
    );
    return 0;
  }
  const removed = [];
  for (const dir of [linkDir(), "/opt/homebrew/bin", "/usr/local/bin"]) {
    const file = path.join(dir, "screenleap");
    if (isOurLink(file)) {
      fs.unlinkSync(file);
      removed.push(file);
    }
  }
  if (fs.existsSync(programPath())) {
    fs.unlinkSync(programPath());
    removed.push(programPath());
    // Its folders, once empty.
    for (const dir of [path.dirname(programPath()), dataDir()]) {
      try {
        fs.rmdirSync(dir);
      } catch (e) {}
    }
  }
  for (const parts of SKILL_HOMES) {
    const skill = path.join(os.homedir(), ...parts, "screenleap");
    const md = path.join(skill, "SKILL.md");
    // Only a skill this package installed: its SKILL.md names it screenleap.
    if (fs.existsSync(md) && /^name:\s*screenleap\s*$/m.test(fs.readFileSync(md, "utf8"))) {
      fs.rmSync(skill, { recursive: true, force: true });
      removed.push(skill);
    }
  }
  if (removed.length === 0) console.log("Nothing to remove: Screenleap for agents isn't installed by setup here.");
  else for (const r of removed) console.log(`Removed ${r}`);
  return 0;
}

function installSkill(argv) {
  const args = parseArgs(argv, []);
  if (args.help) {
    console.log(
      "Usage: screenleap install-skill [folder]\n\n" +
        "Copies the screenleap skill, which tells an agent how to hand its browser to you, into\n" +
        "~/.claude/skills, ~/.codex/skills, and ~/.openclaw/skills, for each of those agents found\n" +
        "on this computer. Give a folder to copy it there instead."
    );
    return 0;
  }
  const targets = skillTargets({ dir: args._[0] });
  if (targets.length === 0) {
    console.error(
      "screenleap: found no ~/.claude, ~/.codex, or ~/.openclaw folder. Name the folder your agent reads skills from:\n" +
        "  screenleap install-skill <folder>"
    );
    return 2;
  }
  copySkill(targets);
  return 0;
}

function main() {
  const args = process.argv.slice(2);
  const commands = { setup, install: setup, uninstall, "install-skill": installSkill };
  if (commands[args[0]]) process.exit(commands[args[0]](args.slice(1)));

  const result = spawnSync(packagedBinary(), args, { stdio: "inherit" });
  if (result.error) {
    console.error(`screenleap: ${result.error.message}`);
    process.exit(2);
  }
  if (args.length === 0) {
    console.error("\nTo install the screenleap command and the agent skill: npx screenleap@latest setup");
  }
  if (result.signal) {
    process.kill(process.pid, result.signal);
  }
  process.exit(result.status === null ? 1 : result.status);
}

main();
