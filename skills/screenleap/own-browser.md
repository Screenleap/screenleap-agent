# Share the agent's own browser

Read this when you already run your own Playwright, Puppeteer, or Chrome. Otherwise use `screenleap open`, which is best for sign-ins.

## Playwright

Playwright talks to Chrome over a pipe, so launch it with a debugging port on a free port, plus the options that hide the automation markers the way `screenleap open` does:
```python
import socket
s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
browser = p.chromium.launch(channel="chromium", ignore_default_args=["--enable-automation"], args=[f"--remote-debugging-port={port}", "--disable-blink-features=AutomationControlled"])
probe = browser.new_page(); ua = probe.evaluate("navigator.userAgent").replace("HeadlessChrome", "Chrome"); probe.close()
context = browser.new_context(user_agent=ua)
```
In Node, launch the same way, then apply the same user agent fix:
```js
const browser = await chromium.launch({ channel: 'chromium', ignoreDefaultArgs: ['--enable-automation'], args: [`--remote-debugging-port=${port}`, '--disable-blink-features=AutomationControlled'] })
```
Then hand it off:
```bash
screenleap open -cdp http://127.0.0.1:<port>
screenleap share -message "Sign in, then press Done" -wait -json   # waits; keep using the same Playwright page after done
```
- Without those options, `navigator.webdriver` is true and the user agent says "HeadlessChrome", and some sign-in pages refuse. The user agent fix is needed only in headless mode. Close the probe page as shown, since the share follows the newest page.
- The share shows each page at its context's viewport, so `-size` and `-headed` don't apply. It follows the newest page in any context.
- `screenleap stop` ends the share, and `screenleap close` lets go of Playwright's browser and leaves it and its pages open, so keep using the same page objects after a share.
- Chromium only, not Playwright's Firefox or WebKit.
- A page that asks for a passkey here waits for Chrome's own dialog, which the share never shows, until the page reloads. Use `screenleap open` for sites that sign in with passkeys.

## When the person only watches

`screenleap list` and `screenleap view` find a Chrome an agent started with a debugging port on their own, as `cdp-<port>`, and its agent session's page shows it beside the session. Where `remote-access` runs, the account's Agents page lists it too. `screenleap close cdp-<port>` takes it off every list and leaves it open. So `open -cdp` isn't needed for the person to watch. It is needed to hand the browser over with `share` and `wait`. Playwright's default pipe launch has no port, so launch it as above.

## Other ways to open a debugging port

- **Puppeteer** already listens on one. Pass `browser.wsEndpoint()` to `-cdp`.
- **Chrome by hand.** Chrome 136 and later ignore the port on the everyday profile, so always give a separate `--user-data-dir`. On Linux run `google-chrome`, and on Windows `"C:\Program Files\Google\Chrome\Application\chrome.exe"`, with the same two flags. Edge takes them too, as `"/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"`, `microsoft-edge`, or `msedge.exe`.
  ```bash
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --remote-debugging-port=9222 --user-data-dir="$HOME/.chrome-agent"
  curl -s http://127.0.0.1:9222/json/version     # prints webSocketDebuggerUrl when the port works
  ```
- **Keep the port on 127.0.0.1**, which is the default. Anyone who reaches it controls that browser and its sign-ins, so never add `--remote-debugging-address=0.0.0.0`. Every user of this computer can reach 127.0.0.1, so don't run a signed-in browser on a computer shared with people you don't trust.
