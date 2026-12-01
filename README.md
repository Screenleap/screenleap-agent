# Screenleap for agents

**Your agent got stuck at a sign-in or CAPTCHA while you were away. It sends you a link. You tap it on your phone,
fix the page, press Done, and the agent carries on.**

Works with Claude Code, Codex, OpenClaw, or anything that drives Chrome (Playwright, Puppeteer, Chrome DevTools MCP).
Nothing to install on the phone or laptop that opens the link.

**[Watch the 50-second demo](demo.mp4):** Claude Code hits a one-time code, sends a link, the code is typed on a
phone, Done is pressed, and the agent carries on.
<!-- TODO before launch: re-record on production once it's deployed (this take runs on stage and shows a "Staging" label),
and upload it through GitHub's editor so it plays inline. -->

## Install (one command)

```bash
npm install -g screenleap && screenleap install-skill
```

The first part installs the `screenleap` program for macOS or Linux. The second adds the Screenleap skill to every
agent it finds on this computer (Claude Code, Codex, OpenClaw), so they know when and how to ask you for help.
Needs Node 16+ and Chrome or Chromium.

## Start in 2 minutes

1. **Install** as above.
2. **Ask your agent to do something behind a sign-in**, such as "open my GitHub notifications and summarize them".
   When it hits the sign-in page, it runs:
   ```bash
   screenleap share -remote-control -allow-hosts github.com -message "Sign in to GitHub, then press Done"
   ```
   and gives you a link.
3. **Open the link.** You see the agent's browser and control it, like Screen Sharing. Sign in, then press **Done**.
4. **The agent carries on** the moment you press Done, or stops cleanly if you press **Can't do it**.

Want to try it by hand first?

```bash
screenleap browser -url https://github.com/login     # starts a Chrome the agent can drive
screenleap share -remote-control -open               # opens the link right here
screenleap wait                                      # prints done or failed when you press a button
```

## Two ways people use it

**At your desk.** Your agents run their browsers headless, out of your way. When one needs you, a link opens on this
computer. Fix the page, press Done, and go back to what you were doing. No hunting for which window is which agent's.

**Away from your desk.** Your agent runs all night on a Mac mini or a server. It hits a CAPTCHA at 2 a.m. Instead of
finding out in the morning that nothing happened, you get the link on your phone (Telegram, Slack, Discord, Teams, or
any webhook), tap it, solve it, press Done. Herdr tells you your agent is blocked. Screenleap lets you unstick it from
anywhere.

## Price

| | Free | From anywhere: $15 a month per machine |
|---|---|---|
| Link opens on this computer | ✓ | ✓ |
| Link opens on your own network (home, office, Tailscale) | ✓ | ✓ |
| Link opens anywhere, phone on cellular included | | ✓ |
| Phone alert with the link (Telegram, Slack, Discord, Teams, webhook) | ✓ | ✓ |
| Done and Can't do it for the agent | ✓ | ✓ |

Free links never pass through Screenleap's servers. A link that works from anywhere is relayed through them, and that
relay is what the plan pays for. <!-- TODO(prep 5): link to the checkout page. TODO(prep 4): confirm the free tier's
limits match the code. -->

## What's open and what's closed

- **Open source (Apache-2.0):** the agent skill ([`skills/screenleap`](skills/screenleap)) and the npm installer
  ([`npm`](npm)), in this repo. Read exactly what your agent is told to do and when.
- **Closed, signed program:** the `screenleap` program that shares the browser. It uses Screenleap's screen-sharing
  engine and sign-in code, built over 15 years of screen sharing. On a Mac it's signed with Screenleap's Developer
  ID, so macOS asks for Screen Recording on behalf of Screenleap, Inc.
- **Paid service:** the relay that makes a link work from anywhere.

## How the link stays private

- **Only the pages you name.** `-allow-hosts github.com` shares only GitHub pages. On any other page the person sees
  "This page isn't part of the share", and their clicks and typing are dropped. The shared tab can't open another
  site until the share ends.
- **On this computer or your network,** the link carries a random secret, is served by the program itself, and the
  screen and your typing never leave your machine or network. Network links refuse requests from public internet
  addresses. Use Tailscale on shared Wi-Fi, since network links are plain HTTP.
- **From anywhere,** the link opens only for you: signed in to your Screenleap account, or through a one-person link
  whose key sits after the `#`, which never reaches a server, a log, or a chat app's link preview, and which the page
  removes from the address once read. The skill sends that link only in a private chat with you, never to a channel
  or group.
- **It ends.** A share ends when you press Done or Can't do it, when you've been gone 5 minutes, or at its time limit
  (15 minutes unless the agent sets longer). The link stops working then.
- **The agent keeps its hands off.** While you have control, the skill tells the agent not to act in the browser or
  read what you type, and never to put a password or code in its message.

## Docs

- [The skill your agent follows](skills/screenleap/SKILL.md) and [what each error means](skills/screenleap/troubleshooting.md)
- `screenleap <command> -h` for every option

## Questions

Open an issue, or email agents@screenleap.com. <!-- TODO: confirm this address exists before launch. -->

License: the skill and installer are Apache-2.0 ([LICENSE](LICENSE)). The `screenleap` program is licensed under
[Screenleap's terms](https://www.screenleap.com/terms).
