#!/usr/bin/env node
// The screenleap launcher. `npx screenleap@latest setup` installs the screenleap program for this computer and the
// agent skills in one step; every other command runs the program, which npm installed from the matching
// @screenleap/<os>-<arch> package.
//
//   setup [--skill-dir <folder>] [--no-skill]   install the program, the skills, and the MCP server (run again to update)
//   uninstall                                   remove what setup installed
//   install-skill [folder]                      install only the skills
"use strict";

const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const PLATFORMS = {
  "darwin-arm64": "@screenleap/darwin-arm64",
  "darwin-x64": "@screenleap/darwin-x64",
  "linux-x64": "@screenleap/linux-x64",
  "linux-arm64": "@screenleap/linux-arm64",
  "win32-x64": "@screenleap/win32-x64",
  "win32-arm64": "@screenleap/win32-arm64",
};
const isWindows = process.platform === "win32";
const exe = isWindows ? ".exe" : "";

// The skills setup installs, each in a folder of its name: screenleap, which hands an agent's browser to a person, and
// screenleap-integration, which adds Screenleap to a website. skillNames in screenleap-v2's skill.go lists the same ones.
const SKILL_NAMES = ["screenleap", "screenleap-integration"];
// Agents that read skills from a folder in the home directory. The skills go into each one whose agent folder exists.
const SKILL_HOMES = [
  [".claude", "skills"],
  [".codex", "skills"],
  [".openclaw", "skills"],
  [".gemini", "skills"],
  [".pi", "agent", "skills"],
  [".cursor", "skills"],
];
// Cursor also reads Claude Code's and Codex's skills, so a copy in its own folder too would load the skill twice.
const CURSOR_ALSO_READS = [".claude", ".codex"];
const AGENT_NAMES = "Claude Code, Codex, OpenClaw, Gemini CLI, Pi, and Cursor";
const AGENT_FOLDERS = "~/.claude, ~/.codex, ~/.openclaw, ~/.gemini, ~/.pi, or ~/.cursor";
// Matches herdrHint in skillsetup.go, which `screenleap setup` prints.
const HERDR_HINT =
  "To also see and type into your agent sessions, in a tab or on your phone, run your agents in herdr:\n" +
  "  https://github.com/Screenleap/screenleap-agent#see-your-agent-sessions-with-herdr";

// Where setup keeps the program, outside npx's cache, which npm may clear. Not ~/.screenleap: that is the Mac app's
// settings file.
function dataDir() {
  const base = process.env.XDG_DATA_HOME || path.join(os.homedir(), ".local", "share");
  return path.join(base, "screenleap");
}
// Windows makes symlinks only in Developer Mode, so there the program itself goes in ~/.local/bin, which setup puts on
// the user's PATH.
const programPath = () => (isWindows ? path.join(linkDir(), "screenleap.exe") : path.join(dataDir(), "bin", "screenleap"));
// The copy `screenleap remote-access install` runs the service from, as service.go's serviceProgramPath names it.
const serviceProgramPath = () =>
  path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"), "screenleap", "service", `screenleap-service${exe}`);
// The copy `screenleap menu install` runs the Mac's menu bar icon or Windows' or Linux's taskbar icon from, as
// installMenuHere in menu_install_darwin.go, menu_windows.go, and menu_install_linux.go names it.
const menuFolder = () => path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"), "screenleap", "menu");
const menuProgramPath = () => path.join(menuFolder(), `screenleap-menu${exe}`);
// The app that releases up to 0.1.34 ran the Mac's icon from. macOS refuses a write inside it (EPERM), but lets
// `screenleap menu install` delete it.
const oldMacMenuApp = () => path.join(menuFolder(), "Screenleap for Agents.app");
const linkDir = () => path.join(os.homedir(), ".local", "bin");
// A second copy for Windows terminals already open, which don't see a PATH change, in the folder npm installs global
// commands in, which Node's installer puts on the user's PATH. setupTerminalCopy in uninstall.go names it too.
const terminalCopyPath = () =>
  path.join(process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming"), "npm", "screenleap.exe");

function packagedBinary() {
  const key = `${process.platform}-${process.arch}`;
  const pkg = PLATFORMS[key];
  if (!pkg) {
    console.error(`screenleap: no build for ${key} yet. Builds exist for: ${Object.keys(PLATFORMS).join(", ")}.`);
    process.exit(2);
  }
  try {
    return require.resolve(`${pkg}/bin/screenleap${exe}`);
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

// Replaces a file by renaming a full copy over it, so a screenleap program already running keeps its old file. Windows
// won't rename over a running program, but lets it be renamed, so there the old one moves aside first and goes once
// nothing runs it. prepare, when given, changes the copy before it takes the file's place.
function replaceFile(src, dst, mode, prepare) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  const tmp = `${dst}.new-${process.pid}`;
  fs.copyFileSync(src, tmp);
  fs.chmodSync(tmp, mode);
  if (prepare) prepare(tmp);
  if (isWindows) {
    removeOldCopies(dst);
    if (fs.existsSync(dst)) fs.renameSync(dst, `${dst}.old-${process.pid}`);
  }
  fs.renameSync(tmp, dst);
  if (isWindows) removeOldCopies(dst);
}

// Makes a Windows program start without a console window, which Task Scheduler would open on the desktop each time it
// starts the service, as placeServiceProgram in service_windows.go does: the PE header's Subsystem field, past its 4-byte
// signature, 20-byte file header, and 68 bytes of optional header, becomes 2, IMAGE_SUBSYSTEM_WINDOWS_GUI.
function makeWindowless(file) {
  const fd = fs.openSync(file, "r+");
  try {
    const bytes = Buffer.alloc(4);
    fs.readSync(fd, bytes, 0, 4, 0x3c);
    const header = bytes.readUInt32LE(0);
    fs.readSync(fd, bytes, 0, 4, header);
    if (bytes.toString("latin1") !== "PE\0\0") throw new Error(`${file} isn't a Windows program`);
    const subsystem = Buffer.alloc(2);
    subsystem.writeUInt16LE(2, 0);
    fs.writeSync(fd, subsystem, 0, 2, header + 4 + 20 + 68);
  } finally {
    fs.closeSync(fd);
  }
}

function removeOldCopies(file) {
  const dir = path.dirname(file);
  const prefix = `${path.basename(file)}.old-`;
  for (const name of fs.readdirSync(dir)) {
    if (!name.startsWith(prefix)) continue;
    try {
      fs.unlinkSync(path.join(dir, name));
    } catch (e) {
      // Still running: the next setup removes it.
    }
  }
}

function onPath(dir) {
  const same = (a, b) => (isWindows ? a.toLowerCase() === b.toLowerCase() : a === b);
  return (process.env.PATH || "").split(path.delimiter).some((p) => p && same(path.resolve(p), path.resolve(dir)));
}

function isOurLink(file) {
  try {
    return fs.lstatSync(file).isSymbolicLink() && path.resolve(path.dirname(file), fs.readlinkSync(file)) === programPath();
  } catch (e) {
    return false;
  }
}

// Puts a `screenleap` command on PATH that points at the program: in ~/.local/bin, or else in the first folder on
// PATH this user can write to, such as /opt/homebrew/bin. Never replaces a screenleap that isn't ours. On Windows the
// program is already in ~/.local/bin, which goes on the user's PATH instead, with a copy for terminals already open.
function linkCommand() {
  if (isWindows) {
    const dir = linkDir();
    if (onPath(dir)) {
      if (fs.existsSync(terminalCopyPath())) placeTerminalCopy();
      return { dir, onPath: true, made: [] };
    }
    let addedToPath = false;
    try {
      changeUserPath(dir, "add");
      addedToPath = true;
    } catch (e) {
      console.error(`screenleap: ${e.message}`);
    }
    const copyDir = path.dirname(terminalCopyPath());
    if (onPath(copyDir) && placeTerminalCopy()) return { dir: copyDir, onPath: true, made: [copyDir] };
    return { dir, onPath: false, made: [], addedToPath };
  }
  const candidates = [linkDir()];
  for (const dir of ["/opt/homebrew/bin", "/usr/local/bin"]) if (onPath(dir)) candidates.push(dir);
  const besideNpx = npxFolders().filter((dir) => !candidates.includes(dir));
  candidates.push(...besideNpx);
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
      if (onPath(dir)) return { dir, onPath: true, made, besideNpx: besideNpx.includes(dir) };
    } catch (e) {
      // Not writable: try the next folder.
    }
  }
  return { dir: made[0], onPath: false, made };
}

// Puts the copy at terminalCopyPath and reports whether it did. Never replaces a screenleap.exe that isn't ours, or takes
// the place of the screenleap.cmd that npm install -g puts there.
function placeTerminalCopy() {
  const file = terminalCopyPath();
  if (fs.existsSync(path.join(path.dirname(file), "screenleap.cmd"))) return false;
  if (fs.existsSync(file) && !isOurProgram(file)) return false;
  try {
    replaceFile(programPath(), file, 0o755);
    return true;
  } catch (e) {
    return false;
  }
}

const isOurProgram = (file) => /^build version:/.test(spawnSync(file, ["version"], { encoding: "utf8" }).stdout || "");

// The folders on PATH that hold npx, such as nvm's, outside the node_modules folders npx adds to its own PATH.
const npxFolders = () =>
  (process.env.PATH || "")
    .split(path.delimiter)
    .filter((dir) => path.isAbsolute(dir) && !dir.split(path.sep).includes("node_modules") && fs.existsSync(path.join(dir, "npx")));

// Adds dir to the front of, or removes it from, the user's PATH as Windows keeps it, leaving other entries' %VARIABLES%
// as they are, and tells open programs, so terminals started from now on find it, ahead of the copy at terminalCopyPath.
function changeUserPath(dir, change) {
  const script = `
$key = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey('Environment', $true)
$raw = [string]$key.GetValue('Path', '', 'DoNotExpandEnvironmentNames')
$dir = $env:SCREENLEAP_PATH_DIR
$entries = @($raw -split ';' | Where-Object { $_ -ne '' })
function Test-Ours($entry) { [Environment]::ExpandEnvironmentVariables($entry).TrimEnd('\\') -eq $dir.TrimEnd('\\') }
$ours = @($entries | Where-Object { Test-Ours $_ })
if ($env:SCREENLEAP_PATH_CHANGE -eq 'add') {
  if ($entries.Count -gt 0 -and (Test-Ours $entries[0])) { exit 0 }
  $first = if ($ours.Count -gt 0) { $ours[0] } else { $dir }
  $entries = @($first) + @($entries | Where-Object { -not (Test-Ours $_) })
} else {
  if ($ours.Count -eq 0) { exit 0 }
  $entries = @($entries | Where-Object { -not (Test-Ours $_) })
}
$key.SetValue('Path', ($entries -join ';'), 'ExpandString')
try {
  Add-Type -Namespace Screenleap -Name Native -MemberDefinition '[DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr SendMessageTimeout(IntPtr hWnd, uint msg, UIntPtr wParam, string lParam, uint flags, uint timeout, out UIntPtr result);'
  $result = [UIntPtr]::Zero
  [void][Screenleap.Native]::SendMessageTimeout([IntPtr]0xffff, 0x1A, [UIntPtr]::Zero, 'Environment', 2, 5000, [ref]$result)
} catch {}
`;
  const run = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], {
    encoding: "utf8",
    env: { ...process.env, SCREENLEAP_PATH_DIR: dir, SCREENLEAP_PATH_CHANGE: change },
  });
  if (run.status !== 0) {
    throw new Error(`could not ${change === "add" ? "add" : "remove"} ${dir} ${change === "add" ? "to" : "from"} your PATH: ${(run.stderr || run.error || "").toString().trim()}`);
  }
}

// The shell command that puts dir on PATH for new terminals and this one.
const addToPathLine = (dir) =>
  `echo 'export PATH="${dir}:$PATH"' >> ~/.${path.basename(process.env.SHELL || "zsh")}rc && export PATH="${dir}:$PATH"`;

function skillTargets(args) {
  if (args.dir) return [path.resolve(args.dir)];
  const found = SKILL_HOMES.filter(([agent]) => fs.existsSync(path.join(os.homedir(), agent)));
  const cursorReadsAnother = found.some(([agent]) => CURSOR_ALSO_READS.includes(agent));
  return found
    .filter(([agent]) => agent !== ".cursor" || !cursorReadsAnother)
    .map((parts) => path.join(os.homedir(), ...parts));
}

// Copies the skills to each target, and takes back earlier copies in Cursor's folder that the targets now skip, since
// Cursor would load them beside the copies it reads from Claude Code's or Codex's folder.
function copySkills(targets) {
  for (const dir of targets) {
    for (const name of SKILL_NAMES) {
      const dst = path.join(dir, name);
      copyDir(path.join(__dirname, "..", "skills", name), dst);
      console.log(`  skill    ${dst}`);
    }
  }
  const cursorReads = CURSOR_ALSO_READS.map((agent) => path.join(os.homedir(), agent, "skills"));
  if (targets.some((dir) => cursorReads.includes(dir))) {
    for (const removed of removeOurSkills(path.join(os.homedir(), ".cursor", "skills"))) {
      console.log(`  removed  ${removed}, since Cursor reads the skill from another agent's folder`);
    }
  }
}

// Deletes the skills in dir that this package put there, and returns their paths.
function removeOurSkills(dir) {
  return SKILL_NAMES.map((name) => path.join(dir, name)).filter((skill) => {
    const md = path.join(skill, "SKILL.md");
    // Only a skill this package installed: its SKILL.md gives the folder's name.
    const ours = fs.existsSync(md) && new RegExp(`^name:\\s*${path.basename(skill)}\\s*$`, "m").test(fs.readFileSync(md, "utf8"));
    if (ours) fs.rmSync(skill, { recursive: true, force: true });
    return ours;
  });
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
        `screenleap skills and MCP server to ${AGENT_NAMES} where they're installed. Run it again to update.\n` +
        "--skill-dir puts the skills in that folder instead. Undo it with: npx screenleap@latest uninstall"
    );
    return 0;
  }
  const bin = packagedBinary();
  console.log("Installing Screenleap for Agents:");
  replaceFile(bin, programPath(), 0o755);
  console.log(`  program  ${programPath()}`);
  if (fs.existsSync(serviceProgramPath())) {
    replaceFile(bin, serviceProgramPath(), 0o755, isWindows ? makeWindowless : undefined);
    console.log(`  service  ${serviceProgramPath()}, which takes the update when it next starts, or now with: screenleap remote-access install`);
  }
  if (fs.existsSync(menuProgramPath())) {
    replaceFile(bin, menuProgramPath(), 0o755, isWindows ? makeWindowless : undefined);
    console.log(`  menu     ${menuProgramPath()}, which takes the update when it next starts, or now with: screenleap menu install`);
  } else if (fs.existsSync(oldMacMenuApp())) {
    console.log("  menu     replace the older menu bar icon with: screenleap menu install");
  }

  const link = linkCommand();
  if (link.made.length) console.log(`  command  ${path.join(link.dir, `screenleap${exe}`)}`);

  let skillCount = 0;
  if (!args.noSkill) {
    const targets = skillTargets(args);
    copySkills(targets);
    skillCount = targets.length;
  }

  const version = spawnSync(programPath(), ["version"], { encoding: "utf8" });
  if (version.status !== 0) {
    console.error(`screenleap: the installed program didn't run: ${(version.stderr || version.error || "").toString().trim()}`);
    return 1;
  }
  console.log(`  version  ${version.stdout.trim()}`);
  if (!args.noSkill && !args.dir) {
    // Agents keep the path of the first screenleap on PATH, which would be the one in npx's cache, which npm may clear.
    const env = { ...process.env, PATH: `${linkDir()}${path.delimiter}${process.env.PATH || ""}` };
    const mcp = spawnSync(programPath(), ["setup", "-mcp-only", "add"], { encoding: "utf8", env });
    for (const line of `${mcp.stdout || ""}${mcp.stderr || ""}`.trim().split("\n").filter(Boolean)) console.log(`  mcp      ${line}`);
  }
  console.log("");
  if (!args.noSkill && skillCount === 0) {
    console.log(
      `No ${AGENT_FOLDERS} folder found, so no skills were added. Name your agent's skills folder:\n` +
        "  npx screenleap@latest setup --skill-dir <folder>\n"
    );
  }
  if (link.addedToPath) {
    console.log(`Added ${link.dir} to your PATH. Open a new terminal, or restart your agent, to run screenleap there.\n`);
  } else if (!link.onPath && isWindows) {
    console.log(
      `${link.dir} isn't on your PATH yet. Add it under "Edit environment variables for your account" in Windows'\n` +
        `settings, so you and your agents can run screenleap.\n`
    );
  } else if (!link.onPath) {
    const target = link.dir || path.dirname(programPath());
    console.log(`${target} isn't on your PATH yet. Add it so you and your agents can run screenleap:\n  ${addToPathLine(target)}\n`);
  } else if (link.besideNpx && link.made.includes(linkDir())) {
    console.log(`To keep the screenleap command when you change Node versions, run:\n  ${addToPathLine(linkDir())}\n`);
  }
  console.log(
    "Done. Your agent can now hand you its browser on this computer.\n" +
      "To open it from your phone or anywhere else, sign in once:\n" +
      "  screenleap login"
  );
  const herdrFound = (process.env.PATH || "").split(path.delimiter).some((dir) => dir && fs.existsSync(path.join(dir, `herdr${exe}`)));
  if (!herdrFound) console.log(`\n${HERDR_HINT}`);
  return 0;
}

function uninstall(argv) {
  const args = parseArgs(argv, []);
  if (args.help) {
    console.log(
      "Usage: npx screenleap@latest uninstall\n\nRemoves the program, the screenleap command, and the skills that setup installed.\n" +
        "Your sign-in in ~/.config/screenleap stays; delete that folder too to sign out for good."
    );
    return 0;
  }
  const removed = [];
  if (fs.existsSync(programPath())) {
    const mcp = spawnSync(programPath(), ["setup", "-mcp-only", "remove"], { encoding: "utf8" });
    for (const line of (mcp.stdout || "").trim().split("\n").filter(Boolean)) removed.push(line.replace(/^Removed /, ""));
    if (mcp.status !== 0) console.error(`screenleap: ${(mcp.stderr || mcp.error || "").toString().trim()}`);
  }
  for (const dir of isWindows ? [] : [linkDir(), "/opt/homebrew/bin", "/usr/local/bin", ...npxFolders()]) {
    const file = path.join(dir, "screenleap");
    if (isOurLink(file)) {
      fs.unlinkSync(file);
      removed.push(file);
    }
  }
  if (isWindows && fs.existsSync(terminalCopyPath()) && isOurProgram(terminalCopyPath())) {
    fs.renameSync(terminalCopyPath(), `${terminalCopyPath()}.old-${process.pid}`);
    removeOldCopies(terminalCopyPath());
    removed.push(terminalCopyPath());
  }
  if (fs.existsSync(programPath())) {
    if (isWindows) {
      fs.renameSync(programPath(), `${programPath()}.old-${process.pid}`);
      removeOldCopies(programPath());
    } else {
      fs.unlinkSync(programPath());
    }
    removed.push(programPath());
    // Its folders, once empty.
    for (const dir of [path.dirname(programPath()), dataDir()]) {
      try {
        fs.rmdirSync(dir);
      } catch (e) {}
    }
    if (isWindows && !fs.existsSync(linkDir())) {
      try {
        changeUserPath(linkDir(), "remove");
        removed.push(`${linkDir()} from your PATH`);
      } catch (e) {
        console.error(`screenleap: ${e.message}`);
      }
    }
  }
  for (const parts of SKILL_HOMES) {
    removed.push(...removeOurSkills(path.join(os.homedir(), ...parts)));
  }
  if (removed.length === 0) console.log("Nothing to remove: Screenleap for Agents isn't installed by setup here.");
  else for (const r of removed) console.log(`Removed ${r}`);
  return 0;
}

function installSkill(argv) {
  const args = parseArgs(argv, []);
  if (args.help) {
    console.log(
      "Usage: screenleap install-skill [folder]\n\n" +
        "Copies the screenleap skill, which tells an agent how to hand its browser to you, and the\n" +
        "screenleap-integration skill, which tells it how to add Screenleap to your website, into\n" +
        `the skills folder of ${AGENT_NAMES}, for each found on this computer.\n` +
        "Give a folder to copy them there instead."
    );
    return 0;
  }
  const targets = skillTargets({ dir: args._[0] });
  if (targets.length === 0) {
    console.error(
      `screenleap: found no ${AGENT_FOLDERS} folder. Name the folder your agent reads skills from:\n` +
        "  screenleap install-skill <folder>"
    );
    return 2;
  }
  copySkills(targets);
  return 0;
}

function main() {
  const args = process.argv.slice(2);
  const commands = { setup, install: setup, uninstall, "install-skill": installSkill };
  const ranByNpx = __dirname.split(path.sep).includes("_npx");
  if (args[0] === "uninstall" && !ranByNpx) delete commands.uninstall;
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
