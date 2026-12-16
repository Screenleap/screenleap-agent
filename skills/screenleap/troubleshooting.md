# screenleap errors and fixes

Find the error's text below. Errors about messaging apps are in [messaging.md](messaging.md).
- **Exit 0.** The command worked. `wait`, or a `share` or `ask` with `-wait`, exits 0 only for `done` and `answered`.
- **Exit 2.** Anything else, and standard error says why. After a result line, exit 2 is the person's answer, such as `reply`, not a failed start.
- **Exit 130 or 143.** Ctrl-C or SIGTERM stopped the command, with nothing printed.

## Options and names

- **`Couldn't add the screenleap MCP server for <agent>`**, from `setup`. Tell the user the line, which ends with the command that adds it by hand, and that the tools show up in the session started after it.
- **`flag provided but not defined: -<name>`.** The command has no such option. Run the `-h` command the message gives. The account, webhook, and Chrome path come from `SL_EMAIL`, `SL_PASSWD`, `SL_NOTIFY`, and `SL_CHROME`, and where a link opens comes from the account.
- **`screenleap <command> takes one name, of an agent session, browser, ask, or computer, and got "<words>"`.** The command takes at most one name before its page or options. A name has a letter and no dot, colon, slash, or space, so a page needs one of those, such as `github.com`. Put options after the words, and quote a `-message`.
- **`screenleap share takes one name and a page address, such as github.com/login, and "<word>" isn't a page`** (or `open`). Two names came before the options, such as `screenleap open my-feature github`. Give the page with a dot, as in `screenleap open my-feature github.com`.
- **`"<word>" isn't a page address`.** `share` read the word as a page. Give a page such as `github.com/login`, or spell the kind of share, `screen`.
- **`a screenleap process named "<name>" is already running. End it with: screenleap close <name>`.** Use it, run that `close` command first if you started it, or give the new one another name. `share screen -force` also ends it, so use it only on a browser you started and no longer need.
- **`nothing runs for this session. Start its browser with: screenleap open <page>`.** `status`, `stop`, `wait`, or `screenshot` with no name found no browser, screen share, or ask from your session. Start one first, or give the name of the one you meant.
- **`the agent session <name> has nothing running. Start its browser with: screenleap open <name> <page>`.** That agent session has no browser yet. Run the `open` command it gives, or check the name with `screenleap list`.
- **`nothing named "<name>" is open or running`.** Start one with `screenleap open`, `screenleap share`, `screenleap request-view`, `screenleap share screen`, or `screenleap view <computer>`, with the same name first. `screenleap list` shows the names that are running.
- **`the screenleap process named "<name>" shares the screen and has no browser`.** That name runs `share screen`. Use another name for the browser.
- **`the screenleap process named "<name>" has no browser, since screenleap request-view started it`.** If you started that view, run the `stop` command the message gives, then share again. Otherwise use another name for the browser.
- **`the screenleap process named "<name>" runs a browser, and a view runs in a process of its own`.** Run `request-view` with no name, or a name of its own, such as `screen-help`.
- **`screenleap remote-access runs as "remote-access", which stop leaves running`.** The name `remote-access` belongs to the user's `screenleap remote-access`. Give your browser another name. Never run `screenleap remote-access uninstall` unless the user asks, since it ends their remote access to this computer.
- **`herdr lists <n> agent sessions, so name one`** or **`<n> agent sessions are named <name>`.** `view` printed each one's session id, name, workspace, and tab. Ask the user which unless they already said, then run it again with that session id.
- **`no agent session or browser here is named "<name>". To look on the account's other computers too, sign in once with: screenleap login`.** Check the name with `screenleap list`. If it's on another computer, ask the user to run `screenleap login` in their own terminal. When the error adds `Agent sessions need herdr, which isn't running here`, the user's agents don't run in herdr, so tell them agent sessions need it ([other-computers.md](other-computers.md)).
- **`<n> agent sessions on the account's computers are named "<name>", so name its computer first`.** Run it again with one of the `<computer>:<name>` names the error lists, asking the user which unless they already said.

## Starting the browser

- **`could not find Chrome, Chromium, or Edge`.** Install Google Chrome, Chromium, or Microsoft Edge, or set `SL_CHROME` to its path.
- **`chrome quit while starting. Another Chrome may be using the profile folder <folder>`.** A Chrome screenleap didn't start has the profile open. screenleap closes one an ended screenleap process left behind itself. Quit that Chrome, or use another name, which has its own profile.
- **`chrome quit while starting ... Chrome said: <its last lines>`.** Read what Chrome said. `Running as root without --no-sandbox is not supported` means run the agent as a normal user. In a container where that isn't possible, start Chrome yourself with `--no-sandbox`, a `--remote-debugging-port`, and a `--user-data-dir`, then attach with `screenleap open -cdp`. `Missing X server or $DISPLAY` means the computer has no screen, so leave out `-headed`.
- **`operation not permitted`, or `can't reach herdr, since something blocks this program`, or on Windows `since herdr runs as administrator, or the agent's sandbox blocks screenleap`.** Your sandbox blocks screenleap from its folder in `~/.config/screenleap` or herdr's socket. Run screenleap outside the sandbox, such as by asking for escalated permissions in Codex, or ask the user to allow it. On Windows, if it fails outside the sandbox too, herdr runs as administrator, so ask the user to quit it and start it from a terminal that doesn't.
- **`screenleap` fails in your script but works in your shell**, such as with `No such file or directory`, `ENOENT`, `no such command: status`, or `Exec format error`. The script reaches another program by that name, or none. Read `cdpUrl` from `screenleap status` in your shell and pass it to the script.
- **Connecting to `cdpUrl` is refused.** The browser ended, on its own or because the person ended it from the Agents page or a Screenleap app. Run `screenleap open` again and use its new `cdpUrl`.
- **`the browser stopped while starting`, `the screen share stopped while starting`, or `did not start within a minute`.** Read the lines it printed. The whole log is `~/.config/screenleap/run/<name>.log`.
- **`answer passkey requests: read the saved passkeys in <file>`.** The browser's passkey file is damaged. Show the user the error and ask before moving the file aside, since the browser then can't sign in to those sites with a passkey.
- **A sign-in page says the browser isn't secure.** Some sites refuse browsers that programs drive. Try `-headed`, or attach to the agent's own Chrome with `-cdp`.

## Sharing this computer's screen

- **`macOS hasn't given this program the Screen Recording permission`** or **`the Accessibility permission, which control needs`**, in the lines a failed start printed. macOS has asked the user. Ask them to turn it on in System Settings, Privacy & Security, for the app that runs you, then share again. If it's already on, ask them to remove that entry with − and allow it again, since it belongs to an earlier copy of the program.
- **`share screen can't see this computer's desktop from here`.** You run on Windows over SSH or as a service, where Windows hides the screen. Ask the user to run the `share screen` command in a terminal on that computer's desktop.
- **`found no display to share`.** On Linux, you run with no `DISPLAY`, such as over SSH. If the user is logged in to the desktop, set `DISPLAY=:0` and share again. Otherwise ask them to run `share screen` from the desktop session.
- **`This desktop asks before it shares the screen`.** The command waits for the user to answer their Linux desktop's own dialog. Tell them to allow remote interaction or control there, leave remembering on, and choose Share or Approve. Later shares don't ask.
- **`The person can only watch, since the permission given in this desktop's dialog leaves out control`.** Share again, and ask the user to allow control this time.
- **`This desktop runs Wayland and can't share its screen`.** The share runs, but viewers may see a black or frozen screen and can only watch. Tell the user, who can log in to an X11 (Xorg) session to share it. Share the browser instead when the task is in a browser.
- **`-allow-apps can't limit control here`.** GNOME on Wayland doesn't say which app a click or key reaches. Ask the user whether control may reach every app, then leave `-allow-apps` out, or give `-view-only`.

## The account

- **`a link that opens anywhere needs a Screenleap account`**, or **`sharing through Screenleap's servers needs a Screenleap account`**. Ask the user to run `screenleap login` in their own terminal, then share again, with no browser restart.
- **`screenleap refused the saved sign-in for <email>`.** The account's password changed. Ask the user to run `screenleap login` again.
- **`screenleap sign-in failed for <email>`.** The email or password is wrong. Ask the user to fix them.
- **`this Screenleap account uses two-factor authentication. Run screenleap login once in a terminal and enter the code. ...`.** The account asks for a code from the user's authenticator app, so `SL_EMAIL` and `SL_PASSWD` alone don't sign in. Ask the user to run `screenleap login` in their own terminal and type the code. Never ask them for the code yourself. The saved sign-in then works for you and the service with no code, even while `SL_PASSWD` stays set.
- **`Screenleap refused the account's sign-in. If its password changed, or it uses two-factor authentication, ...`.** The browser couldn't join the account's Agents page. Ask the user to run `screenleap login` in their own terminal.
- **`SL_PASSWD needs SL_EMAIL too`**, or **`SL_EMAIL <email> has no SL_PASSWD, and the saved sign-in is <email>`**. The environment holds half an account. Ask the user to set both, or unset both to use the saved sign-in.
- **`<email> can't share on the <plan> plan`.** The account is disabled. The user needs another account.
- **The result `daily-limit`.** The account's plan limits sharing through Screenleap's servers each day, and today's ran out. Wait until tomorrow, or the user moves to a paid plan at https://www.screenleap.com/upgrade/AGENTS and you share again.
- **`links that open from anywhere need a paid plan`**. The account moved to the free plan since the share checked it. Share again for a link on this computer. For a person elsewhere, tell the user, in the private chat, that a link from anywhere needs Screenleap for Agents at $15 a month for all their computers, with the link the error gives. Once they say they've paid, share again, since the new plan counts at once.
- **`"access":"local"` when the person is away.** No account is signed in, or it's on the free plan, so the link opens only on this computer. Ask the user to run `screenleap login`, or tell them about the $15 plan as above.
- **`control sharing is off for <email>`.** The account doesn't let a person control its shares. Give the user the settings link from the error, and ask them to sign in there as that account, check Allow control sharing, and press Update. If the page doesn't show that setting, the account's company turned control sharing off, so the company's Screenleap admin has to allow it. Never change the setting yourself. Once they say it's on, share again, since the change counts at once. Meanwhile, a `share` without `-message` or a question still lets them watch, with a `notice` saying why they can't click, or use `ask` for a question that needs no live page.
- **`could not reach Screenleap to check the plan`.** Check the internet connection.
- **`Screenleap refused to start a share for this account`.** Check that the account can sign in at screenleap.com and isn't disabled.

## Sharing

- **`nothing is open or running`.** `stop` found nothing to end, so nothing needs doing.
- **`nothing is shared or viewed`.** `screenshot` works only while a share or view runs.
- **`Share already running:`**, before the link. A share with the same options was running, so you got its link again. Add `-force` to start a new share at a new link instead.
- **`request-view needs a Screenleap account on a paid plan`**, or **`request-view needs a paid plan`**. Ask the user to run `screenleap login` in their own terminal, or to upgrade at the address the message gives, then run `request-view` again.
- **`Screenleap is still starting another share for this account`.** Run `request-view` again after 5 seconds.
- **`Could not open the link in a browser, so open it yourself: this computer has no desktop to open a browser on`.** You run on Linux with no desktop, such as over SSH, so a local link can't open here. Ask the user to run `screenleap login` with an account on a paid plan, so links open anywhere.
- **`-allow-hosts takes host names separated by commas, such as github.com,okta.com`**, or the same from `-until-host` or `-until-not-host`. Give host names only, with no `https://`, path, or port.
- **`the page <address> already meets every -until option, so the share would end at once`.** If that page means the person is done, such as an account already signed in, skip the share. Otherwise add an option the page fails, such as `-until-not-url '/login'`.
- **`share takes one page address`** or **`give the page once, as a word or with -url`**. Give one page, either as a word or with `-url`.
- **`<page> is outside -allow-hosts`.** Add the page's host to `-allow-hosts`, or open a page on a host it lists.
- **`open <page>: <reason>`.** Chrome couldn't load the page, such as `net::ERR_NAME_NOT_RESOLVED` for a mistyped host. Check the address.
- **The person says the page shows "The maximum number of viewers for this share session has been reached."** Too many pages have the link open. Ask them to close its other tabs, or wait 90 seconds after closing one, then open it again. On the $15 plan, a `-view-only` remote link without `-message` or a question takes 2 viewers at once, and any other share 5.
- **The person sees the page but can't type.** Someone opened the link after them, which took control. Ask them to open the link again, which takes it back.
- **The person sees "This link doesn't work anymore. Ask for a new one."** The `viewerUrlWithToken` is from a share that ended, or it was cut short when copied. Start a new share and send its `viewerUrlWithToken`.
- **A page waits after asking for a passkey, or the person can't use their own passkey.** Their passkey signs in only on their own device, so ask them to pick the site's other way, such as a password and a code. In a browser joined with `-cdp`, the request waits for Chrome's own dialog, which the share never shows, so reload the page and use a browser `open` starts for that site. In a browser `open` started, a request made just as your automation disconnected can still wait, so reload the page.
- **The person sees "This page isn't part of the share."** No open tab shows a site `-allow-hosts` lists. If the user didn't ask for `-allow-hosts`, start the share again without it. Otherwise open a listed page, or start a new share that adds the site.
- **A page you load fails with `ERR_BLOCKED_BY_CLIENT` while a share runs.** The shared tab refuses sites `-allow-hosts` leaves out. Open the page in a new tab, which the share leaves alone.
- **The person is sent to Screenleap's sign-in page.** They opened `viewerUrl`, which needs them signed in as the account that started the share. They sign in, and the page returns to the share. To skip the sign-in, send `viewerUrlWithToken` instead, in a private chat with them.
- **`Only the Screenleap account that started this share can view it`.** The person opened `viewerUrl` while signed in to Screenleap as someone else. Send them `viewerUrlWithToken` in a private chat, or they sign out and sign in as the share's account.
- **Video or animation looks choppy.** Start the share with `-optimize video`.
- **The person's link says the share ended, while `wait` still waits.** This computer slept or went offline for over a day, or 5 minutes on a plan with a daily limit, so Screenleap ended the share. The CLI starts a new one soon after it reconnects. Send the new `viewerUrlWithToken` from `screenleap status`. With `-notify`, it's posted on its own.

## Waiting and viewing

- **`this session hasn't shared, asked, or opened anything in the last 7 days`**, or **`<name> has ended`**. `screenleap view -last` found nothing of this session's to open again. Share or ask again, or name what to open, from `screenleap list`.
- **`nothing needs you right now, and no agent session runs to show`.** `screenleap view` ran with no name, which opens a request waiting for the user, or else the agent session that worked last. Name what to open, from `screenleap list`.
- **`nothing to wait for`.** No share is running, and the last start attempt cleared the one before. Start a share first.
- **`it ended as reply: read the person's note before going on`.** The person wrote you a note with Done or Enter, such as what they did or why they can't. Read the line after `reply`, act on it, and share again if you still need them.
- **`the person left without finishing. A share with no -message or question stays open, so wait again to wait for them`.** `wait` printed `left`. On a share with a question, the person pressed Stop viewing and the share ended, so share again if you still need them. On a share with no `-message` or question, they closed the link a minute ago and it keeps its link, so remind them, run `wait` again, or go on without them.
- **`it ended without Done: <result>`.** The person didn't press Done. `timeout` means that time ran out, and `stopped` that `stop` ran, a share with other options in the same browser replaced it, or your session ended without `-session`.
- **`no-plan`.** The account can no longer share. The user checks their plan.
- **`the person hasn't shared a tab, window, or screen yet`.** Wait for them with `screenleap screenshot -wait 2m`.
- **`the share's -allow-hosts leaves out the page the browser shows now`.** `screenshot` shows only what viewers see. Go back to an allowed page.

## Asking

- **`nobody has answered the ask yet`.** `answer` found the ask still open. Wait with `screenleap wait <id> -json`, or check again later.
- **An ask ended as `stopped` though nobody stopped it.** The session that asked ended, which ends an ask that doesn't know its session. Ask again, and wait for the answer in the same session, or pass `-session` with a session that can be resumed.
- **`no ask named "<id>" is open or ended in the last 7 days`.** Use the `id` that `ask -json` printed, such as `ask-3f9a2c`.
- **`the screenleap process named "<name>" isn't an ask`**, or **`an ask runs in a process of its own`**. A browser, view, or screen share uses that name. Give `wait` or `answer` the ask's `id`, or run the ask again.
- **`-choice and -approve add buttons to -message, so give them without -questions`.** A question's options are its buttons. Use `-message` with `-choice`, or put the choices in a question.
- **`-e2e needs a link that opens anywhere`**, or **`-e2e encrypts a link that opens anywhere`**. A local link never leaves this computer. Ask the user to run `screenleap login`, with an account on a paid plan for `share`, or leave the option out.
- **The person says the page shows `This share is end-to-end encrypted. Open the full link the agent sent.`**, or the same for a question. They opened a `-e2e` link without its key, such as from the Agents page, the menu bar, or the iPhone app, or a chat cut it short. Send them the whole link the command printed again.
- **`-questions takes {"title","questions":[...]}`**, or **`each question needs its own text`**. Pass AskUserQuestion's JSON, with at least one question, each with its own text.
- **`a "text" question takes no options`**, **`"multiSelect" is only for choice questions`**, or **`a number question needs "min" and "max"`**. Leave `kind` out for a question with options. A `number` question needs `min` below `max`, with any `step` above 0 and any `defaultValue` between them.
- **`"<question>" takes a number from <min> to <max>`**, on `answer -send`. Send a number question's answer as a number in its range, such as `"4"`, without its unit.
- **`"<choice>" isn't one of the choices`**, **`answer every question`**, or **`"<question>" isn't one of the questions`**. `answer` takes only the ask's own choices and questions, with each question's full text as its key.
- **`Screenleap refused the remote ask, since it needs a paid plan`**, while an ask waits. The account is neither free nor paid, such as a disabled one. A new ask opens only on this computer, so tell the user a remote ask needs another account if they're away.
- **`the -image <file> is an animated WebP`**, on `ask -image`. Save the frame you want the person to see as a PNG or JPEG, and give that.
- **`give Screenleap the ask's images`**, on `ask -image`. Screenleap's servers didn't take an image, so the ask didn't start. Ask again once. If it fails again, tell the user, since an approval without its image asks them to approve what they can't see.

## Another computer and remote access

- **`opening another computer's screen needs the Screenleap account it's listed under`.** Ask the user to run `screenleap login` as that account in their own terminal.
- **`screenleap remote-access works only on macOS, Windows, and Linux`, or `needs systemd's user services on Linux`.** Nothing on this computer would start the service at each login. Tell the user it can't turn on remote access to this computer's screen.
- **`screenleap list` shows this computer's remote access with no link, or `remote-access install` says `Enabled remote access:` with a reason instead of a link.** The user's remote access to this computer isn't on the account's Agents page, and `listError` in `screenleap status remote-access` says why. When Screenleap's servers fail or can't be reached, the service tries again every minute on its own. Tell the user, and leave the service alone unless they ask.
- **`screenleap status remote-access` lists `accessibility` or `screenRecording` in `missingPermissions`.** Opening the user's computer ends at once until they turn on `screenleap-service` for it in System Settings, Privacy & Security. If it's already on, it belongs to a build without Screenleap's signature, so they remove it with −, run `screenleap remote-access install` again, choose Continue in its dialog so macOS asks, and allow it. Tell the user, and leave the service alone unless they ask.
- **`screenleap remote-access pair shows its code and link only in a terminal you read`.** Tell the user to run `screenleap remote-access pair` themselves in a terminal. Never get around it, such as by faking a terminal, since its link opens this computer's agent sessions.
- **`-unlock needs a PIN, which a person types at this computer's terminal`.** Tell the user to run `screenleap remote-access install -unlock` themselves in a terminal at the computer.
- **`Screenleap runs, but this desktop shows no taskbar icons`**, from `menu install` on Linux. Give the user the steps it prints. Once the desktop shows icons, Screenleap's appears with no new install. Until then `screenleap list` shows what waits for them.
- **`the account's Agents page shows no computer's screen`.** No computer runs `screenleap remote-access` under this account on these servers. Tell the user. They run `screenleap remote-access install` on that computer, signed in to the same account.
- **`no computer named "<name>" is on the account's Agents page`** or **`"<name>" names <n> computers`**. Use one of the names the error lists. A computer missing from the list doesn't run `screenleap remote-access`, or the person there paused it from the menu bar for up to an hour. If none is the one the user meant, ask them.
- **`the account's Agents page has no link that opens <computer>'s screen`.** Ask the user to run `screenleap remote-access install` on that computer again.
- **`<computer>'s screen is encrypted for the phones and browsers linked to it, since it runs remote-access install -unlock, so screenleap view can't open it`.** Tell the user. They open it from the Agents page on a linked phone or browser, or run `screenleap remote-access install -unlock=false` on that computer to let you open it.
- **`Screenleap couldn't open <computer>'s screen: The computer didn't answer`**, or **`<computer>'s screen didn't open within 1m30s`**. That computer's service couldn't start, often for a missing macOS permission that `screenleap list` shows as `needs macOS`, or it's asleep. Tell the user, and leave its service alone.
- **`screenleap remote-access didn't open this computer's screen`** from `view <this computer>`. If it says the person paused the screen, tell the user and wait until they resume it from the menu bar. Otherwise run `screenleap status remote-access` and send the user what it says.
- **`flag provided but not defined: -message`**, or `-timeout` or `-notify`, on `view`, or **`-size`** or **`-control`** on `request-view`. `screenleap view <computer>` opens another computer and takes only `-control`, `-size`, `-last`, and `-json`. `screenleap request-view` asks the user to show their screen, and a name after it only names that view, so it never opens another computer.
- **`nothing named <name> is open`** from `move`, `click`, `type`, or `scroll`. For a computer, run `screenleap view -control <computer>` first, with the name you'll use in each command. For a browser, share it or open it with `screenleap view <browser>`.
- **`no screen of <computer> is open here`**, from a command given `<computer>:`. Run the `view` command it gives first.
- **`the screenleap process named "<name>" doesn't show another computer's screen`.** Put the computer's name first, as in `screenleap screenshot mac-mini`, after opening it with `screenleap view <computer>`.
- **`"<name>" is a computer on this account`**, or **`names the computer <computer> on this account`**, from `open`, `share`, or `share screen`. Run it again with another name, or with no name.
- **`the screenleap process named "<name>" opens <computer>'s screen`.** That name holds a computer's screen. Give your browser or share another name, or run the `stop` command it gives.
- **`a share of <computer>'s screen only lets a person on this computer watch what the agent sees`.** Run the `screenleap share <computer>` command it gives, with no other options, or give the user the watch link `view` printed. To have the user take over that computer, they open it from `screenleap.com/agents`, and you stop.
- **`<x>,<y> is outside <computer>'s screenshot`.** Use pixels of the latest `screenshot` of that computer, whose size the error gives.
- **`a drag starts where the last move or click left the pointer`.** Run `screenleap move <name> <x> <y>` at the drag's start, then `move -drag` to its end.
- **`isn't a key screenleap type -key knows`**, or **`isn't a modifier key`**. Use a key the error lists, with Meta, Control, Alt, or Shift before it, joined by +, such as `Meta+w`.
- **`screenleap type can't type the control character`.** Send that key with `screenleap type <name> -key`, such as `Escape`.
- **A click or key does nothing.** The computer's service may let control reach only some apps (`-allow-apps`), and the app under the click, or the one with the keyboard, isn't one of them. On this computer, control also leaves out terminals and code editors unless remote access was installed with `-allow-apps all`, so run commands with your own shell tool instead. Otherwise tell the user which app you tried to use.
- **`view -control`, `move`, `click`, `type`, or `scroll` says the person there turned off remote control from its menu bar.** The screen only shows, so `screenshot` still works. Tell the user, and act again once they turn it back on. Don't retry in a loop.
- **`view -control` says `Screenleap hasn't given it control yet`**, or `move`, `click`, `type`, or `scroll` says `Screenleap hasn't given control of <computer>'s screen yet`. The screen opened without control, often while the person there paused it. Run `view -control` once more, and if it still has no control, tell the user.
- **`<computer>'s screen is open. View only: remote control needs a Mac, Windows, or a Linux desktop that allows it, on a paid plan or the computer a free account controls`.** The user hasn't allowed control on that Linux desktop, which runs Wayland, or its account is on the free plan and controls another of its computers, so only `screenshot` works. On this computer, GNOME on Wayland also gives it, since it can't keep you out of terminals and code editors. Tell the user, who can run `screenleap remote-access install` there and allow control, or add `-allow-apps all` for you on this computer. Never run that yourself.
- **`<computer>'s screen only shows`**, from `move`, `click`, `type`, or `scroll`. It's the same as the View only line above: only `screenshot` works there.
