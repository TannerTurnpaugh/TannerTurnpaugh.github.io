# Tanner Turnpaugh — personal site

A static personal academic site (plain HTML/CSS, no build step), hosted free on GitHub Pages
at **https://tannerturnpaugh.github.io**. Editorial "Classical" design: Cormorant Garamond
headings over Lora body, a phthalo-green accent on warm sand, light/dark toggle.

## Files

- `index.html` — home / about + selected research + recent Substacks
- `research.html` — working papers and works in progress
- `cv.html` — curriculum vitae (links to the PDF)
- `art.html` — art-minor gallery
- `assets/css/ds.css` — the design system (tokens, type, components; imports the Google Fonts)
- `assets/css/theme.css` — palette overrides (sand + phthalo green) and dark mode. **Colors live here.**
- `assets/js/theme-toggle.js` — the light/dark button
- `assets/js/substack.js` — fills the "Recent Writing" list from `substack.json`
- `assets/files/cv.pdf` — the downloadable CV
- `assets/art/` — put artwork images here (see the README inside)
- `substack.json` — latest Substack posts, refreshed daily by the workflow below
- `.github/workflows/update-substack.yml` + `scripts/fetch-substack.mjs` — the daily sync
- `.nojekyll` — serve files as-is

## Recent Writing (automatic)

`substack.json` is refreshed every day by a GitHub Action that reads your Substack RSS feed.
The site reads that file; if it's empty it falls back to fetching the feed live.

**One-time setup (required for the Action to commit):**
On GitHub → the repo → **Settings → Actions → General → Workflow permissions** →
select **Read and write permissions** → Save. Without this the daily job can fetch but can't push.

You can also run it on demand: **Actions → "Update Substack posts" → Run workflow**.

## Editing

- **Colors:** edit the tokens at the top of `assets/css/theme.css`.
- **Text:** edit the `.html` files directly.
- **Art:** drop images in `assets/art/` and follow the comment near the top of `art.html`.
- **CV PDF:** replace `assets/files/cv.pdf` (the CV page links to it).

## Deploy an update

```bash
cd "C:/AI/academic-website"
git add .
git commit -m "Update site"
git push
```

Live within ~1–2 minutes. Hard-refresh if the browser caches old CSS.
