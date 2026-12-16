# AutoParts — static site

This folder is the whole site. No build step, no server code, nothing to install.

```
index.html      the page; loads main.css and main.js
main.css        the stylesheet, including the self-hosted fonts
main.js         the app bundle (React app, ~3 MB)
assets/         114 images, fonts, icons and the 3D model (~4.8 MB)
404.html        catches unknown paths and forwards them to the app
robots.txt      crawler rules
sitemap.xml     230 URLs, generated from one domain value (see below)
README.md       this file
```

Total size: about 8 MB.

## Deploy to GitHub Pages

1. Create an empty repository on GitHub, for example `autoparts`.
2. Copy the contents of this folder (not the folder itself) into the repository root:
   ```
   git clone https://github.com/<username>/autoparts.git
   cd autoparts
   cp -r /path/to/this/folder/. .
   git add -A
   git commit -m "AutoParts site"
   git push origin main
   ```
   `index.html` must sit at the repository root. That is what makes the subpath URL work.
3. In the repository: Settings -> Pages.
   - Source: "Deploy from a branch"
   - Branch: `main`, folder `/ (root)`
   - Save.
4. Wait a minute or two. The site appears at:
   ```
   https://<username>.github.io/autoparts/
   ```
   If the repository is named `<username>.github.io`, the URL is `https://<username>.github.io/`.

No edits are needed for the repository-name subpath: every reference in `index.html`, `404.html` and `main.js` is relative, and there are no absolute paths such as `/assets/...`.

## Setting the domain: one line

Every absolute URL on the site comes from a single value. In the source folder open
`src/site.config.json` and replace the placeholder:

```
{ "origin": "https://REPLACE-WITH-YOUR-DOMAIN" }
```

Then run `node src/scripts/make-sitemap.mjs site` (the folder that holds `index.html`).
That rewrites all 230 URLs in `sitemap.xml` and adds the `Sitemap:` line to `robots.txt`.
Until the origin is set, `robots.txt` deliberately advertises no sitemap, so nothing
points a crawler at a domain that does not exist.

The app's canonical link and social URLs are relative, so they follow whatever host the
page is served from; they do not need the domain and keep working at a domain root or
under `/repo/`. A link preview fetched by a crawler that does not run JavaScript shows
the static `og:title` and `og:description` in `index.html`; the `og:image` is set at
runtime, so add a static absolute `og:image` tag to `index.html` if you want a picture
in those previews.

## Links and routing

Routes live in the query string: `?p=/en/p/tiel-faramel-amami`. A deep link such as
`https://<username>.github.io/autoparts/en/p/tiel-faramel-amami` lands on `404.html`, which
rewrites it to `https://<username>.github.io/autoparts/?p=/en/p/tiel-faramel-amami` and the
app opens that page. In-app navigation updates the address bar the same way, so the browser
back button and copied links work. A route that does not exist shows the site's own
"not found" page.

## What is demo data

Prices, stock, OEM numbers, ratings, sales counts and the fitment table are demo data for
this build, as the bar under the header says. The "بيانات المتجر الرسمية" block on the
contact page is deliberately empty and marked "محتاج يتضاف" — legal name, commercial
registration, tax card, registered address and official email have to come from the store
owner.

## Notes

- Each page sets its own document title and meta description in the language of the page, including category and product pages, plus Product structured data on product pages.
- The Arabic face is IBM Plex Sans Arabic (SIL Open Font License 1.1), self-hosted in `assets/` as six woff2 files (Arabic and Latin subsets, weights 400/600/700). No CDN is used.
- Custom domain: add a file named `CNAME` containing the domain, and point the domain's DNS at GitHub Pages.

## Local preview

```
python3 -m http.server 8080
```

Then open http://127.0.0.1:8080/ . Opening `index.html` directly from the filesystem (`file://`) does not work, because the browser blocks the bundle from that origin.
