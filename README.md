# Screenleap for agents

[![npm](https://img.shields.io/npm/v/screenleap)](https://www.npmjs.com/package/screenleap) ![macOS | Linux](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-lightgrey) [![Skill and installer: Apache-2.0](https://img.shields.io/badge/skill%20%26%20installer-Apache--2.0-blue)](LICENSE)

[Install](#install) · [Try it](#try-it-on-your-computer) · [On your phone](#get-the-link-on-your-phone) · [Price](#price) · [Why not Tailscale or Chrome Remote Desktop?](#why-not-tailscale-or-chrome-remote-desktop) · [Privacy](#how-the-link-stays-private) · [FAQ](#faq)

**Screenleap lets your AI agent hand you its browser so you can unblock it from anywhere.** Your agents can run their browsers headless, so they stay out of your way while you work. When one hits a sign-in, a 2FA code, or anything else it needs you for, it sends you a link. Open it at your desk or on your phone to see the agent's browser and help it get unstuck. Press Done, and the agent carries on.

You can also open an agent's browser yourself any time. `screenleap list` shows each one by name, and `screenleap share -id <name> -control` opens it for you to watch or take over.

Free, with no account, at the computer your agent runs on. [$15 a month](#price) to take over from anywhere else, such as your phone.

When your agent only needs a decision, such as which account to use or whether to send a draft, it asks you a question instead, and you answer on your phone or this computer.

Works with Claude Code, Codex, OpenClaw, or anything that drives Chrome (Playwright, Puppeteer, Chrome DevTools MCP). The phone or laptop that opens the link needs nothing installed.

[![Claude Code hits a sign-in code, sends a link, the code is typed on a phone, Done is pressed, and the agent carries on](https://screenleap.github.io/screenleap-agent/preview.gif)](https://screenleap.github.io/screenleap-agent/demo.mp4)

**[Watch the 36-second demo](https://screenleap.github.io/screenleap-agent/demo.mp4)**, recorded from a real Claude Code run.

## Install

```bash
npx screenleap@latest setup
```

This installs the `screenleap` command on macOS or Linux. It also adds the Screenleap skill to each agent it finds on this computer (Claude Code, Codex, OpenClaw), so they know when to ask you for help and how. Run it again to update, or run `npx screenleap uninstall` to remove it.

Try it now, with no account. This opens GitHub's sign-in page in a tab you control, and prints `done` when you press Done:

```bash
screenleap share https://github.com/login -control -allow-hosts github.com -message "Sign in to GitHub, then press Done"
```

Close that Chrome with `screenleap disconnect` when you're done. More to try is under [Try it on your computer](#try-it-on-your-computer).

Requirements:

- macOS or Linux, on x64 or arm64. Windows isn't supported yet.
- Node 16 or later, only for the installer.
- Chrome or Chromium.

To open your agent's browser from your phone or anywhere else, get the [$15 plan](#price), then sign in once on this machine:

```bash
screenleap login
```

## Start in 2 minutes

1. **Install** as above.
2. **Ask your agent to do something behind a sign-in**, such as "open my GitHub notifications and summarize them". When it reaches the sign-in page, it runs
   ```bash
   screenleap share -control -allow-hosts github.com -message "Sign in to GitHub, then press Done"
   ```
   and the link opens in your browser.
3. **Take over.** You see the agent's browser and control it, as with Screen Sharing. Sign in, then press **Done**.
4. **The agent carries on** as soon as you press Done. If you can't, or it should do something else, say so in the reply box, and the agent gets your words.

## Try it on your computer

Each of these runs with no account. The link opens in a new tab here, and the command prints what you did, as your agent would see it. You don't have to sign in to anything. Look around, type if you like, then press **Done** or send a reply. A question has no Done: pick an answer and press **Answer**.

**Your agent reached GitHub's sign-in page.** This starts a headless Chrome on that page and hands it to you:

```bash
screenleap share https://github.com/login -control -allow-hosts github.com -message "Sign in to GitHub, then press Done"
```

```console
Started a browser named "default" for this share, at ws://127.0.0.1:54042/devtools/browser/… It keeps running until: screenleap disconnect -id default
http://127.0.0.1:54045/?t=…
Waiting for the share to end, which screenleap wait -id default also reports.
done
```

It prints `done`, or `reply` and your words, such as "I don't have my phone for the code". Add `-until-url '^https://github\.com/?$'` and it ends by itself once you're signed in.

**Your agent needs you to sign in to LinkedIn.** Same thing, another site:

```bash
screenleap share https://www.linkedin.com/login -control -allow-hosts linkedin.com -message "Sign in to LinkedIn, then press Done"
```

**Your script already runs its own Chrome.** Attach to it instead of starting one. This starts a headless Chrome the way an agent would, then hands it over:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --remote-debugging-port=9222 --user-data-dir=/tmp/agent-chrome https://www.linkedin.com/login &
screenleap connect -cdp http://127.0.0.1:9222 -id mine
screenleap share -id mine -control -message "Sign in to LinkedIn, then press Done"
```

On Linux, run `google-chrome` in place of the Chrome path, here and below.

**Your Playwright script hits a sign-in.** It drives the browser that `screenleap connect` starts, and hands it to you only when it lands on the sign-in page:

```python
import json, subprocess
from playwright.sync_api import sync_playwright

cdp = json.loads(subprocess.run(["screenleap", "connect", "-id", "pw", "-json"],
                                capture_output=True, text=True, check=True).stdout)["cdpUrl"]
with sync_playwright() as p:
    page = p.chromium.connect_over_cdp(cdp).contexts[0].pages[0]
    page.goto("https://github.com/notifications")
    if "/login" in page.url:
        r = subprocess.run(["screenleap", "share", "-id", "pw", "-control", "-allow-hosts", "github.com",
                            "-message", "Sign in to GitHub, then press Done"], capture_output=True, text=True)
        print("You said:", r.stdout.strip().splitlines()[-1])
```

**Your agent only needs a decision.** It asks, and you pick an answer and press **Answer**:

```bash
screenleap ask -message "Which account should I use for GitHub?" -choice work,personal
```

It prints `answered` and `work`. To approve something the agent saw, add a picture of it. This takes a screenshot of a pull request with headless Chrome, then asks:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir=/tmp/agent-chrome-shot --window-size=1280,800 --screenshot=pr.png https://github.com/cli/cli/pull/1
screenleap ask -message "Merge this pull request?" -image pr.png -approve
```

**Your agent has several questions.** Give them in the shape of Claude Code's AskUserQuestion, and you answer them all on one page:

```bash
cat > questions.json <<'EOF'
{"questions": [
  {"question": "Which Stripe account should I use?", "header": "Account", "multiSelect": false,
   "options": [{"label": "Test mode", "description": "No real charges"}, {"label": "Live", "description": "Real charges"}]},
  {"question": "Which webhooks should I add?", "header": "Webhooks", "multiSelect": true,
   "options": [{"label": "checkout.session.completed", "description": ""}, {"label": "invoice.paid", "description": ""}]}
]}
EOF
screenleap ask -message "Setting up Stripe for the new app" -questions questions.json
```

To get any of these on your phone instead, add `-remote -notify`, as the next section shows.

Each share leaves its Chrome running for the next one. When you're done, close the ones screenleap started with `screenleap disconnect` and `screenleap disconnect -id pw`, and the one you started yourself with `kill %1`.

## Get the link on your phone

Your agent runs on a Mac mini or a server, gets stuck at 2 a.m., and your phone gets a notification with a link. Two flags do it:

- **`-remote`** makes a link that opens anywhere, your phone on cellular included. It needs the [$15 plan](#price).
- **`-notify`** posts that link to your Telegram, Slack, Discord, or Teams chat, then waits for you, as a link on this computer does.

**Set it up once** on the machine your agent runs on:

1. Sign in, so `-remote` links work:
   ```bash
   screenleap login
   ```
2. Make a webhook for a chat only you read. Telegram is the quickest, and a private Telegram chat gets a link that opens with no Screenleap sign-in. Message [@BotFather](https://t.me/BotFather), send `/newbot`, and copy the token. Send your new bot any message, then open `https://api.telegram.org/bot<token>/getUpdates` and copy `chat.id`. For Slack, Discord, or Teams, see [where to get a webhook](skills/screenleap/messaging.md#where-to-get-a-webhook).
3. Save it where your agent's shell picks it up, such as your `~/.zshrc` or `~/.bashrc`:
   ```bash
   export SL_NOTIFY='https://api.telegram.org/bot<token>/sendMessage?chat_id=<chat id>'
   ```
   Anyone with that address can post to your chat, so keep it like a password.

### Hand over the browser from your phone

**Your agent hits GitHub's sign-in while you're out.** It posts the link to your phone and waits up to an hour:

```bash
screenleap share https://github.com/login -remote -control -notify -allow-hosts github.com -timeout 1h -message "Sign in to GitHub, then press Done"
```

Your phone gets:

```text
Sign in to GitHub, then press Done
https://www.screenleap.com/610064239#t=…
From mac-mini. Ends in 1 hour.
```

Tap it, sign in, press **Done**, and the command prints `done`. If you can't, say why in the reply box, and it prints `reply` and your words.

**No chat app? Your agent sends the link itself.** Without `-notify`, a `-remote` share prints two links and returns at once, so the agent can send the second one in its own private chat with you, then wait:

```bash
screenleap share https://github.com/login -remote -control -allow-hosts github.com -message "Sign in to GitHub, then press Done"
screenleap wait
```

```console
Started a browser named "default" for this share, at ws://127.0.0.1:62242/devtools/browser/… It keeps running until: screenleap disconnect -id default
https://www.screenleap.com/610064239
https://www.screenleap.com/610064239#t=…
The second link opens without a Screenleap sign-in. Send it only in a private chat with the person.
```

The first link opens only when you're signed in to Screenleap, so it's the one to use anywhere others might see it. Add `-json` to read the links, `viewerUrl` and `viewerUrlWithToken`, from a script.

### Answer your agent's questions on your phone

Most of the time the agent doesn't need the page, only a decision. `screenleap ask -remote -notify` posts the question to your chat, and you answer on your phone. Pick a choice and press **Answer**, adding a note if you like. Or skip the choices, type in the box, and press **Send**, such as to say why you can't. The command waits, then prints `answered` and your answer.

**Pick one of a few choices:**

```bash
screenleap ask -remote -notify -message "Which account should I use for GitHub?" -choice work,personal
```

```console
answered
work
```

**Answer in your own words.** With no choices, you type your answer in the box and press **Send**:

```bash
screenleap ask -remote -notify -message "What should I name the new repo?"
```

```console
answered
agent-tools
```

**Approve what the agent is about to do.** Send a picture of it, such as a screenshot of the pull request. You pick **Approve** or **Reject**, then press the button under them, which takes the name of your pick:

```bash
screenleap ask -remote -notify -message "Merge this pull request?" -image pr.png -approve
```

```console
answered
Approve
```

If you type a note and press **Send** without picking, such as "Not yet, the tests are still running", it prints `answered` and your words, so the agent knows why.

**Several questions at once.** Use the same `questions.json` as [above](#try-it-on-your-computer), in the shape of Claude Code's AskUserQuestion, and answer them all on one page:

```bash
screenleap ask -remote -notify -message "Setting up Stripe for the new app" -questions questions.json
```

```console
answered
Which Stripe account should I use?: Test mode
Which webhooks should I add?: checkout.session.completed, invoice.paid
```

**Look at the live page before you answer.** Give the same choices to `share` instead, and you see the agent's browser beside the question, so you can check or fix the order first:

```bash
screenleap share -remote -notify -message "Is this the order to place?" -approve
```

**From a script, add `-json`:**

```bash
screenleap ask -remote -notify -message "Which account should I use for GitHub?" -choice work,personal -json
```

```console
{"result":"answered","choice":"work"}
```

A reply comes back as `"reply"`, and several questions as `"answers"`, keyed by question. A question stays open for a day, so you can answer it in the morning, but it closes if the agent that asked stops first.

**No chat app? Your agent sends the question itself.** Without `-notify`, a `-remote` ask prints its links and a name, and returns at once. The agent sends you the second link in its own private chat with you, then waits for your answer:

```bash
screenleap ask -remote -message "Which account should I use for GitHub?" -choice work,personal
screenleap wait -id ask-3f9a2c
```

```console
https://www.screenleap.com/640468162
https://www.screenleap.com/640468162#t=…
The second link opens without a Screenleap sign-in. Send it only in a private chat with the person.
Asked as ask-3f9a2c. Get the answer with: screenleap wait -id ask-3f9a2c
answered
work
```

A `-remote` link keeps working while the agent's machine sleeps or drops offline for up to a day. If it can't, a fresh link replaces it, `-notify` posts it again, and the agent keeps waiting.

## How people use it

**At your desk.** Your agents run their browsers headless, out of your way. When one needs you, its link opens on this computer, so you never hunt for which window belongs to which agent. Sign in or type the code, press Done, and go back to what you were doing. `screenleap list` shows every agent's browser and share with its link, on this machine and, while you're signed in, on your other machines too.

**Away from your desk.** Your agent runs all night on a Mac mini or a server. At 2 a.m. it hits a "verify it's you" page. Instead of finding out in the morning that nothing happened, you get the link on your phone (Telegram, Slack, Discord, Teams, or any webhook), tap it, enter the code, and press Done. Everything waiting for you also shows under Needs you on screenleap.com/browsers, oldest first.

**A question instead of a page.** When the agent only needs a decision, it runs `screenleap ask`, and you pick a choice, approve a picture or draft, or answer several questions at once, with a note if you like. When you need to see the page to decide, such as "Is this the order to place?", it asks beside the live page, so you can check or fix it first.

## Why not Tailscale or Chrome Remote Desktop?

They work, and they give you the whole desktop. Screenleap gives you the one thing that's stuck:

- **It tells you which browser.** The agent sends the link when it's stuck, so you don't hunt through windows.
- **It fits a phone.** The link opens on just that tab, sized to your screen, not a 5K desktop on 6 inches.
- **It tells the agent you're done.** Done, or your reply, goes straight back to the agent, and it carries on.
- **Nothing to set up on the phone.** Any browser opens the link, with no VPN, app, or Google account, and you can forward it to whoever has the 2FA device.

Claude in Chrome and the cloud browsers (Browserbase, Browser Use, Cloudflare) also hand a browser to a person, but only their own. Screenleap hands over the Chrome your agent already runs on your machine, with your sign-ins, for any agent that drives Chrome.

**Not a fit yet** if you need Windows, Firefox, or Safari.

## Price

| | Free | From anywhere: $15 a month per machine |
|---|---|---|
| Link opens on this computer | ✓ no account needed | ✓ |
| Link opens anywhere, phone on cellular included | | ✓ no limit |
| This machine's whole screen from anywhere (`screenleap service`) | | ✓ |
| Alert with the link in Telegram, Slack, Discord, Teams, or a webhook | ✓ link opens only on this computer | ✓ opens on your phone |
| Done, or a reply in your own words, for the agent | ✓ | ✓ |
| Questions and approvals (`screenleap ask`) | ✓ | ✓ |

Free links never touch Screenleap's servers. A link that opens anywhere goes through them, and that relay is what the plan pays for.

**[Get the $15 plan](https://www.screenleap.com/upgrade/AGENTS)**, then run `screenleap login` on the machine it covers. Cancel any time on your [Subscription page](https://www.screenleap.com/subscription/cancel).

## The whole screen, when you want it

With the [$15 plan](#price), `screenleap service install` keeps this machine's whole screen in your list on screenleap.com. Open it from your phone and use the Mac's real mouse and keyboard, even when no agent asked. On Linux you can watch it. Nothing is sent until someone opens it, and the Mac shows a notification when a session starts. The screen's link controls the whole machine with no sign-in until the service restarts, so treat it like an SSH key. `-allow-apps` limits control to the apps you name, and running `screenleap service install` again turns off a link that got out.

## What's open and what's closed

- **Open source (Apache-2.0):** the agent skill ([`skills/screenleap`](skills/screenleap)) and the npm installer ([`npm`](npm)), in this repo, so you can read exactly what your agent is told to do and when.
- **Closed, signed program:** the `screenleap` program that shares the browser. It uses Screenleap's screen-sharing engine and sign-in code, built over 15 years. On a Mac it's signed with Screenleap's Developer ID, so macOS asks for Screen Recording on behalf of Screenleap, Inc.
- **Paid service:** the relay that makes a link work from anywhere.

The installer bundles the program in a package for each platform, with no download after install. To check the signature on a Mac:

```bash
codesign -dvv ~/.local/share/screenleap/bin/screenleap 2>&1 | grep Authority
```

It shows `Developer ID Application: ScreenLeap, Inc. (VZB935VS97)`.

## How the link stays private

- **Only the pages you name.** `-allow-hosts github.com` shares only GitHub pages. On any other page you see "This page isn't part of the share", and your clicks and typing are dropped. The shared tab can't open another site until the share ends.
- **On this computer,** the link carries a random secret and is served by the program itself on 127.0.0.1, so the screen and your typing never leave your machine.
- **From anywhere,** the link opens only for you. Either you're signed in to your Screenleap account, or you use a one-person link whose key sits after the `#`. That part of a link never reaches a server, a log, or a chat app's link preview, and the page removes it from the address once read. The skill tells the agent to send that link only in a private chat with you, never in a channel or group. An ask's pictures pass through Screenleap's servers, which keep them only until the ask ends.
- **Links expire.** A share ends when you press Done, answer, or send a reply, when you've been gone 5 minutes, or at its time limit (15 minutes unless the agent sets a longer one), and its link stops working. An ask ends once you answer, when the agent that asked stops, or at its time limit (a day unless the agent sets another).
- **The agent keeps its hands off.** While you have control, the skill tells the agent not to act in the browser or read what you type, and never to put a password or code in its message.
- **Codes stay in the page.** Every box for the agent turns away a code, and the skill tells the agent never to type one from a reply, so you enter codes in the real page, where you see the site's address.
- **Your steps stay on this computer.** When you finish a handoff, the program keeps a record of the steps you took. It never saves what you type into a password or code field, and `screenleap handoffs list` shows what it kept.

## FAQ

**Can the agent see the password I type?** The agent drives that Chrome, so in principle it can read the page. The skill tells it to keep its hands off while you have control, but that's an instruction, not a sandbox. Use it with agents you'd already trust with that account.

**Is the relay end-to-end encrypted?** No. A link that opens anywhere sends the screen and your clicks and keys over TLS through Screenleap's servers, which hold frames at most an hour to relay them and never save them. When that's not OK, use the link on the computer itself, which never leaves it.

**What if Screenleap's servers are down?** Links on this computer keep working. If you're signed in, they run on your last plan check for up to 3 days. If you're signed out, they need no account at all. `screenleap wait` returns a timeout or failure the agent can handle.

**Is this a CAPTCHA bypass?** No. A person solves it while the agent waits, the same as if they sat at the machine.

## Docs

- [The skill your agent follows](skills/screenleap/SKILL.md) and [what each error means](skills/screenleap/troubleshooting.md)
- `screenleap <command> -h` for every option

## Support

Open an issue, or email support@screenleap.com.

License: the skill and installer are Apache-2.0 ([LICENSE](LICENSE)). The `screenleap` program is licensed under [Screenleap's terms](https://www.screenleap.com/terms).
