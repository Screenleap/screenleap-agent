# screenleap errors and fixes

Each command exits 0 when it worked, and `wait`, or a `share` or `ask` that waits for the person, only for `done` and `answered`, so exit 2 after its result line is the person's answer, such as `reply`, not a failed start. Exit code 2 means anything else, and standard error says why. 130 or 143 means Ctrl-C or SIGTERM stopped the command, with nothing printed. Errors about messaging apps are in [messaging.md](messaging.md).

## Starting the browser

- **`could not find Chrome or Edge`.** Install Google Chrome, Chromium, or Microsoft Edge, or set `SL_CHROME` to its path.
- **`flag provided but not defined: -id`**, **`-name`**, **`-remote-control`**, or **`-agent-session`**. The command is written for an older version. Drop `-id` or `-name` and put the name first, after the command, as in `screenleap stop personal`, or leave it out to use your own session's browser. Use `stop` where it says `close`, and `screenleap view <session>` where it says `share session <session>`. `-remote-control` is now `-control`, and `-agent-session` and `-llm-session-id` are now `-session`.
- **`no such command: close`**, **`connect`**, or **`disconnect`**. Use `screenleap stop`, which ends the share, and run with nothing shared, ends the browser. Use `screenleap open` for `connect`.
- **`screenleap <command> takes one name, of an agent session, browser, ask, or computer, and got "<words>"`.** The command takes at most one name before its page or options. A name has a letter and no dot, colon, slash, or space, so a page needs one of those, such as `github.com`. Put options after the words, and quote a `-message`.
- **`screenleap share takes one name and a page address, such as github.com/login, and "<word>" isn't a page`** (or `open`). Two names came before the options, such as the old `screenleap share session my-feature`. To watch an agent session, run `screenleap view my-feature`. To open a page, give it with a dot, as in `screenleap open my-feature github.com`.
- **`flag provided but not defined: -<name>`.** The command has no such option. Run the `-h` command the message gives. The account, webhook, and Chrome path come from `SL_EMAIL`, `SL_PASSWD`, `SL_NOTIFY`, and `SL_CHROME`.
- **`a screenleap process named "<name>" is already running. End it with: screenleap stop <name>`.** Use it, run that `stop` command first if you started it, or give the new one another name. `share screen -force` also ends it, so use it only on a browser you started and no longer need.
- **`nothing runs for this session. Start its browser with: screenleap open <page>`.** `status`, `stop`, `wait`, or `screenshot` with no name found no browser, screen share, or ask from your session. Start one first, or give the name of the one you meant.
- **`the agent session <name> has nothing running. Start its browser with: screenleap open <name> <page>`.** That agent session has no browser yet. Run the `open` command it gives, or check the name with `screenleap list`.
- **`chrome quit while starting. Another Chrome may be using the profile folder <folder>`.** A Chrome from an earlier run still has the profile. Quit it, or use another name, which has its own profile.
- **`operation not permitted`, or `can't reach herdr, since something blocks this program`.** Your sandbox blocks screenleap from its folder in `~/.config/screenleap` or herdr's socket. Run screenleap outside the sandbox, such as by asking for escalated permissions in Codex, or ask the user to allow it.
- **`chrome quit while starting ... Chrome said: <its last lines>`.** Read what Chrome said. `Running as root without --no-sandbox is not supported` means run the agent as a normal user. In a container where that isn't possible, start Chrome yourself with `--no-sandbox`, a `--remote-debugging-port`, and a `--user-data-dir`, then attach with `screenleap open -cdp`. `Missing X server or $DISPLAY` means the computer has no screen, so leave out `-headed`.
- **`the browser stopped while starting`, `the screen share stopped while starting`, or `did not start within a minute`.** Read the lines it printed. The whole log is `~/.config/screenleap/run/<name>.log`.
- **`macOS hasn't given this program the Screen Recording permission`** or **`the Accessibility permission, which control needs`**, in those lines. macOS has asked the user. Ask them to turn it on in System Settings, Privacy & Security, for the app that runs you, then share again. If it's already on, ask them to remove that entry with − and allow it again, since it belongs to an earlier copy of the program.
- **`share screen can't see this computer's desktop from here`.** You run on Windows over SSH or as a service, where Windows hides the screen. Ask the user to run the `share screen` command in a terminal on that computer's desktop.
- **`found no display to share`.** On Linux, you run with no `DISPLAY`, such as over SSH. If the user is logged in to the desktop, set `DISPLAY=:0` and share again. Otherwise ask them to run `share screen` from the desktop session.
- **`This desktop runs Wayland, which screen sharing doesn't support`.** The share runs, but viewers may see a black or frozen screen. Tell the user, who can log in to an X11 (Xorg) session to share it. Share the browser instead when the task is in a browser.
- **`-choice, -approve, and -questions beside the screen need control of it, which works only on a Mac for now`.** Take a picture of the screen and ask with `screenleap ask -image` instead.
- **`Could not open the link in a browser, so open it yourself: this computer has no desktop to open a browser on`.** You run on Linux with no desktop, such as over SSH, so a local link can't open here. Add `-remote` to the share or ask, so the user opens it from anywhere.
- **`answer passkey requests: read the saved passkeys in <file>`.** The browser's passkey file is damaged. Show the user the error and ask before moving the file aside, since the browser then can't sign in to those sites with a passkey.
- **A sign-in page says the browser isn't secure.** Some sites refuse browsers that programs drive. Try `-headed`, or attach to the agent's own Chrome with `-cdp`.

## The account

- **`-remote needs a Screenleap account`**, or **`sharing through Screenleap's servers needs a Screenleap account`**. Ask the user to run `screenleap login` in their own terminal, then share again, with no browser restart. For a person at this computer, leave out `-remote`, since a local link needs no account.
- **`screenleap refused the saved sign-in for <email>`.** The account's password changed. Ask the user to run `screenleap login` again.
- **`screenleap sign-in failed for <email>`.** The email or password is wrong. Ask the user to fix them.
- **`SL_PASSWD needs SL_EMAIL too`**, or **`SL_EMAIL <email> has no SL_PASSWD, and the saved sign-in is <email>`**. The environment holds half an account. Ask the user to set both, or unset both to use the saved sign-in.
- **`<email> can't share on the <plan> plan`.** The account is disabled. The user needs another account.
- **The result `daily-limit`.** The account's plan limits sharing through Screenleap's servers each day, and today's ran out. Wait until tomorrow, or the user moves to a paid plan at https://www.screenleap.com/upgrade/AGENTS and you share again.
- **`links that open from anywhere need a paid plan`**. The account is on the free plan. Tell the user, in the private chat, that a link from anywhere needs Screenleap for Agents at $15 a month for all their computers, with the link the error gives. Once they say they've paid, share again, since the new plan counts at once. Meanwhile, if they're at this computer, share without `-remote`.
- **`control sharing is off for <email>`.** The account doesn't let a person control its shares. Give the user the settings link from the error, and ask them to sign in there as that account, check Allow control sharing, and press Update. If the page doesn't show that setting, the account's company turned control sharing off, so the company's Screenleap admin has to allow it. Never change the setting yourself. Once they say it's on, share again, since the change counts at once. Meanwhile, share without `-control` for them to watch, or use `ask` for a question that needs no live page.
- **`could not reach Screenleap to check the plan`.** Check the internet connection.
- **`Screenleap refused to start a share for this account`.** Check that the account can sign in at screenleap.com and isn't disabled.

## Sharing

- **`nothing is open or running`.** `stop` found nothing to end, so nothing needs doing.
- **`nothing named "<name>" is open or running`.** Start one with `screenleap open`, `screenleap share`, `screenleap request-view`, `screenleap share screen`, or `screenleap view <computer>`, with the same name first. `screenleap list` shows the names that are running.
- **`the screenleap process named "<name>" shares the screen and has no browser`.** That name runs `share screen`. Use another name for the browser.
- **`nothing is shared or viewed`.** `screenshot` works only while a share or view runs.
- **`screenleap remote-access runs as "remote-access", which stop leaves running`.** The name `remote-access` belongs to the user's `screenleap remote-access`. Give your browser another name. Never run `screenleap remote-access uninstall` unless the user asks, since it ends their remote access to this computer.
- **`pair shows its code and link only in a terminal you read`.** Tell the user to run `screenleap remote-access pair` themselves in a terminal. Never get around it, such as by faking a terminal, since its link opens this computer's agent sessions.
- **`herdr lists <n> agent sessions, so name one`** or **`<n> agent sessions are named <name>`.** `view` printed each one's session id, name, workspace, and tab. Ask the user which unless they already said, then run it again with that session id.
- **`no agent session or browser here is named "<name>". To look on the account's other computers too, sign in once with: screenleap login`.** Check the name with `screenleap list`. If it's on another computer, ask the user to run `screenleap login` in their own terminal. When the error adds `Agent sessions need herdr, which isn't running here`, the user's agents don't run in herdr, so tell them agent sessions need it ([other-computers.md](other-computers.md)).
- **`<n> agent sessions on the account's computers are named "<name>", so name its computer first`.** Run it again with one of the `<computer>:<name>` names the error lists, asking the user which unless they already said.
- **`-control and -size go with another computer's screen, not an agent session`**, or `not a browser`. The name is an agent session or a browser here, which opens with no options. Leave them out.
- **`screenleap list` shows this computer's remote access with no link, or `remote-access install` says `Enabled remote access:` with a reason instead of a link.** The user's remote access to this computer isn't on the account's Agents page, and `listError` in `screenleap status remote-access` says why. When Screenleap's servers fail or can't be reached, the service tries again every minute on its own. Tell the user, and leave the service alone unless they ask.
- **`screenleap status remote-access` lists `accessibility` or `screenRecording` in `missingPermissions`.** Opening the user's computer ends at once until they turn on `screenleap-service` for it in System Settings, Privacy & Security. If it's already on, it belongs to a build without Screenleap's signature, so they remove it with −, run `screenleap remote-access install` again, choose Continue in its dialog so macOS asks, and allow it. Tell the user, and leave the service alone unless they ask.
- **`Share already running:`**, before the link. A share with the same options was running, so you got its link again. Add `-force` to start a new share at a new link instead.
- **`the screenleap process named "<name>" has no browser, since screenleap request-view started it`.** If you started that view, run the `stop` command the message gives, then share again. Otherwise use another name for the browser.
- **`network links are gone`**, or **`flag provided but not defined: -access`**. Leave the option out for a person at this computer, or use `-remote` for anyone else.
- **`flag provided but not defined: -open`.** Leave it out. A local share with `-message` opens on its own. A person at this computer opens any other with `screenleap view <name>`, the command `share` prints.
- **`-allow-hosts takes host names separated by commas, such as github.com,okta.com`**, or the same from `-until-host` or `-until-not-host`. Give host names only, with no `https://`, path, or port.
- **`the page <address> already meets every -until option, so the share would end at once`.** If that page means the person is done, such as an account already signed in, skip the share. Otherwise add an option the page fails, such as `-until-not-url '/login'`.
- **`the running screenleap process is older than this command, so it would ignore the -until options, ...`**, **`so it would share the page it was on instead of -url, ...`**, **`so it would show no -choice, -approve, or -questions, ...`**, **`so it would share at a link of its own instead of the account's personal link, ...`**, or **`so it wouldn't encrypt it end to end, ...`**. An older version of the browser is still running. If you started it, run the `stop` command it gives, then share again.
- **`"<word>" isn't a page address`.** `share` read the word as a page. Give a page such as `github.com/login`, or spell the kind of share, `screen`.
- **`share takes one page address`** or **`give the page once, as a word or with -url`**. Give one page, either as a word or with `-url`.
- **`<page> is outside -allow-hosts`.** Add the page's host to `-allow-hosts`, or open a page on a host it lists.
- **`open <page>: <reason>`.** Chrome couldn't load the page, such as `net::ERR_NAME_NOT_RESOLVED` for a mistyped host. Check the address.
- **The person sees the page but can't type.** Someone opened the link after them, which took control. Ask them to open the link again, which takes it back.
- **The person sees "This link doesn't work anymore. Ask for a new one."** The `viewerUrlWithToken` is from a share that ended, or it was cut short when copied. Start a new share and send its `viewerUrlWithToken`.
- **A page waits after asking for a passkey, or the person can't use their own passkey.** Their passkey signs in only on their own device, so ask them to pick the site's other way, such as a password and a code. In a browser joined with `-cdp`, the request waits for Chrome's own dialog, which the share never shows, so reload the page and use a browser `open` starts for that site. In a browser `open` started, a request made just as your automation disconnected can still wait, so reload the page.
- **The person sees "This page isn't part of the share."** The page is on a site `-allow-hosts` leaves out. Go back to an allowed page, or start a new share that adds the site.
- **The person is sent to Screenleap's sign-in page.** They opened `viewerUrl`, which needs them signed in as the account that started the share. They sign in, and the page returns to the share. To skip the sign-in, send `viewerUrlWithToken` instead, in a private chat with them.
- **`Only the Screenleap account that started this share can view it`.** The person opened `viewerUrl` while signed in to Screenleap as someone else. Send them `viewerUrlWithToken` in a private chat, or they sign out and sign in as the share's account.
- **Video or animation looks choppy.** Start the share with `-optimize video`.
- **The person's link says the share ended, while `wait` still waits.** This computer slept or went offline for over a day, or 5 minutes on a plan with a daily limit, so Screenleap ended the share. The CLI starts a new one soon after it reconnects. Send the new `viewerUrlWithToken` from `screenleap status`. With `-notify`, it's posted on its own.

## Waiting and viewing

- **`nothing needs you right now`.** `screenleap view` ran with no name, which opens only a request waiting for the user. Name what to open, from `screenleap list`.
- **`nothing to wait for`.** No share is running, and the last start attempt cleared the one before. Start a share first.
- **`it ended as reply: read the person's note before going on`.** The person wrote you a note with Done or Enter, such as what they did or why they can't. Read the line after `reply`, act on it, and share again if you still need them.
- **`it ended without Done: <result>`.** The person didn't press Done. `failed` means they pressed Can't do it, which shows with `-reply=false`, `left` that the person in control was gone 5 minutes, or a screen share's `-left-after`, `timeout` that time ran out, and `stopped` that `stop` ran or a share with other options in the same browser replaced it.
- **`no-plan`.** The account can no longer share. The user checks their plan.
- **`the person hasn't shared a tab, window, or screen yet`.** Wait for them with `screenleap screenshot -wait 2m`.
- **`the share's -allow-hosts leaves out the page the browser shows now`.** `screenshot` shows only what viewers see. Go back to an allowed page.

## Asking

- **`nobody has answered the ask yet`.** `answer` found the ask still open. Wait with `screenleap wait <id> -json`, or check again later.
- **An ask ended as `stopped` though nobody stopped it.** The session that asked ended, which ends an ask that doesn't know its session. Ask again, and wait for the answer in the same session, or pass `-session` with a session that can be resumed.
- **`no ask named "<id>" is open or ended in the last 7 days`.** Use the `id` that `ask -json` printed, such as `ask-3f9a2c`.
- **`the screenleap process named "<name>" isn't an ask`**, or **`an ask runs in a process of its own`**. A browser, view, or screen share uses that name. Give `wait` or `answer` the ask's `id`, or run the ask again.
- **`-choice and -approve add buttons to -message, so give them without -questions`.** A question's options are its buttons. Use `-message` with `-choice`, or put the choices in a question.
- **`-reply=false hides the reply box, which a share that asks always shows`.** A reply alone answers an ask, so the box stays. Leave out `-reply=false`.
- **`-broadcast puts a -remote share at the account's personal link, so give it with -remote`**. Add `-remote`.
- **`-e2e encrypts a -remote link, ...`**. Add `-remote`, or leave out `-e2e`, since a local link never leaves this computer.
- **The person says the page shows `This share is end-to-end encrypted. Open the full link the agent sent.`**, or the same for a question. They opened a `-e2e` link without its key, such as from the Agents page, the menu bar, or the iPhone app, or a chat cut it short. Send them the whole link the command printed again.
- **`-broadcast is for a share anyone with the link can watch`**. The personal link can't carry control or a question, since only the account opens such a share. Leave out `-broadcast` and send the share's own link.
- **`-questions takes {"questions":[...]}`**, or **`each question needs its own text`**. Pass AskUserQuestion's JSON, with at least one question, each with its own text.
- **`"<choice>" isn't one of the choices`**, **`answer every question`**, or **`"<question>" isn't one of the questions`**. `answer` takes only the ask's own choices and questions, with each question's full text as its key.
- **`links that open from anywhere need a paid plan`**, on `ask -remote`. Ask without `-remote` if the user is at this computer, or tell them a remote ask needs a paid plan.
- **`Screenleap's servers don't take remote asks yet`**, on `ask -remote`. Ask without `-remote` if the user is at this computer. Otherwise ask with `screenleap share -remote -control -message "<question>" -choice <a,b>`, which the person answers beside the live page.
- **`give Screenleap the ask's pictures`**, on `ask -remote -image`. Screenleap's servers didn't take a picture, so the ask didn't start. Ask again once. If it fails again, ask without `-remote` if the user is at this computer, or tell the user, since an approval without its picture asks them to approve what they can't see.

## Another computer's screen

- **`opening another computer's screen needs the Screenleap account it's listed under`.** Ask the user to run `screenleap login` as that account in their own terminal.
- **`screenleap remote-access works only on macOS, Windows, and Linux`, or `needs systemd's user services on Linux`.** Nothing on this computer would start the service at each login. Tell the user it can't turn on remote access to this computer's screen.
- **`the account's Agents page shows no computer's screen`.** No computer runs `screenleap remote-access` under this account on these servers. Tell the user. They run `screenleap remote-access install` on that computer, signed in to the same account.
- **`no computer named "<name>" is on the account's Agents page`** or **`"<name>" names <n> computers`**. Use one of the names the error lists. A computer missing from the list doesn't run `screenleap remote-access`, or the person there paused it from the menu bar for up to an hour. If none is the one the user meant, ask them.
- **`no such command: click`**, or `type`, `key`, `scroll`, or `drag`. They're gone. Run `screenleap view -control <computer> -json`, then act on its page over CDP at its `cdpUrl`.
- **`view -control` says the person there turned off remote control from its menu bar.** The screen only shows, so `screenshot` still works. Tell the user, and act again once they turn it back on. Don't retry in a loop.
- **`view -control` says `Screenleap hasn't given it control yet`.** The screen opened without control, often while the person there paused it. Run `view -control` once more, and if it still has no control, tell the user.
- **`<computer> only shows its screen, since control works only on a Mac`.** It runs Linux, so only `screenshot` works. Tell the user what to do there.
- **`Screenleap couldn't open <computer>'s screen: The computer didn't answer`**, or **`<computer>'s screen didn't open within 1m30s`**. That computer's service couldn't start, often for a missing macOS permission that `screenleap list` shows as `needs macOS`, or it's asleep. Tell the user, and leave its service alone.
- **`flag provided but not defined: -message`**, or `-timeout`, `-notify`, or `-page-origin`, on `view`, or **`-size`** or **`-control`** on `request-view`. `screenleap view <computer>` opens another computer and takes only `-control`, `-size`, and `-json`. `screenleap request-view` asks the user at this computer to show their screen, and a name after it only names that view, so it never opens another computer.
- **`the account's Agents page has no link that opens <computer>'s screen`.** Ask the user to run `screenleap remote-access install` on that computer again.
- **`<x>,<y> is outside the screen, whose screenshot is <width>x<height>`.** Take a new screenshot and pick a position inside it.
- **`the screenleap process named "<name>" doesn't show another computer's screen`.** Put the computer's name first, as in `screenleap screenshot mac-mini`, after opening it with `screenleap view <computer>`.
- **`a share of <computer>'s screen only lets a person on this computer watch what the agent sees`.** Run the `screenleap share <computer>` command it gives, with no other options, or give the user the watch link `view` printed. To have the user take over that computer, they open it from `screenleap.com/agents`, and you stop.
- **`the screenleap process named "<name>" opens <computer>'s screen`.** That name holds a computer's screen. Give your browser or share another name, or run the `stop` command it gives.
- **A click or key does nothing.** The computer's service may let control reach only some apps (`-allow-apps`), and the app under the click, or the one with the keyboard, isn't one of them. Tell the user which app you tried to use.
