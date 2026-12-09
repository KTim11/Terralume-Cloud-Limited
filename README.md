# Terralume Cloud Limited — website

Marketing site for Terralume Cloud Limited, a Hong Kong multi-cloud solutions and cloud services
provider working across AWS, Microsoft Azure, Google Cloud, Alibaba Cloud, Tencent Cloud,
Huawei Cloud and BytePlus (Volcengine 火山引擎 in mainland China).

Plain HTML, CSS and JavaScript: no framework, no build step, no CDN.

## Folders

| Path | What it is |
|---|---|
| `design/` | Design lab (code instead of Figma). `components.html` tests single components; `index.html`, `services.html`, `solutions.html`, `about.html` and `contact.html` are the page drafts. |
| `design/assets/partners/` | Official partner logos (see the README there). |

The production pages (`index.html`, `assets/`, service pages and so on) are added in the build phase.

## Preview locally

```sh
python -m http.server 8080 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8080/design/index.html>. Opening the files directly (`file://`) also works.

## Design notes

- The page is "a day in the sky": dawn hero, daylight content, dusk, a night-sky network map and a sunrise footer.
- Body text keeps at least 4.5:1 contrast on every background; motion respects `prefers-reduced-motion`.
- Partner names and logos are trademarks of their owners and are used with permission.
