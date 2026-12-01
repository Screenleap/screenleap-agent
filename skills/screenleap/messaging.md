# Send the Screenleap link through a messaging app

When `SL_NOTIFY` holds a webhook, `share` and `view` post the link to it once, as they start. A webhook is an address a messaging app gives out for posting into one chat. Anyone who has it can post there, so treat it like a password.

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
   screenleap share
   screenleap stop
   ```

## Where to get a webhook

- **Slack.** At api.slack.com/apps, create an app from scratch in their workspace, turn on Incoming Webhooks, and add a webhook for a private channel only they are in. It looks like `https://hooks.slack.com/services/...`.
- **Discord.** In a private channel's settings, open Integrations, then Webhooks, then New Webhook, and press Copy Webhook URL. It looks like `https://discord.com/api/webhooks/...`.
- **Microsoft Teams.** In the Workflows app, use the template "Post to a channel when a webhook request is received" and copy its address. It is on `logic.azure.com` or `powerplatform.com`. The older Office 365 connector webhooks no longer work.
- **Telegram.** Message @BotFather, send `/newbot`, and copy the token it gives. Send the new bot any message, open `https://api.telegram.org/bot<token>/getUpdates` in a browser, and copy `chat.id`. The webhook is `https://api.telegram.org/bot<token>/sendMessage?chat_id=<id>`.
- **Google Chat, Mattermost, or Rocket.Chat.** Their incoming webhooks work as they are.
- **WhatsApp, SMS, or email.** These have no plain webhook. Make a Zapier, Make, or n8n flow that starts with a webhook trigger and sends its `text` field on to that app, and use the trigger's address.

Any other `https` address gets a JSON post with `text` (the whole message), `url`, `message`, and `expiresAt`.

## What the person gets

```
Sign in to GitHub, then press Done
https://www.screenleap.com/123456789
From build-server. Ends in 15 minutes.
```

The first line is the share's `-message`, or a plain request for help when it has none. A `network` share lists each of its links, and a `local` or `network` share says it opens only on that computer or its network. A share with no time limit leaves out "Ends in". The CLI turns off link previews and mentions, so the app doesn't fetch the link and the post can't ping the whole channel.

## When it goes wrong

- **`could not send the link to <app>, so the share ended: <reason>`.** The share is over, and `wait` says `nothing to wait for`. An `HTTP 4xx` reason means the app refused the post, because the webhook was deleted or mistyped or the chat is gone, so the user makes a new one. A certificate or connection error means the app couldn't be reached. Reach the person another way meanwhile.
- **`SL_NOTIFY takes an https:// webhook address, ...`, or `a Telegram SL_NOTIFY address looks like ...`.** `SL_NOTIFY` holds part of an address. Ask the user to copy the whole one again.
- **The person had to sign in to Screenleap from the post.** Only a Telegram chat with one person gets `viewerUrlWithToken`, which needs no sign-in. Slack, Discord, Teams, other webhooks, and Telegram groups get `viewerUrl`, since everyone there could open it.
- **`the running screenleap process is older than this command, so it didn't post the link, ...`.** An older version of the browser is still running. Run the `disconnect` command it gives, then start the browser again.
- **The JSON shows `notified`, but no message arrived.** The post reached the app. Ask the user to check that chat and its notification settings.
- **`SL_NOTIFY posts only when a share starts, so it didn't post this link.`** A share was already running. Run `screenleap stop`, then start the share again to post a fresh link.
