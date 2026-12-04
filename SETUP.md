# Bajan Song Book – setup guide

## What's in this folder

| File | What it does |
|---|---|
| `index.html` | The app (logo embedded inside) |
| `manifest.webmanifest` | Lets phones install it as an app |
| `sw.js` | Service worker – makes it work offline |
| `icons/` | App icons for the home screen |
| `scripts/build-site.mjs` | Merges all songs into one `songs.json` |
| `.github/workflows/deploy-pages.yml` | Runs the build and publishes the site automatically |
| `.gitignore` | Keeps the build folder `_site/` out of the repo |

Your existing `songs/` folder stays exactly as it is:

```
songs/
  ஐயப்பன்/
    சுவாமியே சரணம்.txt
  கருப்பண்ண சுவாமி/
    ....txt
```

## One-time setup (about 5 minutes)

1. **Upload the files** to the root of the `Hanojithan/bajan-book` repo (replace the old `index.html`).
   - On github.com: *Add file → Upload files*, then drag in everything from this folder.
   - The `.github` folder is hidden on Mac/Linux. If the upload skips it, create the file by hand:
     *Add file → Create new file*, name it `.github/workflows/deploy-pages.yml`, and paste the contents.
2. **Turn on GitHub Pages:** repo **Settings → Pages → Build and deployment → Source: _GitHub Actions_**.
3. **Run it once:** open the **Actions** tab → *Build & deploy song book* → **Run workflow** (or just push any change).
4. After about 1 minute the site is live at:
   **https://hanojithan.github.io/bajan-book/**

The repo must be **public** for GitHub Pages on a free account.

## Adding or editing songs

Commit a `.txt` file inside `songs/<category>/`. The Action rebuilds and publishes the site automatically (about 1 minute).
Phones get the new songs the next time they open the app with internet.
The folder name must match the category name in `index.html` exactly (for example `கருப்பண்ண சுவாமி`).

## Installing on phones

- **Android (Chrome):** open the site and tap **📲 Install app**, or use the browser menu → *Install app* / *Add to Home screen*.
- **iPhone (Safari):** tap **Share → Add to Home Screen**.

After the first visit, all songs work **without internet**.

## Good to know

- **Favourites** are saved on each phone separately (they are not shared between people).
- **Keep screen on** works while a song is open in Chrome/Android and Safari on iOS 16.4 or later.
- **Full-screen button (⛶)** appears on Android and computers. iPhone Safari does not allow it, but the installed app already opens without browser bars.
- **Lyrics protection** blocks select-all, copy, long-press, right-click and printing.
  It stops casual copying, but it cannot stop screenshots or someone technical reading `songs.json`.
  Every website has this limit.

## Test locally (optional)

```bash
node scripts/build-site.mjs
cd _site && python3 -m http.server 8000
# open http://localhost:8000
```
