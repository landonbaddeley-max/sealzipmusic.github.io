# seal.zip — official website

Single-page site (Home · Music · About · Contact) featuring the album VIRTUAL ANEMOIA and the single OBSESSION.
Plain HTML, CSS and JavaScript: no build step, no backend, ready for GitHub Pages.

## Publish on GitHub Pages
1. Create a repository (for example `seal-zip`) and upload **everything in this folder**, keeping `index.html` at the top level.
2. Settings → Pages → *Deploy from a branch* → `main` / `(root)` → Save.
3. Your site appears at `https://YOUR-USERNAME.github.io/seal-zip/` after about a minute.
4. Optional: put that address in `siteUrl` in `js/config.js` and uncomment the three `canonical` / `og:` lines near the top of `index.html`.


## Artist information and contact (legal name + email)

**Everything about the artist lives in one file: `js/artist-info.js`.**

```js
window.SEALZIP_ARTIST = {
  name: "seal.zip",
  description: "Independent experimental electronic music inspired by nostalgic digital worlds.",
  legalName: "",   // <- your legal name, between the quotes
  email: ""        // <- your contact email, between the quotes
};
```

- **Legal name** is stored in `js/artist-info.js`, field `legalName`. It appears in the Contact section, on the "LEGAL NAME" row.
- **Contact email** is stored in `js/artist-info.js`, field `email`. It appears in the Contact section, on the "EMAIL" row, as a clickable `mailto:` link. It is also added to the page's search-engine data (JSON-LD).
- `name` and `description` appear in the About card, the Contact card and the "official website" statements.
- Edit only the text between the quotation marks; keep the quotes and the comma at the end of each line.
- Empty fields show a neutral blank box. Nothing on the page says "to be confirmed".
- If the email is not a valid address (for example it is missing the `@`), it is shown as plain text without a link, and the browser console explains why.
- After editing on GitHub, wait 1-10 minutes and hard-refresh (Ctrl/Cmd+Shift+R). GitHub Pages caches files briefly.

**These values are never overwritten by other updates.** Links, releases and design are in other files (`config.js`, `index.html`, `main.js`, `style.css`). If you receive a new version of the site, keep your own copy of `js/artist-info.js` (or copy your two values back into it).

Moving from an earlier version: if you had typed a legal name or email into `contact` in `js/config.js`, copy them into `js/artist-info.js`. The old `contact` block is no longer read.

## What to fill in before you publish
Open `js/config.js`:
- Your legal name and contact email are **not** in this file. They are in `js/artist-info.js` (see the next section).

The Spotify and YouTube links are already set (`js/config.js` and written directly into `index.html`).
To change them later, search for `open.spotify.com` / `youtube.com/@sealzipmusic` in `index.html`, and update `config.js` as well.

## Files
```
index.html               the page
css/style.css            all styling (colors/fonts at the top)
js/config.js             streaming links + OBSESSION Spotify link
js/artist-info.js        ARTIST INFO: name, description, legal name, contact email
js/main.js               sounds, counter, Easter eggs
assets/virtual-anemoia.png   the official artwork, untouched (2000×2000)
assets/album/            web-sized copies of the artwork (1000 px and 600 px JPEG) used on the page
assets/obsession/        the OBSESSION single cover
assets/mii/              the Mii mascot renders (only trimmed of empty margins)
assets/fonts/            Dela Gothic One + DotGothic16 (SIL OFL), self-hosted
```

## OBSESSION (new single)
The single has its own section (nav tab **OBSESSION**, a teaser band on the homepage and a ticker line). It says it is **out now on YouTube**, with no link, as requested. The Spotify button says "available soon".

When OBSESSION reaches Spotify: open `js/config.js`, paste its Spotify link into `obsession.spotify`, and upload the file. The Spotify button then becomes a real link.

- The cover is `assets/obsession/obsession-cover.png` (609×609). If you have a larger version, replace the file with the same name.
- Track titles are plain text in `index.html` (search for `obs-tracks`).
- There is no player, visualizer or audio anywhere on the site, and no release date, genre or description.

## Notes
- The visitor counter counts visits from the visitor's own browser (there is no server).
- Menu sound effects are off by default (SFX button).
- Five hidden Easter eggs; the footer shows `SECRETS FOUND 0/5`.
