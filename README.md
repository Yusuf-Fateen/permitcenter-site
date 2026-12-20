# PermitCenter website

The marketing site for [PermitCenter](https://permitcenter.org), one front door for every permit. The product itself lives in a separate repo.

**Live:** https://permitcenter.org

## Structure

Plain HTML, CSS and JavaScript modules. There's no framework and no build step: GitHub Pages serves the files as they are.

```
index.html                 Landing page
permits/index.html         Permit catalog (/permits/): search and filter every permit
assets/
  css/base.css             Shared: colors, type, buttons, dark band, nav, footer, search box
  css/home.css             Landing page only
  css/permits.css          Catalog page only
  js/site.js               Shared: <pc-nav> and <pc-footer>, cursor glow on dark bands
  js/permit-search.js      Shared: permit search, highlighting, permit rows
  js/form.js               Demo form
  js/home.js               Landing page: hero sheets, timeline, permit tabs and search
  js/permits.js            Catalog page
  data/permits.js          The permit catalog both pages read
```

To add a page, give it the two shared pieces: link `base.css`, load `site.js`, and put `<pc-nav>` and `<pc-footer>` in the body. Nav and footer links are in `LINKS` in `site.js`.

## Run it locally

The pages use JavaScript modules and paths from the site root, so open them through a local server, not by double-clicking:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploying

Pushing to the default branch deploys through GitHub Pages, usually within 1–2 minutes. Check the **pages build and deployment** run in the Actions tab. Pages are cached for up to about 10 minutes, so use a hard refresh (Cmd+Shift+R) or a private window to see changes. The custom domain is set in **Settings → Pages**. Don't delete the `CNAME` file if the repo has one.

## Permit data

Everything about permits comes from `assets/data/permits.js`:

- `PERMITS`: one entry per permit, with `id`, `domain`, `category`, `name`, `when`, `issuer`, `ca` (California example) and `renewal`. The `id` is used in links like `/permits/#health-permit-to-operate`, so keep it stable once published.
- `DOMAINS`: the types, with their labels and descriptions.
- `HIDDEN_DOMAINS`: types kept in the data but not shown. Professional licenses are hidden, because people hold those, not projects.
- `FEATURED`: the tabs on the landing page and the 8 permits each tab shows.

Search synonyms, such as "liquor" also finding "alcohol", are in `SYNONYMS` in `permit-search.js`.

## Demo form

Submissions are emailed through [FormSubmit](https://formsubmit.co). The destination address is `EMAIL` in `form.js`.

- FormSubmit sends the email but often never replies to the browser. So the page shows success right away and sends the request in the background (`keepalive: true`). Failures only appear in the browser console.
- Input is cleaned and rate-limited in the browser. That stops casual abuse but not someone sending requests to FormSubmit directly.
- FormSubmit needs a one-time activation from the inbox. Moving to a new domain may require activating again.

## Hero permit sheets

Each permit in the hero is one `<g class="sheet">` group in the SVG in `index.html`, plus one matching entry in the `P` array in `home.js`, in the same order. To add one, copy an existing group, including its stamp, and leave the top-right corner clear for the stamp. Keep drawings axis-aligned, without rotated sheets, so the edges stay crisp.
