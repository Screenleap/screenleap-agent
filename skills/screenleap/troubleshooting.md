# screenleap errors and fixes

Commands exit 0 on success; `wait` exits 0 only for `done`. Anything else exits 2 and standard error says why.

## Starting the browser
- `could not find Chrome`: install Chrome or Chromium, or pass `-chrome <path>`.
- `a screenleap browser named "<name>" is already running`: use it, or `screenleap close -name <name>` if you started it.
- `chrome quit while starting. Another Chrome may be using the profile folder`: quit that Chrome or pass another `-profile`.
- `Running as root without --no-sandbox is not supported`: run the agent as a normal user, or start Chrome yourself with `--no-sandbox`, a `--remote-debugging-port` and a `--user-data-dir`, then `screenleap browser -cdp`.
- `Missing X server or $DISPLAY`: the computer has no screen; leave out `-headed`.
- `the browser stopped while starting` / `did not start within a minute`: read the lines printed; full log is `~/.config/screenleap/run/<name>.log`.
- Windows: run `screenleap browser -foreground` as a background job.
- A sign-in page says the browser isn't secure: try `-headed`, or attach to the agent's own Chrome with `-cdp`.
- The `-cdp` address does nothing: check `curl -s http://127.0.0.1:<port>/json/version`. Chrome 136+ ignores the port without its own `--user-data-dir`.

## The account
- `sharing needs a Screenleap account`: `SL_EMAIL`/`SL_PASSWD` weren't set when the browser started. Set them, `screenleap close`, start again.
- `screenleap sign-in failed for <email>`: wrong email or password; the user fixes them.
- `<email> can't share on the <plan> plan`: account disabled; use another.
- `free Screenleap accounts can share for 40 minutes a day ...` or result `daily-limit`: wait until tomorrow or upgrade (https://www.screenleap.com/agents/upgrade, TODO).
- `could not reach Screenleap to check the plan`: check the internet connection.
- `Screenleap refused to start a share for this account`: check the account can sign in at screenleap.com and isn't disabled.

## Sharing
- `no screenleap browser or view named "<name>" is running`: start one with the same `-name`.
- `a <kind> is already running at <link>` / `A share is already running`: `screenleap stop`, then start the new one.
- `this computer has no home, office, or Tailscale network address for -access network`: join a network or use `-access internet`.
- `-allow-hosts takes host names separated by commas`: hosts only, no scheme, path or port.
- Person can see but not type: someone else opened the link and took control; they open it again.
- "This link doesn't work anymore": the share ended or the link was cut when copied; start a new share.
- "This page isn't part of the share": the page's host is outside `-allow-hosts`; start a new share adding it.
- Person is sent to a Screenleap sign-in: they opened `viewerUrl`; they sign in as the account, or you send `viewerUrlWithToken` privately.
- `Only the Screenleap account that started this share can view it`: same fix.
- `open the viewer port`: another program holds `-port`; pick another or omit it.
- Choppy video: `-optimize video`.

## Waiting
- `nothing to wait for`: no share running (or it failed to start, or the link post failed). Start one.
- `it ended without Done: <result>`: see the results table in SKILL.md.

## Messaging (`SL_NOTIFY`)
Set up with the user: make a webhook for a chat only they read, save it as `SL_NOTIFY` where the agent's shell picks it up (restart the agent), turn on notifications for every message, test with a watch-only `screenleap share -json` then `screenleap stop`.
- Slack: api.slack.com/apps, Incoming Webhooks, private channel. Discord: channel Integrations > Webhooks. Teams: Workflows app, "Post to a channel when a webhook request is received". Telegram: @BotFather `/newbot`, message the bot, read `chat.id` from `https://api.telegram.org/bot<token>/getUpdates`; address is `https://api.telegram.org/bot<token>/sendMessage?chat_id=<id>`.
- `could not send the link to <app>, so the share ended: <reason>`: `HTTP 4xx` means the webhook is wrong or deleted (make a new one); a connection error means the app can't be reached. Reach the person another way.
- `-notify takes an https:// webhook address` / `a Telegram -notify address looks like ...`: `SL_NOTIFY` is incomplete; recopy it.
- `the running screenleap process is older than this command, so it didn't post the link`: run the `close` it names, start the browser again.
- `-notify posts only when a share starts`: `screenleap stop`, start the share again.
- `notified` shown but nothing arrived: check the chat's notification settings.
- A leftover `SL_` variable changes defaults: list names with `env | grep ^SL_ | cut -d= -f1`.
