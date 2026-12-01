# screenleap errors and fixes

Each command exits 0 when it worked, and `wait` only for `done`. Exit code 2 means anything else, and standard error says why. Errors about messaging apps are in [messaging.md](messaging.md).

## Starting the browser

- **`could not find Chrome`.** Install Google Chrome or Chromium, or set `SL_CHROME` to its path.
- **`flag provided but not defined: -<name>`.** The command has no such option. Run the `-h` command the message gives. Output is always JSON, so drop `-json`, and the account, servers, webhook, and Chrome path come from `SL_EMAIL`, `SL_PASSWD`, `SL_ENV`, `SL_NOTIFY`, and `SL_CHROME`.
- **`a screenleap process named "<name>" is already running`.** Use it, end it first with `screenleap disconnect -name <name>` if you started it, or give the new one another `-name`.
- **`chrome quit while starting. Another Chrome may be using the profile folder <folder>`.** A Chrome from an earlier run still has the profile. Quit it, or use another `-name`, which has its own profile.
- **`chrome quit while starting ... Chrome said: <its last lines>`.** Read what Chrome said. `Running as root without --no-sandbox is not supported` means run the agent as a normal user. In a container where that isn't possible, start Chrome yourself with `--no-sandbox`, a `--remote-debugging-port`, and a `--user-data-dir`, then attach with `screenleap connect -cdp`. `Missing X server or $DISPLAY` means the computer has no screen, so leave out `-headed`.
- **`the browser stopped while starting`, `the screen share stopped while starting`, or `did not start within a minute`.** Read the lines it printed. The whole log is `~/.config/screenleap/run/<name>.log`.
- **A sign-in page says the browser isn't secure.** Some sites refuse browsers that programs drive. Try `-headed`, or attach to the agent's own Chrome with `-cdp`.

## The account

- **`-access <access> needs a Screenleap account`**, or **`sharing through Screenleap's servers needs a Screenleap account`**. Ask the user to run `screenleap login` in their own terminal, then share again, with no browser restart. For a person at this computer, use `-access local`, which needs no account.
- **`screenleap refused the saved sign-in for <email>`.** The account's password changed. Ask the user to run `screenleap login` again.
- **`screenleap sign-in failed for <email>`.** The email or password is wrong. Ask the user to fix them.
- **`SL_PASSWD needs SL_EMAIL too`**, or **`SL_EMAIL <email> has no SL_PASSWD, and the saved sign-in is <email>`**. The environment holds half an account. Ask the user to set both, or unset both to use the saved sign-in.
- **`<email> can't share on the <plan> plan`.** The account is disabled. The user needs another account.
- **`free Screenleap accounts can share for 40 minutes a day, and <email> has used today's`**, or the result `daily-limit`. Wait until tomorrow, or the user moves to a paid plan at https://www.screenleap.com/upgrade/AGENTS.
- **`links that open from anywhere need a paid plan`**. The account is on the free plan. Tell the user, in the private chat, that a link from anywhere needs Screenleap for Agents at $15 a month per machine, with the link the error gives. Meanwhile, if their phone is on the same Wi-Fi or Tailscale as this computer, share with `-access network` instead, and if they're at this computer, with `-access local`.
- **`could not reach Screenleap to check the plan`.** Check the internet connection.
- **`Screenleap refused to start a share for this account`.** Check that the account can sign in at screenleap.com and isn't disabled.

## Sharing

- **`nothing named "<name>" is connected or running`.** Start one with `screenleap connect`, `screenleap view`, or `screenleap share screen`, with the same `-name`.
- **`the screenleap process named "<name>" shares the screen and has no browser`.** That name runs `share screen`. Use another `-name` for the browser.
- **`nothing is shared or viewed`.** `screenshot` works only while a share or view runs.
- **`a <kind> is already running at <link>`.** Another kind of share, or a view, is running. Run `screenleap stop`, then start the new one.
- **`A share is already running, so this is its link`.** The same kind of share was running, so its options stay as they were. Run `screenleap stop` first to change them.
- **`the screenleap process named "<name>" has no browser, since screenleap view started it`.** Run the two commands the message gives, or use another `-name` for the browser.
- **`this computer has no home, office, or Tailscale network address for -access network`.** Join a network, or use `-access internet`.
- **`-allow-hosts takes host names separated by commas, such as github.com,okta.com`**, or the same from `-until-host` or `-until-not-host`. Give host names only, with no `https://`, path, or port.
- **`the page <address> already meets every -until option, so the share would end at once`.** If that page means the person is done, such as an account already signed in, skip the share. Otherwise add an option the page fails, such as `-until-not-url '/login'`.
- **`the running screenleap process is older than this command, so it would ignore the -until options, ...`.** An older version of the browser is still running. If you started it, run the `disconnect` command it gives, then start the browser and share again.
- **The person sees the page but can't type.** Someone opened the link after them, which took control. Ask them to open the link again, which takes it back.
- **The person sees "This link doesn't work anymore. Ask for a new one."** The `viewerUrlWithToken` is from a share that ended, or it was cut short when copied. Start a new share and send its `viewerUrlWithToken`.
- **The person sees "This page isn't part of the share."** The page is on a site `-allow-hosts` leaves out. Go back to an allowed page, or start a new share that adds the site.
- **The person is sent to Screenleap's sign-in page.** They opened `viewerUrl`, which needs them signed in as the account that started the share. They sign in, and the page returns to the share. To skip the sign-in, send `viewerUrlWithToken` instead, in a private chat with them.
- **`Only the Screenleap account that started this share can view it`.** The person opened `viewerUrl` while signed in to Screenleap as someone else. Send them `viewerUrlWithToken` in a private chat, or they sign out and sign in as the share's account.
- **Video or animation looks choppy.** Start the share with `-optimize video`.

## Waiting and viewing

- **`nothing to wait for`.** No share is running, and the last start attempt cleared the one before. Start a share first.
- **`it ended without Done: <result>`.** The person didn't press Done. `failed` means they pressed Can't do it, `left` that the person in control was gone 5 minutes, and `timeout` that time ran out.
- **`no-plan`.** The account can no longer share. The user checks their plan.
- **`the person hasn't shared a tab, window, or screen yet`.** Wait for them with `screenleap screenshot -wait 2m`.
- **`the share's -allow-hosts leaves out the page the browser shows now`.** `screenshot` shows only what viewers see. Go back to an allowed page.
