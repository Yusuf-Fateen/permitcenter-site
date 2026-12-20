# PermitCenter landing page

The marketing site for [PermitCenter](https://permitcenter.org), one front door for every permit. The product itself lives in a separate repo.

**Live:** https://permitcenter.org

## Overview

The whole site is one self-contained `index.html` (HTML, CSS and JavaScript), with no framework and no build step. To preview it, open the file in a browser, or run `python3 -m http.server 8000` and go to http://localhost:8000.

## Deploying

The site is hosted on GitHub Pages from the default branch. Pushing deploys automatically.

- The new version is usually live within 1–2 minutes. Check the **pages build and deployment** run in the Actions tab.
- Pages are cached for up to about 10 minutes. Use a hard refresh (Cmd+Shift+R) or a private window to see changes right away.
- The custom domain is set in **Settings → Pages**. Don't delete the `CNAME` file if the repo has one.

## Demo form

Submissions are emailed through [FormSubmit](https://formsubmit.co). The destination address is the `EMAIL` constant in the script.

- FormSubmit sends the email but often never replies to the browser. So the page shows success right away and sends the request in the background (`keepalive: true`). Failures only appear in the browser console.
- FormSubmit needs a one-time activation from the inbox before it delivers anything. Moving to a new domain may require activating again.

## Editing the hero permit sheets

Each permit is one `<g class="sheet">` group in the hero SVG, plus one matching entry in the `P` array in the script. Keep them in the same order:

```js
{n:"Health permit", s:"Restaurant · food facility plan check",
 a:"All 6 documents checked", c:"Health inspection booked", d:"Pre-opening · Mon 9:00 AM"}
```

`n` and `s` fill the caption under the sheet, `a` is the first chip's second line, and `c` and `d` fill the second chip. The navigation dots are generated from `P` automatically.

To add a sheet, copy an existing group, including its stamp, and leave the top-right corner clear for the stamp. Keep drawings axis-aligned, without rotated sheets, so the edges stay crisp.
