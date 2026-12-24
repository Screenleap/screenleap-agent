---
name: screenleap-integration
description: Add Screenleap to a website, so its owner can share a screen with a visitor from their own site. Use when someone asks to add, install, move, check, or fix Screenleap's website integration, its button, or its screenleap.js line of code. Covers plain HTML, WordPress, Wix, Squarespace, Webflow, Shopify, Next.js, React, Vue, Lovable, v0, and other site builders and frameworks.
---

# Add Screenleap to a website

Screenleap's website integration is one line of code. It puts a small round button in the corner of the site. The owner starts a session from it, and visitors join on the same page with nothing to install.

Your job is to put that line on every page, once, and check it. Change nothing else on the site.

## 1. Get the line

The owner's prompt usually has the line already. Use it exactly as given:

```html
<script async src="https://integration.screenleap.com/screenleap.js" data-param="userId=12345"></script>
```

- `data-param` holds `userId=<number>` for one person or `companyId=<number>` for a whole company. The number is public, so it is safe in the page's code.
- **No line and no number?** Don't guess one. Ask the owner to sign in at https://www.screenleap.com/integration/start, type their website's address, and send you the line it shows.
- Never ask for the owner's Screenleap password or a token. Nothing here needs one.

## 2. Look for one that's already there

Search the site's code for `screenleap.js`. If the same line is there, don't add another: go to step 4. If one is there with a different number, ask the owner which account to use.

## 3. Put the line on every page

It goes in the one place every page shares, just before `</body>`.

**When you can edit the code,** find the site's kind:

| Site | File | What to add |
|---|---|---|
| Plain HTML | the shared footer file, or every `.html` page when there is none | the line, just before `</body>` |
| React, Vue, or Svelte with Vite, and Lovable or Bolt apps that have an `index.html` | `index.html` in the project's root | the line, just before `</body>` |
| Next.js, App Router, and v0 | `app/layout.tsx` or `src/app/layout.tsx` | the line as JSX, inside `<body>` after `{children}` |
| Next.js, Pages Router | `pages/_app.tsx` or `src/pages/_app.tsx` | the line as JSX, after `<Component />`, with both inside `<>` and `</>` |
| React Router, Remix, or TanStack Start | `app/root.tsx`, `src/routes/__root.tsx`, or `app/routes/__root.tsx` | the line as JSX, at the end of `<body>` |
| Angular | `src/index.html` | the line, just before `</body>` |
| SvelteKit | `src/app.html` | the line, just before `</body>` |
| Nuxt | `nuxt.config.ts` | the `app.head` entry below |
| Astro, Hugo, Jekyll, Eleventy | the base layout every page uses | the line, just before `</body>`. In Astro, add `is:inline` to the tag |
| PHP, Rails, Laravel, Django | the shared footer or base layout template | the line, just before `</body>` |

In Next.js, use the plain `<script>` line, not the `next/script` component. That component leaves the line out of the page's HTML, so the owner's "Check my website" button can't find it.

Nuxt:

```ts
app: { head: { script: [{ src: "https://integration.screenleap.com/screenleap.js", async: true, "data-param": "userId=12345", tagPosition: "bodyClose" }] } }
```

In a React, Vue, or Svelte app, don't put the line in a component that some pages show and others don't, and don't add it with `dangerouslySetInnerHTML` or `v-html`. A browser never runs a script added that way, and shows no error.

**When the owner edits the site in a website builder,** give them these steps with their own line filled in:

- **WordPress:** in the dashboard, open Plugins, then Add New Plugin. Search for "WPCode", then click Install Now and Activate. Open Code Snippets, then Header & Footer. Paste the line into the Footer box and click Save Changes. A site on WordPress.com needs a paid plan to add a plugin.
- **Wix:** open the site's dashboard, then Settings, then Custom Code, then click Add Custom Code. Paste the line, choose All pages, then Body - end, and click Apply. Wix needs a paid Premium plan with the owner's own web address.
- **Squarespace:** click Pages, scroll down to Custom Code, then click Code Injection. Some sites call it Website Tools. Paste the line into the Footer box and click Save. It is on the Core, Plus, and Advanced plans.
- **Webflow:** open the site's settings, then the Custom code tab. Paste the line into the Footer code box, click Save changes, then publish. It needs a paid plan.
- **Shopify:** open Online Store, then Themes. Open the menu beside the theme, choose Edit code, then open `theme.liquid`. Paste the line on its own line just above `</body>` and click Save.
- **GoDaddy's website builder:** it keeps added code inside a small box on one page, so the button can't show. Tell the owner that, and that they can still share a screen with a link from their Screenleap account.
- **Another builder:** look in its settings for "custom code", "code injection", or "footer code" that goes on every page.

**When the site sends a Content-Security-Policy** (a header, or a `<meta>` tag in the page), add these to it and leave the rest as it is. When it has no such directive, add one that starts with what its `default-src` allows:

| Directive | Add |
|---|---|
| `script-src`, `font-src`, `frame-src` | `https://*.screenleap.com https://d2e4kn0wu3avrd.cloudfront.net` |
| `style-src` | the same two, and `'unsafe-inline'` |
| `img-src` | the same two, and `https://s3.amazonaws.com data: blob:` |
| `media-src`, `worker-src` | the same two, and `blob:` |
| `connect-src` | the same two, and `wss://*.screenleap.com:* https://s3.amazonaws.com` |

- **`script-src` has `'strict-dynamic'`:** the addresses are ignored, so also put the site's nonce on the line, the way its other scripts get theirs.
- **`style-src` has a nonce or a hash:** a browser then ignores `'unsafe-inline'` and the button doesn't show. Showing it means taking the nonce or hash out of `style-src`, so ask the owner first.
- **`'unsafe-inline'` loosens the site's rule for styles.** Tell the owner when you add it.

## 4. Check it

1. **The line is in the page.** Build or run the site and look at a page's HTML as the server sends it, such as with `curl`. The `<script>` tag should be there once, with its `data-param`. "Check my website" on the owner's setup page looks for it there.
2. **Screenleap allows the site's address.** Ask as the site would, with its own number, address, and path:

   ```bash
   curl -s -H "Origin: https://example.com" "https://www.screenleap.com/v2/integration-settings?userId=12345&refererPath=/"
   ```

   For a company, use `companyId=` in place of `userId=`. An `"allowedUrl"` in the answer means the address is allowed. When it is missing, see "The button doesn't show" below.
3. **The button shows.** Once the site is published, open it at its `https://` address with `?screenleap-role=presenter` at the end. A round button shows in the bottom corner.

The button works only on `https://` pages at an address the owner allowed. So on `http://localhost` it shows an error in place of working, and that is expected. Don't change the site to get rid of it.

If you can't open the site or run a command, say so and ask the owner to click "Check my website" at https://www.screenleap.com/integration/start.

## 5. Tell the owner how to use it

1. Open `https://example.com/?screenleap-role=presenter`, with their own address, and bookmark it. It is their way in.
2. Click the round button in the corner. If it asks you to sign in, sign in and click it again.
3. Tell them what to say so people can join. Use the words in the owner's prompt when it has them. Otherwise say that it depends on what the owner chose at https://www.screenleap.com/integration/start: people type a code, open a link, give their name, or join automatically.

Say which file or setting you changed, and whether they still need to publish the site.

## The button doesn't show

Look at the browser's console first, then go down this list:

- **No request for `screenleap.js`.** The line isn't in the published page, or a component or builder removed it. Go back to step 3.
- **`screenleap.js` is refused by the Content-Security-Policy.** Add the addresses in step 3.
- **No `"allowedUrl"` in step 4's answer.** Either the address isn't allowed yet or the account is on the free plan. The owner signs in at https://www.screenleap.com/integration/start and types the site's address there, which allows it with and without `www.`. Another subdomain, such as `app.example.com`, has to be typed there too. Website integration comes with every paid plan: https://www.screenleap.com/pricing
- **It shows for the owner and not for visitors.** That is usually how the owner set it up. Visitors see the button only when they join by typing a code. Otherwise they see a box asking their name, or nothing until a session starts.
- **Still nothing.** Send the owner to https://www.screenleap.com/support with the page's address and the console's error.

## Changing how it looks or works

- **The button's picture, color, corner, words, and how visitors join:** the owner changes these at https://www.screenleap.com/integration/start. The line of code stays the same, so don't edit it for this.
- **Different settings on one page:** add them to that page's `data-param`, joined with `&` and URL-encoded, such as `userId=12345&allowChat=true`. Every setting is listed at https://www.screenleap.com/integration/advanced
- **Start a session from the site's own button:** call `screenleap.startSharing()` when it is clicked, on a page that has the line.
- **The owner and visitors on different pages:** add the same `roomId` to both lines, such as `userId=12345&role=presenter&roomId=demo` on the owner's page and `userId=12345&roomId=demo` on the visitors' page. The room's name can be anything, and it shows in the page's code, so keep private details out of it.
- **Never put `userAutoLoginToken` on a page anyone can open.** It signs in whoever reads the page's code.
