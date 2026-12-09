# Terralume Cloud Limited — website

Marketing site for Terralume Cloud Limited, a Hong Kong multi-cloud solutions and cloud services
provider working across AWS, Microsoft Azure, Google Cloud, Alibaba Cloud, Tencent Cloud,
Huawei Cloud and BytePlus (Volcengine 火山引擎 in mainland China).

Plain HTML, CSS and JavaScript: no framework, no CDN. Live at
<https://ktim11.github.io/Terralume-Cloud-Limited/> (GitHub Pages, from `main`).

## Folders

| Path | What it is |
|---|---|
| `*.html`, `*.css`, `*.js` | The English site: Home, Services, Solutions, About, Contact, legal pages and 404. |
| `zh-cn/` | The Simplified Chinese site. **Generated: do not edit by hand.** |
| `i18n/` | Builds `zh-cn/`: `zh-cn.json` holds the translations, `build.mjs` applies them. |
| `assets/` | Favicons, fonts and the official partner logos (see `assets/partners/README.md`). |

## Chinese pages

After changing an English page, rebuild the Chinese pages:

```sh
node i18n/build.mjs
```

It lists any English text without a translation: add it to `i18n/zh-cn.json` (or to `_keep` if it
stays in English, like brand names) and run it again. The Chinese headings use a cut-down copy of
Noto Serif SC (思源宋体); to refresh it when headings gain new characters, run `npm install` in
`i18n/` once and have Noto Serif SC installed.

## Preview locally

Open `index.html` in a browser, or serve the folder:

```sh
npx serve .
```

## Design notes

- The page is "a day in the sky": dawn hero, daylight content, dusk, a night-sky network map and a sunrise footer.
- Body text keeps at least 4.5:1 contrast on every background; motion respects `prefers-reduced-motion`.
- Partner names and logos are trademarks of their owners and are used with permission.
