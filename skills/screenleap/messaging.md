# Send the Screenleap link through a messaging app

When `SL_NOTIFY` holds a webhook, `share`, `request-view`, and `ask` with `-notify` post the link to it once, as they start, and nothing posts without `-notify`. Add `-wait` to also wait for the person in the same command. A webhook is an address a messaging app gives out for posting into one chat. Anyone who has it can post there, so treat it like a password.

## Reach a person away from this screen

A person away from this computer needs an account signed in on a paid plan, so the share's JSON shows `"access":"remote"`. Send the link yourself, or post it with `-notify`:
```bash
screenleap share -control -allow-hosts github.com -timeout 1h -message "Sign in to GitHub, then press Done" -json   # then send the link yourself
screenleap wait
screenleap share -control -allow-hosts github.com -timeout 1h -message "Sign in to GitHub, then press Done" -notify -wait -json   # or post it, then wait
```
- **Give them time.** A person reading a message may take a while, so pass a longer `-timeout`, such as `1h`.
- **Write a message that stands alone.** In your own message, say what to do, give the link, and say when it ends. Name the site, such as "Sign in to GitHub", not just "help me". With `-notify`, `-message` is the post's first line, so write it the same way.
- **Check that it went out.** The share's JSON shows `"notified":"slack"` or the like once the CLI posted. If `share` fails with `could not send the link to <app>, so the share ended`, reach the person another way, or fix the webhook (below).
- **Remind or resend.** `viewers` in `screenleap status` rises above 0 once someone opens the link, though a link checker in an email or chat app counts too, and a local share's own tab counts from the start. If it stays at 0, remind them through your own tool. `-notify` posts once per share, so after `timeout` or `left`, start a new share to send a new link.
- **A sleep keeps the link.** A remote ask keeps its link while this computer sleeps, up to its `-timeout`. A remote share keeps its link while this computer sleeps or goes offline for up to a day, or 5 minutes on a plan with a daily limit. Past that, it moves to a new link, and `wait` keeps waiting. `-notify` posts the new link. If you sent the link yourself, check `viewerUrlWithToken` in `screenleap status` when you resume, and send the person the new one if it changed.
- **Close the loop.** After `wait` returns, tell the person how it went through the same tool, such as "Signed in, thanks." A webhook can't do this, since the CLI posts only when the share starts.

## Set it up with the user

The user does these steps in their app. Pick the app they read on their phone.
1. **Make a webhook** for a chat only they read, from the list below.
2. **Save it** where your shell picks it up, such as a line in their shell profile:
   ```bash
   export SL_NOTIFY='<webhook>'
   ```
3. **Turn on notifications for every message** in that chat. A webhook post mentions no one, and Slack and Discord often notify only for mentions.
4. **Test it.** With a browser running, start a watch-only share, ask the user whether the message arrived, then end it. If the first line prints nothing, ask the user to restart you so you see the new setting. The JSON shows `"notified"` with the app's name when the post went out.
   ```bash
   test -n "$SL_NOTIFY" && echo "messaging set"
   screenleap share -notify -json
   screenleap stop
   ```

## Where to get a webhook

- **Slack.** At api.slack.com/apps, create an app from scratch in their workspace, turn on Incoming Webhooks, and add a webhook for a private channel only they are in. It looks like `https://hooks.slack.com/services/...`.
- **Discord.** In a private channel's settings, open Integrations, then Webhooks, then New Webhook, and press Copy Webhook URL. It looks like `https://discord.com/api/webhooks/...`.
- **Microsoft Teams.** In the Workflows app, use the template "Post to a channel when a webhook request is received" and copy its address. It is on `logic.azure.com` or `powerplatform.com`. The older Office 365 connector webhooks no longer work.
- **Telegram.** Message @BotFather, send `/newbot`, and copy the token it gives. Send the new bot any message, open `https://api.telegram.org/bot<token>/getUpdates` in a browser, and copy `chat.id`. The webhook is `https://api.telegram.org/bot<token>/sendMessage?chat_id=<id>`.
- **Google Chat, Mattermost, or Rocket.Chat.** Their incoming webhooks work as they are.
- **WhatsApp, SMS, or email.** These have no plain webhook. Make a Zapier, Make, or n8n flow that starts with a webhook trigger and sends its `text` field on to that app, and use the trigger's address.

Any other `https` address gets a JSON post with `text` (the whole message), `url`, `message`, and, with `-timeout`, `expiresAt`.

## What the person gets

```
Sign in to GitHub, then press Done
https://www.screenleap.com/123456789
```

The first line is the share's `-message`, or a plain request for help when it has none. A `local` share adds that it opens only on the agent's computer. The CLI turns off link previews and mentions, so the app doesn't fetch the link and the post can't ping the whole channel.

## When it goes wrong

- **`could not send the link to <app>, so the share ended: <reason>`.** The share is over, and `wait` says `nothing to wait for`. An `HTTP 4xx` reason means the app refused the post, because the webhook was deleted or mistyped or the chat is gone, so the user makes a new one. A certificate or connection error means the app couldn't be reached. Reach the person another way meanwhile.
- **`SL_NOTIFY takes an https:// webhook address, ...`, or `a Telegram SL_NOTIFY address looks like ...`.** `SL_NOTIFY` holds part of an address. Ask the user to copy the whole one again.
- **`-notify posted nothing, since SL_NOTIFY isn't set.`** Walk the user through the setup above, and meanwhile send the link yourself.
- **`-notify takes no value, ...`, or `the page given is a chat webhook address, ...`.** A webhook address went after `-notify` or in place of the page. Put it in `SL_NOTIFY` instead, and give `-notify` alone.
- **The person had to sign in to Screenleap from the post.** Only a Telegram chat with one person gets `viewerUrlWithToken`, which needs no sign-in. Slack, Discord, Teams, other webhooks, and Telegram groups get `viewerUrl`, since everyone there could open it.
- **`the running screenleap process is older than this command, so it didn't post the link, ...`.** An older version of the browser is still running. Run the `stop` command it gives, then start the share again.
- **The JSON shows `notified`, but no message arrived.** The post reached the app. Ask the user to check that chat and its notification settings.
- **`-notify didn't post, since the share was already running.`** Start the share again with `-force` to post a new link.
