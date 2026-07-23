# Tanner Turnpaugh — personal site

A clean, static personal academic site (plain HTML/CSS, no build step). Hosted free on GitHub Pages.

## Files

- `index.html` — home / about + news
- `research.html` — working papers
- `cv.html` — curriculum vitae
- `assets/css/style.css` — all styling (colors live at the top under `:root`)
- `.nojekyll` — tells GitHub Pages to serve the files as-is

## Before you publish — fill in the placeholders

Search the `.html` files for these and replace them:

- `YOUR-GITHUB` in `index.html` → your GitHub username (or delete that `<li>`)
- **Photo (optional):** put a square image at `assets/photo.jpg`, then in `index.html`
  swap the `<div class="avatar-fallback">TT</div>` for the `<img>` line noted just above it.
- **CV PDF (optional):** put your CV at `assets/files/cv.pdf`, then uncomment the
  download link near the top of `cv.html`.

## Deploy to GitHub Pages (one time)

1. Create a new **public** repo on GitHub named exactly `YOURUSERNAME.github.io`.
2. Push this folder to it (see commands below), or drag-and-drop the files on github.com.
3. Wait ~1–2 minutes. Your site is live at `https://YOURUSERNAME.github.io`.

```bash
cd "C:/AI/academic-website"
git init
git add .
git commit -m "Initial site"
git branch -M main
git remote add origin https://github.com/YOURUSERNAME/YOURUSERNAME.github.io.git
git push -u origin main
```

Then in the repo on GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `root`** (this is usually the default for a `*.github.io` repo).

## Update later

Edit the `.html` files and push again:

```bash
git add .
git commit -m "Update content"
git push
```
