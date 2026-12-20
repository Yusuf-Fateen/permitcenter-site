# PermitCenter landing page

The marketing site for [PermitCenter](https://permitcenter.org), one front door for every permit. Applicants find out what they need, submit complete applications the first time, and track them to approval. Cities and counties receive complete, pre-checked applications.

**Live:** https://permitcenter.org

The product itself lives in a separate repository. This repo only hosts the landing page.

## What's here

The whole site is one self-contained `index.html` (HTML, CSS and JavaScript, with no framework and no build step). Fonts (Sora and Inter) load from Google Fonts.

Page sections, in order:

| Section | Anchor | Notes |
|---|---|---|
| Hero | `#top` | Headline plus a clickable permit sheet that cycles through 8 permit types |
| Why permits stall | `#why` | The problem |
| How it works | `#how` | Four steps |
| Permit types | `#types` | Building & construction, and Business & restaurants |
| Tracking | `#track` | Sample status timeline |
| Who it's for | `#who` | Five audience cards |
| For government | `#gov` | Pilot pitch for cities and counties |
| FAQ | `#faq` | Uses `<details>`, so it works without JavaScript |
| Book a demo | `#demo` | Form that emails submissions (see below) |

## Run it locally

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploying

The site is hosted on **GitHub Pages** from this repo's default branch. Pushing to it deploys automatically.

- Each push starts a **pages build and deployment** run in the Actions tab. The new version is usually live within 1–2 minutes.
- GitHub Pages caches pages for up to about 10 minutes. Use a hard refresh (Cmd+Shift+R or Ctrl+Shift+R) or a private window to see changes right away.
- The custom domain is set in **Settings → Pages**, with HTTPS enforced. Don't delete the `CNAME` file if the repo has one.

### DNS (managed at Squarespace)

| Type | Host | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | yusuf-fateen.github.io |

The domain's SPF (`-all`) and DMARC (`reject`) records block all email from `@permitcenter.org`. Replace them before setting up email on the domain.

## Demo form

The form posts to [FormSubmit](https://formsubmit.co) via its AJAX endpoint, and submissions arrive by email. The destination address is the `EMAIL` constant at the top of the script.

- **Instant submit:** FormSubmit sends the email but often never replies to the browser. So the page shows the success message right away and sends the request in the background with `keepalive: true`, which lets it finish even if the visitor leaves the page. Failures are only logged to the browser console, so if demo emails stop arriving, check the console and FormSubmit.
- **Activation:** FormSubmit requires a one-time activation from the destination inbox before it delivers anything. Moving the site to a new domain may require activating again.
- **Spam:** there's a hidden honeypot field (`_honey`), and FormSubmit's captcha is turned off (`_captcha: "false"`).
- **Privacy:** the destination address is visible in the page source. FormSubmit supports a random alias string in place of the email address in the endpoint URL. Use it to keep the address out of the source.

## Editing the hero permit sheets

The hero illustration is one inline SVG with one `<g class="sheet">` group per permit. Clicking or tapping it (or pressing Enter or the arrow keys) moves to the next one in a loop.

To add or change a permit:

1. Add or edit a `<g class="sheet">` group in the SVG. Draw inside the sheet area and leave the top-right corner clear for the stamp. Copy the `<g class="stamp" …>` element from an existing sheet.
2. Add or edit the matching entry in the `P` array in the script, in the same order as the SVG groups:

   ```js
   {n:"Health permit", s:"Restaurant · food facility plan check",
    a:"All 6 documents checked", c:"Health inspection booked", d:"Pre-opening · Mon 9:00 AM"}
   ```

   `n` and `s` fill the caption under the sheet. `a` is the second line of the "Application complete" chip. `c` and `d` fill the second chip.

The navigation dots are generated from `P` automatically.

Keep the drawings axis-aligned, without rotated sheets. The hover parallax only moves in whole pixels. Together these keep the edges crisp and avoid jagged diagonals.

## Design notes

- **Colors:** slate blue `#0f2a4d`, `#24507f`, `#4f8bd6` and `#a9cbf5`. The stamp is red, `#c62828`.
- **Fonts:** Sora for headings, Inter for body text.
- **Light and dark mode:** both are supported through `light-dark()` CSS variables.
- **Reduced motion:** with `prefers-reduced-motion`, all animations are turned off.
