# Terralume Cloud — Website Plan

Marketing site for a Hong Kong multi-cloud solutions and cloud services provider.
Pure HTML + CSS + JS. No framework, no build step. Deploys from GitHub (`KTim11/Terralume-Cloud-Limited`).

References: [cyphermaxsg.com](https://cyphermaxsg.com) and [aion.pokemoncloud.top](https://aion.pokemoncloud.top/).
We borrow their **structure and sales logic** (pain points → services → why us → process → coverage → FAQ → contact).
We do **not** copy their words, layout, brand or visuals.

Updated: 2026-12-07 (round 3: 7 providers incl. Azure, Telegram, logo marquee, Cloud Finder)

---

## 0. Workflow

| Phase | Output | Status |
|---|---|---|
| A. Plan | This file: sitemap, sections, components, content slots | ✅ Draft |
| B. Figma | Design system + key pages (desktop 1440, tablet 834, mobile 390). Done in code instead of Figma: `design/components.html` lab | 🔄 Round 1 (base components) |
| C. Build | Static pages in this repo, matching Figma | ⏳ |
| D. Launch | SEO, legal, form, deploy, domain | ⏳ |

---

## 1. Positioning

| Item | Draft (confirm with client) |
|---|---|
| Brand | Terralume Cloud Limited (short: Terralume) |
| Name idea | *Terra* (ground) + *lume* (light): we bring light to your cloud |
| Who buys | SMEs and scale-ups in HK and APAC with no platform team; companies entering or leaving mainland China; teams needing GPU/AI capacity |
| Region | Hong Kong HQ, serving Greater China + APAC |
| Promise (draft) | "Every cloud. One clear sky." Seven platforms, one team that runs them for you. |
| Tone | Calm, plain, honest. Short sentences. No fear selling. |
| Main CTA | **Book a free consultation** |
| Fast CTA | **Chat on Telegram** / **Email us** (`[[EMAIL]]`) |

How we differ from the references (so it is not a copy):

1. **Sky design language** — the page is a day in the sky. Hero at dawn, content in clear daylight, the
   network map at night (regions glow like stars), final CTA at sunrise. Neither reference does this.
2. **Cloud Finder** — a small JS tool: pick market + need (GPU, China access, low cost, compliance) →
   shows which of the seven clouds fit, with region names. Aion only says "ask our team".
3. **Sky map** — an interactive night-sky region map. Hover a "star" to see city + which clouds run there.
4. **Mainland China access page** — a real HK advantage (ICP filing help, cross-border links). The
   references mention it in one line.
5. **Weather-style status cards** — services shown as "forecast" cards (e.g. *Clear skies: 99.9% uptime*),
   used lightly, never cute in body copy.

---

## 2. Sitemap

```
/                                   Home
/services/index.html                Services overview
/services/migration.html            Cloud Migration
/services/managed-cloud.html        Managed Cloud (CloudOps, 24/7)
/services/finops.html               FinOps & Cost Control
/services/edge-security.html        CDN, DDoS & WAF
/services/ai-gpu.html               AI & GPU Cloud (model APIs, GPU instances)
/services/china-access.html         Mainland China Access (ICP, cross-border)
/services/accounts-billing.html     Cloud Accounts & Billing (reseller, credits, one invoice)
/partners.html                      Our 7 cloud partners
/network.html                       Global network (sky map + Cloud Finder)
/about.html                         About us + how we work
/contact.html                       Contact + consultation form
/legal/privacy.html                 Privacy policy (HK PDPO)
/legal/terms.html                   Terms of use
/legal/cookies.html                 Cookie policy
/404.html                           Not found ("lost in the clouds")
```

17 pages. Figma priority: **Home → one Service page → Network → Partners → Contact**.
Other pages reuse those templates.

### Main navigation

```
[Logo]  Services ▾   Partners   Network   About        [Telegram] [Book a consultation]
```

- **Services ▾** mega menu in 3 groups:
  - *Move* — Migration, China Access
  - *Run* — Managed Cloud, FinOps, Accounts & Billing
  - *Protect & grow* — Edge Security, AI & GPU
- Mobile (< 900px): hamburger → full-screen drawer that slides down like a cloud bank, accordions, CTAs pinned at bottom
- Header: transparent over the hero sky, turns frosted-glass white on scroll

### Footer

Cloud-edge top border (SVG). 4 columns: Services · Company (About, Partners, Network, Contact) · Contact (email, Telegram, address) · Legal.
Bottom row: logo, tagline, `© 2026 Terralume Cloud Limited`, company reg. no. `[[CR_NO]]`.
Partner trademark note: "AWS, Google Cloud, … are trademarks of their owners."

---

## 3. Home page — section by section

Time-of-day runs down the page. Column "Sky" is the background mood for Figma.

| # | Section | Sky | Content | Component |
|---|---|---|---|---|
| 1 | **Hero** | Dawn | Eyebrow: `Hong Kong · Multi-cloud for Asia-Pacific`. H1 (draft): "Every cloud. One clear sky." Sub: we plan, move, run and protect your cloud across seven platforms. CTAs: Book a consultation / See services. Soft layered clouds drift slowly (parallax). | `hero`, `cloud-layers` |
| 2 | **Partner strip** | Dawn → day | Looping logo marquee inside the hero: AWS · Microsoft Azure · Google Cloud · Alibaba Cloud · Tencent Cloud · Huawei Cloud · BytePlus (client holds logo licences). Pauses on hover/focus; static under reduced motion. | `logo-marquee` |
| 3 | **Pain points** | Day | "Cloudy right now?" 3 cards: nobody owns the cloud / the bill keeps rising / stuck on one provider. Our own words. | `pain-card` ×3 |
| 4 | **Services** | Day | 7 service cards in 3 groups (Move · Run · Protect & grow). Tag: *Terralume-delivered* or *Partner-powered*. | `service-card`, `group-tabs` |
| 5 | **Stats** | Day | `6` clouds · `[[REGIONS]]+` regions · `[[COUNTRIES]]+` countries · `1` team. Count-up on scroll. | `stat-strip` |
| 6 | **Cloud Finder** | Day | A huge cloud: click it and the 7 providers pop out around it. Hover/focus/tap a provider to see its details inside the big cloud. "What matters most?" chips highlight the best fits. | `cloud-finder` |
| 7 | **Why us** | Afternoon | 4 reasons: vendor-neutral advice · start with one workload · cost reports in every plan · HK team, your time zone. | `reason-card` ×4 |
| 8 | **How it works** | Dusk | 4 steps on a flight path line: Talk → Assess → Pilot → Run & review. "Stop after any step." | `flight-path` |
| 9 | **Network map** | Night | Dark sky, region dots glow like stars. Home + markets highlighted. Link to Network. | `sky-map` |
| 10 | **Testimonials** | Night | 1–3 quotes, carousel. Hidden until client gives real ones. | `quote-card` |
| 11 | **FAQ** | Pre-dawn | 6 questions, accordion. | `faq` |
| — | *Footer status* | | Transition into the footer is approved. The footer scene itself will be reworked/re-rendered later. | |
| 12 | **Final CTA + footer** | Sunrise | One scene: "Clear skies ahead." (sun CTA + glass Telegram) → footer links on deep morning sky → a cloud floating over a grassy hill with the sun on the horizon (Terra + lume) → legal row on the hill. | `site-footer` |

**Page flow rule (decided 2026-12-07):** no borders, rules or hard colour bands between sections. The background is one continuous sky that changes slowly as you scroll; sections are separated only by space. Hero uses a WebGL cloud shader (`sky.js`) over the dawn gradient.

---

## 4. Other page templates

### 4.1 Service page (×7)

1. Hero: service name, one-line pitch, 2 key facts, CTA (small sky hero, no big clouds)
2. Is this you? (3 signs you need it)
3. What's included (checklist grid, 6–10 items)
4. How we deliver (3–4 steps)
5. Which clouds we use for this (partner chips)
6. What you get each month (deliverables: reports, reviews, SLA)
7. Service FAQ (3–5)
8. Related services (3 cards)
9. CTA band

### 4.2 Services overview

Hero + 3 groups (Move · Run · Protect & grow) with all 7 cards + "Not sure? Book a call" band.

### 4.3 Partners

- Hero: "Seven clouds, one team"
- 7 partner panels: strengths, best for, regions in APAC, our services on it
- Compare table: global reach · China regions · GPU · pricing style · best for (no prices)
- CTA band

### 4.4 Network

- Full `sky-map` (night) with filter chips per cloud
- Full `cloud-finder`: market + need + budget → ranked clouds, matching regions, "Ask our team" button that pre-fills the contact form
- Region list (accessible text version of the map), grouped by continent
- Data from `assets/data/regions.json`

### 4.5 About

Story and name meaning, mission, how we work (4 steps), values, team areas, HK office, certifications/partner tiers `[[PARTNER_TIERS]]`.

### 4.6 Contact

- Left: form — **required:** name, email, service of interest, message, PDPO consent. **Optional (marked):** company, phone/Telegram, current cloud, monthly spend band
- Right: email, Telegram, address, office hours (HKT), reply promise
- Success / error states designed ("Message sent — it's on its way up")
- Form backend: `[[FORM_ENDPOINT]]` (Formspree / Web3Forms — to decide)

### 4.7 Legal pages

Text template: title, updated date, table of contents, body.

### 4.8 404

A single cloud with a gap. "You've drifted off course." Links: Home / Services / Contact.

---

## 5. Design system (for Figma)

### Concept: "A day in the sky"

- **Clouds** = services and data: soft, layered, rounded shapes. Used as section dividers and card backs.
- **Light** = clarity (the *lume* in Terralume): dawn and sunrise gradients mark start and finish.
- **Stars** = the global network at night.
- **Flight path** = the customer journey (dashed curved line with a small plane/arrow).
- Rule: motifs live in backgrounds, dividers and icons. Text areas stay clean and calm.

### Logo (we design it; client gave no brand)

Wordmark "TERRALUME" + a mark: a cloud whose lower edge is a horizon line with a small sun rising behind it (single horizon line; "reflection" line dropped).
Buttons: sun = main CTA in hero + footer only; sky elsewhere. **Glass adopted** for secondary buttons and icon buttons (light glass on dawn/day, dark glass on night/sunrise).
Contact channel: **Telegram** replaces WhatsApp everywhere (paper-plane icon, `--telegram` #1A74A8).
Needs: colour, mono, white-on-sky, favicon (mark only).

### Colour

| Token | Use | Draft |
|---|---|---|
| `--sky-50` | Page background (day) | `#F5F9FF` |
| `--sky-100` | Raised sections, card fills | `#E8F2FF` |
| `--sky-200` | Borders, dividers | `#CFE3FB` |
| `--sky-400` | Illustrations, data bars | `#6FAEEF` |
| `--sky-600` | Primary buttons, links | `#2470C9` |
| `--sky-800` | Hover, strong text accents | `#163F75` |
| `--ink` | Headings and body text | `#0F2440` |
| `--ink-2` | Muted text | `#4A5E7A` |
| `--cloud` | Cards, frosted glass | `#FFFFFF` (glass: 70% + blur 16px) |
| `--dawn` | Hero gradient, highlights | `#FFC9A8` → `#FBE7D3` |
| `--sun` | Accent CTA, key numbers, focus ring | `#F59E3D` |
| `--night` | Network / testimonial sections | `#0A1730` → `#132A52` |
| `--star` | Region dots on night sky | `#FFE9A8` |
| `--ok` / `--warn` / `--err` | States (icons/borders) | `#1F9D6B` / `#D98A12` / `#D2463C` |
| `--ok-text` / `--err-text` | State text | `#177A55` / `#B83A31` |
| `--telegram` | Telegram button (solid) | `#1A74A8` |
| `--terra-1/2/3` | Footer hill only | `#8DB35F` / `#557F3C` / `#2C4D26` |

Gradients (Figma styles): `dawn` (peach → pale blue), `day` (pale blue → white), `dusk` (blue → lilac `#8E8CD8`), `night`, `sunrise` (night → amber).
Light theme by default; night sections give contrast. Body text contrast ≥ 4.5:1 on every gradient stop.

### Type

- Headings: **Outfit** (round, friendly geometric), self-hosted woff2
- Body: **Inter** (variable), self-hosted
- Mono: **JetBrains Mono** for eyebrows, stats, region codes (e.g. `ap-east-1`)
- Scale: 60 / 44 / 32 / 24 / 20 / 16 / 14 desktop; hero H1 38 on mobile
- Headings line-height 1.05–1.15, tracking −0.02em. Eyebrows 12px uppercase, tracking 0.12em. Numbers `tabular-nums`.
- Leave room for Traditional Chinese later (Noto Sans TC subset).

### Layout

- Container 1200px, 12-col grid, 24px gutter
- Section spacing 120px desktop / 72px mobile
- Radius: 20 (cards, soft like clouds), 12 (inputs), 999 (buttons, chips)
- Shadows: soft and wide, blue-tinted (`0 12px 40px rgba(36,112,201,.12)`); no hard black shadows
- Breakpoints: 1200 / 900 / 600

### Components to design in Figma

`header` (over-hero, scrolled glass, mobile drawer) · `mega-menu` · `button` (primary, sun accent, secondary, ghost, Telegram) ·
`hero` (home, inner) · `cloud-layers` · `cloud-divider` (3 shapes) · `logo-strip` · `pain-card` · `service-card` (2 tags) ·
`group-tabs` · `stat-strip` · `cloud-finder` (empty, filled, result) · `reason-card` · `flight-path` · `sky-map` (dot, hover card) ·
`quote-card` · `faq` (closed/open) · `cta-band` · `partner-panel` · `compare-table` · `checklist` · `chip` (default/active) ·
`form-field` (default/focus/error) · `toast` · `breadcrumb` · `footer` · `cookie-banner` · `telegram-float`.

### Icons

One line-icon set, 1.75px stroke, rounded caps, 24px grid. Weather-flavoured where it fits:
migration = cloud with arrow, FinOps = cloud with coin, security = cloud with shield, AI = cloud with spark, China = cloud with gate.

### Motion

Slow and calm, like weather. Clouds drift (40–90s loops, CSS transform only), sections fade up on scroll,
stars twinkle softly, flight path draws on scroll. Vanilla JS + IntersectionObserver, no library needed.
All motion off with `prefers-reduced-motion`.

---

## 6. Repo structure (Phase C)

```
terralume_cloud_limited/
├─ index.html
├─ services/   index.html + 7 service pages
├─ partners.html  network.html  about.html  contact.html  404.html
├─ legal/      privacy.html, terms.html, cookies.html
├─ assets/
│  ├─ css/     tokens.css, base.css, components.css, pages.css
│  ├─ js/      main.js (nav, reveal, count-up), finder.js, skymap.js, form.js
│  ├─ data/    regions.json, clouds.json
│  ├─ fonts/   *.woff2
│  └─ img/     brand/, icons/ (SVG sprite), clouds/ (SVG shapes), partners/, og/
├─ partials/   header.html, footer.html (copy source, not linked)
├─ robots.txt  sitemap.xml  site.webmanifest  favicon.ico  .nojekyll
├─ .github/workflows/pages.yml
├─ .editorconfig  .gitignore  README.md  PLAN.md
```

Rules:
- Header and footer written into every page (SEO, works without JS). Keep them identical; copy from `partials/`.
- No CDN fonts or scripts (speed, and reach into mainland China).
- Every page: unique `<title>`, meta description, canonical, Open Graph, one H1.
- Clouds are inline SVG or CSS, not big images. Target page weight < 500 KB.
- Local preview: `python -m http.server 8080 --bind 127.0.0.1`.

---

## 7. Content slots to get from client

| Slot | Needed for | Blocking? |
|---|---|---|
| Logo + colours | Figma | No — we design (sky theme) |
| Legal name, CR no., address | Footer, Contact, Legal | Yes, before launch |
| Email, Telegram handle | Header, Contact | Yes, before launch |
| Which of the 7 clouds they truly partner with, and tiers | Partners, logos | Yes, before launch |
| Logo use permission from each cloud | Partner strip | Yes (else names only) |
| `[[REGIONS]]`, `[[COUNTRIES]]`, SLA, reply time | Home, services | No (placeholders) |
| Final service list (keep all 7?) | Nav, Services | No |
| Testimonials / case studies | Home | No (section hidden) |
| Form destination | Contact | Yes, before launch |
| Domain | Deploy | Before launch |

---

## 8. Open decisions

| Question | Default until told |
|---|---|
| Languages | English first; i18n-ready for 繁中 / 简中 |
| Hosting | GitHub Pages (repo `KTim11/Terralume-Cloud-Limited`) |
| Pricing on site | None; quotes on calls |
| Blog / insights | Not in v1 |

---

## 9. Build checklist (Phase C → D)

- [ ] Repo scaffold, README, first commit
- [ ] Tokens + base CSS from Figma
- [ ] Cloud SVG set + dividers
- [ ] Header / footer / mobile nav
- [ ] Home
- [ ] Service template ×7 + overview
- [ ] Partners
- [ ] Network (sky map + Cloud Finder + regions.json)
- [ ] About, Contact (+ form)
- [ ] Legal ×3, 404
- [ ] SEO: meta, OG images, sitemap, robots, favicon set
- [ ] Accessibility pass (keyboard, focus, contrast on gradients, alt, map text version)
- [ ] Lighthouse ≥ 90 all four
- [ ] Deploy + domain
