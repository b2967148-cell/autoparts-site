# AutoParts — storefront

**Everything at the root of this repository is build output. Do not edit it.**

`index.html`, `404.html`, `main.js`, `main.css`, `assets/`, `sitemap.xml` and `robots.txt`
are generated from the source. Any change made to those files is overwritten by the next
build, and editing them by hand is how a site ends up with a stylesheet that no longer
matches its bundle.

The source is in `src/`. That is the only place to make changes.

## What is where

```
index.html      generated page shell; loads main.css and main.js
main.js         generated app bundle (React, minified)
main.css        generated stylesheet, including the self-hosted fonts (minified)
assets/         generated images, fonts, icons and the 3D model
404.html        generated; forwards unknown paths into the app's route form
sitemap.xml     generated; 250 URLs built from one origin value
robots.txt      generated
src/            the source. This is what you edit.
```

Inside `src/`:

```
main.tsx            entry point; mounts the app and imports the styles
App.tsx             app shell: header, navigation, drawers, router, stores
pages-*.tsx         one file per page: home, shop, product, cart, request
ui.tsx              shared pieces: cards, breadcrumbs, icons, stock pill
data.ts             the catalogue — every product, in one file
photos/             product and category images, one file per product
style.css           layout and components
motion.css          the motion system: durations, easings, distances, stagger
motion.ts           the single IntersectionObserver that reveals sections
i18n.tsx            language switch and UI strings
localize.ts         Arabic/English name and copy lookups
site.config.json    the one origin value used for absolute URLs
scripts/            build helpers (see below)
```

## Where the catalogue lives

`src/data.ts` holds all 79 products: id, Arabic and English name, category, brand, OEM
number, price, stock, warranty months, fitment rows and specifications. Product images are
one file per product under `src/photos/p/`, mapped to ids in `src/product-photos.ts`.
To change a price or add a part, edit `src/data.ts`. Never edit the numbers inside `main.js`.

## How the build is produced

1. The build service compiles `src/` into `main.js`, `main.css` and content-hashed files
   under `assets/`.
2. The export step copies `index.html`, `404.html` and `robots.txt` in, regenerates
   `sitemap.xml` from the origin in `src/site.config.json`, minifies `main.js` and
   `main.css`, and stamps both asset URLs with `?v=<hash of the two files>` so a cached
   stylesheet can never be paired with a new bundle.
3. That output is committed to the root of this repository. Nothing else is needed to
   deploy: there is no server code and nothing to install.

`sitemap.xml` and the `Sitemap:` line in `robots.txt` are written by
`node src/scripts/make-sitemap.mjs <folder-holding-index.html>`, reading the single origin
value in `src/site.config.json`. Run it from the source, never edit the XML by hand.

## Deploy to GitHub Pages

1. Commit the contents of this repository to `main`. `index.html` must sit at the root.
2. Repository Settings → Pages → Source: "Deploy from a branch", branch `main`, folder
   `/ (root)`.
3. The site appears at `https://<user>.github.io/<repo>/`.

No edits are needed for the repository-name subpath: every reference in `index.html`,
`404.html` and `main.js` is relative.

Custom domain: add a file named `CNAME` containing the domain, and point DNS at GitHub
Pages.

## Routes

Routes live in the query string: `?p=/en/p/tiel-faramel-amami`. A deep link such as
`https://<user>.github.io/<repo>/en/p/tiel-faramel-amami` lands on `404.html`, which
rewrites it to `?p=/en/p/tiel-faramel-amami` and the app opens that page. In-app navigation
updates the address bar the same way, so the back button and copied links keep working.

## What is demo data

Prices, stock, OEM numbers, ratings, sales counts and the fitment table are demo data for
this build, and the site says so under the header. The official store block on the contact
page is deliberately empty and marked "محتاج يتضاف": legal name, commercial registration,
tax card, registered address and official email have to come from the store owner.

## Notes

- The Arabic face is IBM Plex Sans Arabic (SIL Open Font License 1.1), self-hosted in
  `assets/`. No CDN.
- Each page sets its own title and meta description in the page's language, plus Product
  structured data on product pages.
- Opening `index.html` from the filesystem (`file://`) does not work: the browser blocks
  the bundle from that origin. Serve the folder instead:
  `python3 -m http.server 8080` and open `http://127.0.0.1:8080/`.
