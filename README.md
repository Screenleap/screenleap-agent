# Screenleap for Agents

[![npm](https://img.shields.io/npm/v/screenleap)](https://www.npmjs.com/package/screenleap) ![macOS | Linux | Windows](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-lightgrey) [![Skill and installer: Apache-2.0](https://img.shields.io/badge/skill%20%26%20installer-Apache--2.0-blue)](LICENSE)

[Install](#install) · [Agent setup](#let-your-agent-set-it-up) · [Try it](#try-it-on-your-computer) · [On your phone](#get-the-link-on-your-phone) · [Whole screen](#open-the-whole-screen-from-anywhere) · [Menu bar or taskbar](#see-what-waits-for-you-in-your-menu-bar-or-taskbar) · [herdr](#see-your-agent-sessions-with-herdr) · [Linux](#on-linux) · [How it works](#how-it-works) · [Price](#price) · [Why not Tailscale?](#why-not-tailscale-or-chrome-remote-desktop) · [Privacy](#how-the-link-stays-private) · [Uninstall](#uninstall) · [FAQ](#faq)

**Screenleap lets your AI agents finish jobs that need you, wherever you are.** Agents can do most of a job alone, but some steps need a person, such as a sign-in, a 2FA code, a CAPTCHA, or an OK before a payment. When your agent reaches one, it hands you its browser. You do the step on your phone in seconds, and the agent finishes the job instead of sitting stuck until you happen to check.

The agent's browser can stay headless the whole time, so no Chrome window pops up over your work or takes up a screen another job needs.

See it at [screenleap.com/solutions/agents](https://www.screenleap.com/solutions/agents).

[![At a desk, an agent's browser opens in front of you for a CAPTCHA. Away, an agent sends a link, the code is typed on a phone, Done is pressed, and the agent finishes the job](https://screenleap.github.io/screenleap-agent/preview.gif)](https://screenleap.github.io/screenleap-agent/demo.mp4)

**Watch it:** [at your desk](https://screenleap.github.io/screenleap-agent/desk.mp4), where the agent's browser opens in front of you, or [from your phone](https://screenleap.github.io/screenleap-agent/phone.mp4).

**It's free on the same computer, with no account.** When your agent gets stuck, its browser opens in a tab in front of you. The [menu bar or taskbar icon](#see-what-waits-for-you-in-your-menu-bar-or-taskbar) also shows how many agents are waiting for you, and you can open any of them from it. The stream never leaves the machine.

**When you're away from your desk, it's [$15 a month](#price) for all your computers, and you can cancel any time.** The agent posts a link to your Slack, Telegram, Discord, or Teams, and it opens on your phone with no app and shows only the agent's tab. Add `-e2e` and it's [end-to-end encrypted](#faq). The same plan lets you see and control the machine's whole screen from anywhere, as if you were there.

**When the agent only needs a decision,** such as which account to use or whether to send a draft, it sends you the question, and you answer at your desk or on your phone.

It works with Claude Code, Codex, OpenClaw, Gemini CLI, Pi, Cursor, and anything else that drives Chrome (Playwright, Puppeteer, Chrome DevTools MCP). You can watch and control the agent's browser from any browser, with nothing to install.

## Install

Install it on the computer your agents run on. Use npm or Homebrew, or [ask your agent](#let-your-agent-set-it-up) to do it. With npm:

```bash
npx screenleap@latest setup
```

This installs the `screenleap` command on macOS, Linux, or Windows. It also adds the Screenleap skill to each agent it finds on this computer (Claude Code, Codex, OpenClaw, Gemini CLI, Pi, Cursor), so they know when to ask you for help and how. A second skill, `screenleap-integration`, tells them how to add Screenleap to your website when you ask. The program goes in `~/.local/share/screenleap`, or on Windows in `~/.local/bin`, which setup adds to your PATH. The skills go in `~/.claude/skills`, `~/.codex/skills`, `~/.openclaw/skills`, `~/.gemini/skills`, `~/.pi/agent/skills`, or `~/.cursor/skills`, for each that exists. For another agent, add `--skill-dir` with the folder it reads skills from. Run it again to update, or run `npx screenleap@latest uninstall` to remove it.

If your terminal can't find `screenleap` afterwards, follow the steps setup printed to add it to your PATH.

Or on a Mac or Linux with Homebrew:

```bash
brew install screenleap/tap/screenleap
screenleap setup
```

`screenleap setup` adds the skills and the screenleap MCP tools. The tools give your agent a screenshot with each click, so each step on a screen takes one turn. `brew upgrade` installs each new release, and `brew uninstall screenleap` removes the command. If Homebrew says your Command Line Tools are too outdated, update them in Software Update first, or install with npm.

Then add what you want. Each is a single command, and you can add one later:

- **Sign in, so you can reach your agents' browsers and questions when you're away.** Without it, everything works only on this computer. A free account watches browsers 40 minutes a day and gets 20 questions a month, and the [$15 plan](#price) lifts both limits and lets you take over a browser.
  ```bash
  screenleap login
  ```
- **Add a menu bar or taskbar icon for quick access to your agents' browsers and questions.** It needs no account. [What it shows](#see-what-waits-for-you-in-your-menu-bar-or-taskbar).
  ```bash
  screenleap menu install
  ```
- **Turn on remote access to see and control this computer and its agent sessions from anywhere.** It needs a sign-in. Agent sessions show only on the $15 plan, for agents that run in [herdr](#see-your-agent-sessions-with-herdr). [More about remote access](#open-the-whole-screen-from-anywhere).
  ```bash
  screenleap remote-access install
  ```

To try it, run this. It starts a headless Chrome on Hacker News and opens a tab where you control it, with nothing to sign in to. When you press Done, the command prints `done`:

```bash
npx screenleap@latest share hn https://news.ycombinator.com -message "Look around, then press Done" -wait
```

Close that Chrome with `npx screenleap@latest close hn` when you're done.

Requirements: macOS, Linux, or Windows 10 or 11, on x64 or arm64, with Chrome, Chromium, or Edge. The npm installer also needs Node 16 or later.

## Let your agent set it up

Paste this into Claude Code, Codex, Gemini CLI, Pi, Cursor, or another coding agent on the computer to set up:

```text
Set up Screenleap for Agents on this computer:

1. Run `npx screenleap@latest setup` to install the screenleap command and its agent skill. If your shell can't find screenleap afterwards, use the command path setup printed. Setup adds the skill and the screenleap MCP tools for Claude Code, Codex, OpenClaw, Gemini CLI, Pi, and Cursor, and the tools show up in your next session. If you're another agent, add `--skill-dir <the folder you read skills from>`.
2. Run `screenleap menu install` to add the menu bar or taskbar icon. On Linux, if it says this desktop shows no taskbar icons, tell me how it says to turn them on.
3. Ask me whether I want to reach my agents' browsers and questions when I'm away from this computer. If I do, ask me to run `screenleap login` in a terminal myself, since it asks for my Screenleap password, and wait until I say I did.
4. If setup mentioned herdr, ask me whether I want to see and type into my agent sessions in a tab or on my phone. If I do, give me the steps at the link it printed. Don't install herdr yourself, since I start my agents inside it.

If your sandbox blocks a step, for example by blocking network access or writes outside this folder, ask me to let you run it outside the sandbox.

Then tell me what each step printed. If you can't use the Screenleap skill yet, tell me how to load it, such as `/skills reload` in Gemini CLI, `/reload` in Pi, or a new session.
```

## Start in 2 minutes

1. **Install** as above.
2. **Ask your agent to do something behind a sign-in**, such as "open my GitHub notifications and summarize them". When it reaches the sign-in page, it runs
   ```bash
   screenleap share -message "Sign in to GitHub, then press Done" -wait
   ```
   and waits for you. The agent's browser opens in a tab here. If you close it, the agent's browser is under **Needs you** in the menu bar or taskbar icon. With no icon, `screenleap list` shows it, and `screenleap view <name>` opens it.
3. **Take over.** You see the agent's browser and control it. Sign in, then press **Done**.
4. **The agent finishes the job** as soon as you press Done. If the agent waits for a page with `-until-url`, it continues as soon as you reach that page. If you can't do the step, or the agent should do something else, say so in the reply box, and the agent gets your words.

## Try it on your computer

Each of these runs with no account. A share or an ask opens its page in a tab here and prints its link. With `-wait` the command waits, then prints what you did, as your agent would see it. You don't have to sign in to anything, so look around, type if you like, then press **Done** or send a reply. For a question, pick an answer and press **Answer**.

**Your agent needs you to sign in to LinkedIn.** This starts a headless Chrome on LinkedIn's sign-in page and hands it to you:

```bash
screenleap share linkedin https://www.linkedin.com/login -message "Sign in to LinkedIn, then press Done" -wait
```

**Your script already runs its own Chrome.** Attach to it, then hand it over:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --remote-debugging-port=9222 --user-data-dir=/tmp/agent-chrome https://www.linkedin.com/login &
sleep 2
screenleap open mine -cdp http://127.0.0.1:9222
screenleap share mine -message "Sign in to LinkedIn, then press Done" -wait
```

On Linux, run `google-chrome` in place of the Chrome path, here and below. On Windows, run these in Git Bash, with `"/c/Program Files/Google/Chrome/Application/chrome.exe"` as the path. When you're done, `screenleap close mine` disconnects from that Chrome and leaves it open, and `kill %1` closes it. In Git Bash on Windows, `kill %1` leaves that Chrome running, so end it in Task Manager.

**Your Playwright script hits a sign-in.** It drives the Chrome that `screenleap open` starts, and hands it to you only on the sign-in page:

```python
import json, subprocess
from playwright.sync_api import sync_playwright

cdp = json.loads(subprocess.run(["screenleap", "open", "pw", "-json"], capture_output=True, text=True, check=True).stdout)["cdpUrl"]
with sync_playwright() as p:
    page = p.chromium.connect_over_cdp(cdp).contexts[0].pages[0]
    page.goto("https://github.com/notifications")
    if "/login" in page.url:
        subprocess.run(["screenleap", "share", "pw", "-message", "Sign in to GitHub, then press Done", "-wait"])  # prints the link, then done once you press Done
        page.goto("https://github.com/notifications")
    print(page.title())
```

**Your agent only needs a decision.** Once you answer, it prints `answered` and `work`:

```bash
screenleap ask -message "Which account should I use for GitHub?" -choice work,personal -wait
```

**Your agent wants an approval.** This takes a screenshot of a pull request with headless Chrome, then asks:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir=/tmp/agent-chrome-shot --window-size=1280,800 --screenshot=pr.png https://github.com/cli/cli/pull/1
screenleap ask -message "Merge this pull request?" -image pr.png -approve -wait
```

**Your agent has several questions.** Give them in the format of Claude Code's AskUserQuestion, and you answer them all on one page:

```bash
cat > questions.json <<'EOF'
{"questions": [
  {"question": "Which Stripe account should I use?", "header": "Account", "multiSelect": false,
   "options": [{"label": "Test mode", "description": "No real charges"}, {"label": "Live", "description": "Real charges"}]},
  {"question": "Which webhooks should I add?", "header": "Webhooks", "multiSelect": true,
   "options": [{"label": "checkout.session.completed"}, {"label": "invoice.paid"}]}
]}
EOF
screenleap ask -message "Setting up Stripe for the new app" -questions questions.json -wait
```

**Your agent needs to see what you see.** You open its link on any computer and pick a tab, window, or screen to show. The agent then saves a picture of it. This one needs a [paid plan](https://www.screenleap.com/upgrade/AGENTS):

```bash
screenleap request-view -message "Show me the tab with the error"
screenleap screenshot -wait 2m -o shared.png
```

**You want to see what your agent is doing.** `screenleap list` lists your agent sessions and browsers by name. Put one's name after `screenleap view` to open it in your browser, where you can click and type in it. Agent sessions show only for agents that run in [herdr](#see-your-agent-sessions-with-herdr):

```bash
screenleap list
screenleap view my-feature   # an agent session with its browser beside it, or a browser alone
```

Each agent's Chrome closes on its own once every agent that used it has ended. `screenleap close -all` closes all of them on this computer.

## Get the link on your phone

Your agent runs on a Mac mini or a server and gets stuck while you're away. Your phone gets a notification with the link, you tap it, and the agent gets your Done or answer.

- **Sign in, and links open anywhere,** including on your phone over cellular. A share's link needs the [$15 plan](#price). A free account gets 20 asks a month that open anywhere.
- **`-notify`** posts the link to your Slack, Telegram, Discord, or Teams chat, and **`-wait`** waits until you finish.

**Set it up once** on the machine your agent runs on:

1. [Get the $15 plan](https://www.screenleap.com/upgrade/AGENTS) once for all your computers, then sign in on each one your agents run on:
   ```bash
   screenleap login
   ```
2. Make a webhook for a chat only you read:
   - **Slack.** At [api.slack.com/apps](https://api.slack.com/apps), create an app from scratch in your workspace, turn on **Incoming Webhooks**, and add a webhook for a private channel only you're in. Then set that channel to notify you of every message, since the post mentions no one.
   - **Telegram.** Its links open in one tap, with no sign-in on your phone. Message [@BotFather](https://t.me/BotFather), send `/newbot`, and copy the token. Send your new bot any message, then open `https://api.telegram.org/bot<token>/getUpdates` and copy `chat.id`. Your webhook is `https://api.telegram.org/bot<token>/sendMessage?chat_id=<chat id>`.
   - **Discord or Teams.** See [where to get a webhook](skills/screenleap/messaging.md#where-to-get-a-webhook).
3. Save it where your agent's shell picks it up, such as your `~/.zshrc` or `~/.bashrc`. Anyone with that address can post to your chat, so keep it like a password:
   ```bash
   export SL_NOTIFY='https://hooks.slack.com/services/...'
   ```
   Or on Windows, then restart your terminal and agent:
   ```powershell
   setx SL_NOTIFY "https://hooks.slack.com/services/..."
   ```

In a private Telegram chat, every link opens with no Screenleap sign-in, and a link to the browser ends in `#t=…`. In Slack, a question's link also opens with no sign-in, but to take over the browser you sign in to Screenleap on your phone.

**Hand over the browser.** Your agent hits GitHub's sign-in while you're out. It posts the link to your phone and waits up to an hour:

```bash
screenleap share https://github.com/login -notify -wait -timeout 1h -message "Sign in to GitHub, then press Done"
```

Your phone gets:

```text
Sign in to GitHub, then press Done
https://screenleap.com/610064239
```

Tap it, sign in to GitHub, and press **Done**, and the command prints `done`. If you can't, say why in the reply box, and it prints `reply` and your words. Add `-e2e` to any share or ask that opens anywhere to encrypt it end to end, as the [FAQ](#faq) explains.

**Answer a question.** Pick a choice and press **Answer**, or type in the box and press **Send**, such as to say why you can't. With `-approve`, pick **Approve** or **Reject**, then press the button under them. The command prints `answered` and your answer:

```bash
# Pick one of a few choices
screenleap ask -notify -wait -message "Which account should I use for GitHub?" -choice work,personal
# Answer in your own words
screenleap ask -notify -wait -message "What should I name the new repo?"
# Approve what the agent is about to do, with a picture of it
screenleap ask -notify -wait -message "Merge this pull request?" -image pr.png -approve
# Several questions on one page, with the questions.json from above
screenleap ask -notify -wait -message "Setting up Stripe for the new app" -questions questions.json
# From a script: the answer comes back in choice, answers, or reply
screenleap ask -notify -wait -message "Which account should I use for GitHub?" -choice work,personal -json
```

**Look at the live page before you answer.** Ask with `share` instead, and you see the agent's browser beside the question, so you can check or fix the order first. With only `-message`, you type the answer in the reply box:

```bash
screenleap share -notify -wait -message "Is this the order to place?" -approve
screenleap share -notify -wait -message "Which account is this order for?" -choice work,personal
screenleap share -notify -wait -message "What does this form still need?"
```

A question stays open for a day, so you can answer it in the morning. If Claude Code quits before you answer, it gets your answer when you resume that session. A question from Codex, OpenClaw, or a script closes when the agent stops, unless the agent gives its session id with `-session`.

**No chat app? Your agent sends the link itself.** Without `-wait`, a share or ask returns at once with its link, so the agent can send it to you in its own private chat with you, then wait:

```bash
# A share prints two links
screenleap share https://github.com/login -message "Sign in to GitHub, then press Done"
screenleap wait
# An ask prints one link, and the wait command for it with the ask's id
screenleap ask -message "Which account should I use for GitHub?" -choice work,personal
screenleap wait ask-3f9a2c
```

A share's first link opens only when you're signed in to Screenleap, so it's the one to use anywhere others might see it. Add `-json` to read the links, `viewerUrl` and `viewerUrlWithToken`, from a script.

Everything waiting for you also shows under Needs you on screenleap.com/agents, oldest first.

A link that opens anywhere keeps working while the agent's machine sleeps or goes offline for up to a day. If it can't, a new link replaces it, `-notify` posts it again, and the agent keeps waiting. While someone watches a share, the machine and its display stay awake.

## Open the whole screen from anywhere

This keeps the machine's whole screen on your Agents page at screenleap.com/agents, starting at each login. A free account controls one computer and watches its others, 40 minutes a day. With the [$15 plan](https://www.screenleap.com/upgrade/AGENTS), you can control up to 10:

```bash
screenleap remote-access install
```

It asks for permission the first time:

- **Mac:** choose Continue, then turn on screenleap-service under both Screen Recording and Accessibility in System Settings.
- **Windows:** choose Yes to let control reach apps run as administrator too, which gives anyone signed in to your Screenleap account control of the whole PC. Remote access also works if you choose No.
- **Linux:** [allow control](#on-linux) if your desktop asks.

With no terminal, such as on a family member's computer, download Screenleap Remote for [Mac](https://www.screenleap.com/remote-access/download/mac), [Windows](https://www.screenleap.com/remote-access/download/windows), or Ubuntu and Debian ([x64](https://github.com/Screenleap/screenleap-agent/releases/latest/download/Screenleap-Remote-x64.deb) or [Arm](https://github.com/Screenleap/screenleap-agent/releases/latest/download/Screenleap-Remote-arm64.deb)). Install it, then open it.

- **Use it from your phone** with the computer's real mouse and keyboard, even when no agent asked.
- **Nothing is sent until someone opens it,** and the computer shows when someone does. From the [menu bar or taskbar icon](#see-what-waits-for-you-in-your-menu-bar-or-taskbar), you can end a session or take the screen off your list for an hour.
- **Unlock a locked Windows PC from your phone** after running `screenleap remote-access install -unlock` at the PC. It asks for a PIN, which you type on each phone or browser to link it. After that, only linked phones and browsers can control the PC. After a restart, someone still has to sign in at the PC.
- **The screen's link asks for your Screenleap sign-in.** With `-nopasswd`, it controls the whole machine with no sign-in until the service restarts, so treat it like an SSH key. If someone else gets that link, run `screenleap remote-access install -nopasswd` again, which makes a new link and turns the old one off. `-allow-apps` limits control to the apps you name. An agent on the same computer can't control the computer's terminals and code editors unless you install with `-allow-apps all`.
- **Your agents can use it too, when you ask them to.** An agent on another computer signed in to the same account opens this one by name and sees it with `screenleap screenshot`. To act on it, the agent runs `screenleap view -control`, then `screenleap move`, `click`, `type`, and `scroll`. It never takes the screen from someone who has it open. Opening it also prints a link that shows you what the agent sees. Open that link on the computer the agent runs on:
  ```bash
  screenleap view mac-mini
  ```

## See what waits for you in your menu bar or taskbar

```bash
screenleap menu install
```

This puts Screenleap's mark in the menu bar on a Mac, or in the taskbar on Windows and Linux, starting at each login. It turns green with a count while a handoff or question waits for you, so you see a stuck agent without opening a page. It turns orange while someone controls this computer's screen. Click it to see:

- **Needs you:** each handoff and question, oldest first. Choose one to open it.
- **Agent browsers:** each of your agents' browsers. Choose one to watch what it's doing.
- **Agent sessions:** each agent session in [herdr](#see-your-agent-sessions-with-herdr) on your computers that run `screenleap remote-access`, grouped by workspace, with each one's status and when its agent last worked. Choose one to open it.
- **This computer:** while `screenleap remote-access` runs, whether someone has this computer's screen open. **Disconnect** ends their session, and **Pause for 1 hour** takes the screen off your list until the hour ends or you press **Resume**.
- **Other computers:** your other computers that run `screenleap remote-access`.

Each choice opens in the same tab, unless you're still using that tab for a handoff or question. If your agents run in [herdr](#see-your-agent-sessions-with-herdr), choosing a browser opens its agent session with the browser beside it. You don't need an account to see what waits on this computer, but you will need to sign in with `screenleap login`, before or after the install, to add the rest of your list on screenleap.com, such as your other computers. **Quit** hides the mark until your next login, and `screenleap menu uninstall` removes it.

## See your agent sessions with herdr

Browsers, questions, and screens work from any terminal. To also see and type into the agent sessions themselves, run your agents in [herdr](https://herdr.dev), a terminal workspace for coding agents. Install it on a Mac with Homebrew:

```bash
brew install herdr
```

Or on a Mac or Linux without Homebrew:

```bash
curl -fsSL https://herdr.dev/install.sh | sh
```

Or on Windows, then open a new terminal that isn't run as administrator:

```powershell
powershell -ExecutionPolicy Bypass -c "irm https://herdr.dev/install.ps1 | iex"
```

Then connect it to your agents, start it, and run each agent in one of its panes:

```bash
herdr integration install claude
herdr integration install codex
herdr
```

With herdr, you also get:

- **`screenleap view <session>`** opens an agent session in a tab, with its browser beside it. It's free and needs no account.
- **Your agent sessions on your phone.** With `screenleap remote-access` on the [$15 plan](#price), your Agents page on screenleap.com lists each session to read and type into, end-to-end encrypted. Link your phone once from the menu bar or taskbar icon.
- **An alert on your iPhone when an agent waits,** with `screenleap remote-access alert` run in the agent's pane.
- **The menu bar or taskbar icon lists your agent sessions,** and opens an agent's browser beside its session.

A session's page loads older lines when you scroll to the top. Claude Code's full-screen mode keeps no older lines in the terminal, so its sessions can't scroll back. To turn it off, run `/tui default` in Claude Code, then start a new session.

## On Linux

Everything above works on Linux, with these differences:

- **The taskbar icon needs an extension on GNOME,** AppIndicator, which Ubuntu includes. Elsewhere, `screenleap menu install` says how to add it.
- **A Wayland desktop asks once before it shares the screen,** so run `share screen` or `remote-access install` at the computer first. On GNOME, turn on Allow Remote Interaction, then choose Share. On KDE, choose Approve. On other Wayland desktops, log in to an X11 (Xorg) session if the screen shows black or can't be controlled.
- **GNOME on Wayland shows nothing while it's locked.** To reach that computer any time, turn off Automatic Screen Lock in GNOME's Settings, though anyone at the computer can then use it.
- **Remote access needs systemd.** `remote-access install` adds a systemd user service, which stops when you log out. Run `loginctl enable-linger` to keep it running and start it when the computer starts.
- **Linking a phone to your agent sessions with no taskbar icon** takes `screenleap remote-access pair`, which you run yourself in a terminal.
- **Over SSH, a question doesn't open by itself.** With no desktop, `screenleap ask` prints its link and opens nothing. Sign in with `screenleap login` to answer it from your phone.
- **Not as root.** Chrome won't start as root unless its sandbox is off. Run your agent as a normal user, or start Chrome yourself with `--no-sandbox` and attach with `screenleap open -cdp`.

## Why not Tailscale or Chrome Remote Desktop?

Screenleap does four things they can't:

- **It works with headless browsers.** They show only what's on a screen, and a headless browser has none. Running Chrome in a window instead puts it in your way, or takes up a screen another job needs, such as a Mac mini recording video.
- **It hands over only the agent's tab.** With them, whoever you let in gets your whole desktop. A Screenleap handoff shows that one tab and the sites you allow, and its link stops working once you're done. When you do want the whole screen, [`remote-access`](#open-the-whole-screen-from-anywhere) does that too, behind your Screenleap sign-in.
- **It tells you when your agent is stuck, and tells your agent when you're done.** Without that, a stuck headless job waits until you happen to check, and a long crawl may have to run again from the start. The link opens the right tab, and your Done or reply goes straight back to the agent.
- **It works on any phone, with nothing to install on it.** Any browser opens the link, with no VPN, app, or Google account, so you can also forward it to whoever has the 2FA device. You see only the agent's tab, sized to your screen, while they shrink your whole monitor onto the phone.

Claude in Chrome and the cloud browsers (Browserbase, Browser Use, Cloudflare) also hand a browser to a person, but only their own. Screenleap works with any agent that drives Chrome, and because it hands over the Chrome your agent already runs on your machine, it has your sign-ins.

**Screenleap can't hand over Firefox or Safari yet,** so it's not a fit if your agent uses one of them.

## Price

| | Free | From anywhere: $15 a month for all your computers |
|---|---|---|
| Link opens on this computer | ✓ no account needed | ✓ |
| Menu bar or taskbar icon with a count of what waits for you | ✓ no account needed | ✓ |
| Watch an agent's browser from anywhere, phone on cellular included | free account: 40 minutes a day | ✓ no limit |
| Do the step from anywhere: type, click, press Done | | ✓ |
| Questions and approvals that open anywhere (`ask`, signed in) | free account: 20 a month | ✓ no limit |
| Your agent sees a tab or screen you show it, from any computer (`request-view`) | | ✓ |
| This machine's whole screen from anywhere (`screenleap remote-access`) | free account: control one computer and watch the rest, 40 minutes a day | ✓ up to 10 computers |
| Alert with the link in Telegram, Slack, Discord, Teams, or a webhook | ✓ link opens only on this computer | ✓ opens on your phone |
| Done, or a reply in your own words, for the agent | ✓ | ✓ |
| Questions and approvals (`screenleap ask`) | ✓ | ✓ |

Links on this computer are free because they never touch Screenleap's servers. A link that opens anywhere has to go through them, and that relay is what the plan pays for.

**[Get the $15 plan](https://www.screenleap.com/upgrade/AGENTS)**, then run `screenleap login` on each computer your agents run on. Cancel any time on your [Subscription page](https://www.screenleap.com/subscription/cancel).

## How it works

The `screenleap` program attaches to the agent's Chrome over the Chrome DevTools Protocol (CDP), the way Playwright and Puppeteer control Chrome. It streams the tab with Chrome's own screencast and sends your taps and keys back as input events. Like any CDP tool, it has full control of that Chrome, the same access your agent already has. It works with anything that drives Chrome, and it streams a headless browser the same as one with a window. Because Chrome sends the pictures itself, there's no virtual display like Xvfb, and you don't need to give Screen Recording permission to share a browser. The agent waits on `screenleap wait` until you press Done or reply.

## What's open and what's closed

- **Open source (Apache-2.0):** the agent skills ([`skills`](skills)) and the npm installer ([`npm`](npm)), in this repo, so you can read what your agent is told to do and when.
- **Closed, signed program:** the `screenleap` program that shares the browser. It's closed because it uses Screenleap's screen-sharing engine and sign-in code, built over 15 years. On a Mac it's signed with Screenleap's Developer ID, so when you share the whole screen, macOS asks for Screen Recording on behalf of Screenleap, Inc. The Windows program is signed too.
- **Paid service:** the relay that makes a link work from anywhere.

The installer bundles the program in a package for each platform, with no download after install. To check the signature on a Mac:

```bash
codesign -dvv ~/.local/share/screenleap/bin/screenleap 2>&1 | grep Authority
```

It shows `Developer ID Application: ScreenLeap, Inc. (VZB935VS97)`. With no account, a share connects only to this computer. To check on a Mac or Linux, run this during one:

```bash
lsof -nP -i -a -c screenleap
```

## How the link stays private

- **You can share only the pages you name,** such as in a link you send a customer. `-allow-hosts github.com` shares only GitHub pages. On any other page you see "This page isn't part of the share", and your clicks and typing are dropped. The shared tab can't open another site until the share ends, so test a sign-in with it before you send the link.
- **On this computer,** the link carries a random secret and is served by the program itself on 127.0.0.1, so the screen and your typing never leave your machine.
- **From anywhere,** a link to take over the browser opens only for you. Either you're signed in to your Screenleap account, or you use a one-person link whose key sits after the `#`. That part of a link never reaches a server, a log, or a chat app's link preview, and the page removes it from the address once read. The skill tells the agent to send that link only in a private chat with you, never in a channel or group.
- **A question's link carries such a key too,** so anyone who has it can answer, and `-notify` posts it to your chat even when that's a channel. An ask's pictures pass through Screenleap's servers, which keep them only until the ask ends.
- **Links expire.** A handoff's link stops working when you press Done, answer, reply, or press Stop viewing, or at its time limit (an hour by default). A share you only watch ends a minute after you leave. A share you control also ends when the agent that started it stops. An ask ends once you answer or after a day.
- **The agent is told to stay out of the browser.** While you have control, the skill tells the agent not to act in the browser or read what you type, and never to put a password or code in its message.
- **Codes stay in the page.** Every box for the agent refuses a code, and the skill tells the agent never to type one from a reply, so you enter codes in the real page, where you see the site's address.

## Uninstall

```bash
screenleap uninstall
```

This asks first, then stops every Screenleap process. It removes remote access, the menu bar or taskbar icon, the agent skills and MCP tools, and the saved sign-in. It also removes your agent browsers' profiles, with the sites they're signed in to, and the `screenleap` command when npm or `screenleap.pkg` installed it. `-dry-run` lists what it would remove, and `-yes` skips the question. `npx screenleap@latest uninstall` does less. It removes only the command, the skills, and the MCP tools that setup installed, and leaves remote access running.

- **Homebrew:** run `brew uninstall screenleap` afterwards. Homebrew's copy stays until you do.
- **The Screenleap Remote app on a Mac:** run its own copy, then drag the app to the Trash:
  ```bash
  "/Applications/Screenleap Remote.app/Contents/MacOS/screenleap" uninstall
  ```
- **Screenleap Remote on Windows or Linux:** uninstall it as you would any app, which removes everything above too.
- **Only the menu bar or taskbar icon:** `screenleap menu uninstall`. **Only remote access:** `screenleap remote-access uninstall`.

## FAQ

**Can the agent see the password I type?** The agent drives that Chrome, so in principle it can read the page. The skill tells it to stay out of the browser while you have control, but nothing stops it. Use it with agents you'd already trust with that account.

**Is the relay end-to-end encrypted?** With `-e2e`, yes. Add it to a share or ask that opens anywhere, and its key sits after the `#` in the link, which browsers never send to a server. Screenleap's servers then pass on the page's pictures, the agent's message, and your clicks, typing, and answers without being able to read them. You still trust the viewer page Screenleap serves, as with any encryption in a browser. It's off by default because your Agents page on screenleap.com and the menu bar or taskbar icon on your other computers never get the key, so they can't show an encrypted share. Open the link the command prints instead. Without `-e2e`, a link that opens anywhere sends the screen and your clicks and keys over TLS through Screenleap's servers, which hold frames at most an hour to relay them and never save them. Links on this computer send nothing through those servers.

**Does it work with Chrome in a normal window?** Yes. `screenleap open -headed` starts one, and `screenleap open -cdp` joins any Chrome started with `--remote-debugging-port`.

**What if Screenleap's servers are down?** Links on this computer keep working. If you're signed in, they run on your last plan check for up to 3 days. If you're signed out, they need no account at all. `screenleap wait` returns a timeout or failure the agent can handle.

**Is this a CAPTCHA bypass?** No. A person solves it while the agent waits, the same as if they sat at the machine.

## Docs

- [The skill your agent follows](skills/screenleap/SKILL.md) and [what each error means](skills/screenleap/troubleshooting.md)
- `screenleap -h` for the commands, and `screenleap <command> -h` for each one's options and examples

## Support

[Open an issue](https://github.com/Screenleap/screenleap-agent/issues), or email support@screenleap.com.

License: the skill and installer are Apache-2.0 ([LICENSE](LICENSE)). The `screenleap` program is licensed under [Screenleap's terms](https://www.screenleap.com/terms).
