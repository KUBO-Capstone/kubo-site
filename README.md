# Kubo site

The promotional site for the Kubo app: Home, Features, Guide and Download.
Plain HTML, CSS and JavaScript. There is nothing to install or build.

## Look at it

Open `index.html` in a browser, or serve the folder:

    npx serve .

## Put it online

Upload the folder as it is to any static host (Render Static Site, Netlify,
Vercel, Cloudflare Pages, GitHub Pages). No build command; the publish
directory is the root.

Then, once it has an address, change `og:image` near the top of each page to
the full one (`https://your-domain/assets/images/share.jpg`). Messenger and
Facebook need that to show the picture when someone shares the link.

## English and Filipino

The switch in the header changes the whole page and is remembered in that
browser. The pages are written in English, and `fil.js` has the Filipino of
each text by its English, the way `fil.dart` does in the app.

When you change a text in a page, change its line in `fil.js` too: the English
there has to match exactly, bold tags and links included. A text with no match
stays in English. Text that a script writes goes through `t('...')` and is
marked `data-live` in the page.

## What to change when the app changes

| When | Change |
| --- | --- |
| A new APK is released | Nothing. The Download page asks the server for the version, and the button always gives the latest APK. |
| The server moves to another address | `kubo-mobile-app.onrender.com` in the four pages (legal links), the button in `download.html`, `download.js`, and the QR code. |
| The app gets on Google Play or iPhone | `download.html`, the "Which phones" answer in `index.html`, and lesson 1 in `guide.html`. |
| A screen looks different | Replace its picture in `assets/screens/` (640 × 1385, WebP). |

The header and footer are repeated in all four pages, so change them in each.

## Files

- `styles.css`: everything visual. Colours are at the top and match the app's.
- `lang.js`: switches between English and Filipino.
- `fil.js`: the Filipino text.
- `guide.js`: shows one lesson at a time and remembers which are done.
- `download.js`: shows the current version.
- `assets/images/*.svg`: the crates, baskets and field, drawn for this site.
  They have no text, so they need no Filipino.
- `assets/screens/`: the app's real screens, drawn from its code with made-up
  people, listings and prices.

## Credits

- Font: [Open Runde](https://github.com/lauridskern/open-runde), SIL Open Font
  License (`assets/fonts/OFL.txt`), trimmed to the characters used here.
- Maps in the screens: © OpenStreetMap contributors.
- Produce photos in the screens are public domain or CC0, so no credit is
  required. They come from rawpixel, the USDA, Wikimedia Commons (Obsidian
  Soul), WordPress Photos (Josh Pollock) and Flickr.
