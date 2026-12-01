# Blue Harbor Comfort Solutions — website

A scroll-driven film for an HVAC and water-heater company in Charleston, SC: *"From the Harbor to Your Home."*
Built with **Astro 7 + TypeScript + GSAP (ScrollTrigger, SplitText, CustomEase) + Lenis**, with no UI framework.
Visual assets were generated with **Higgsfield** (see `assets/raw/prompts.md`).

```
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm run preview    # serve dist/ locally
```

Node 20+ (tested on 22).

---

## 1. Fill in the [PENDIENTE] fields

All business details live in **one file: `src/config/business.ts`**.
Search it for `PENDIENTE`. While a value is pending, the site shows it as an orange dashed placeholder, and schema.org omits it.

| Field | Where it shows |
|---|---|
| `phone`, `phoneE164`, `smsE164` | Call 24/7 buttons (header, hero, storm scene, sticky mobile bar), click-to-text, footer, schema |
| `email` | Contact scene, footer, schema |
| `address.street`, `address.postalCode` | Schema only (keep pending for a service-area-only business) |
| `hours.office` | Footer |
| `credentials.others`, `credentials.scLicense`, `credentials.insured` | Company scene, footer |
| `plans.*.price`, `plans.*.perk` | Maintenance plan cards |
| `social.*` | schema `sameAs` |
| `siteUrl` | Canonical URLs, sitemap, Open Graph (or set the `SITE_URL` env var) |

Other placeholders:

- **Reviews:** `src/components/scenes/Reviews.astro`. Replace the three slots with real Google reviews only.
- **Service FAQ answers** that depend on your pricing policy (diagnostic fee, after-hours rate, plan pricing): `src/data/services.ts`. Search for `PENDIENTE`.
- **Company standards** in `src/i18n/en.ts` → `company.standards` (and `es.ts`). They are written as commitments ("A written price before any work starts"). Confirm the team actually works this way before launch.

## 2. Form endpoint

The service-request form POSTs JSON to `PUBLIC_FORM_ENDPOINT`. Copy `.env.example` to `.env` and set it:

```
PUBLIC_FORM_ENDPOINT=https://formspree.io/f/xxxxxxx   # Formspree, a webhook, or your own /api route
SITE_URL=https://www.your-domain.com
```

The payload contains: `sector`, `system`, `urgency`, `name`, `zip`, `phone`, `email`, `message`, `prefer`, `lang`, `_subject`. It also includes a `_gotcha` honeypot, which Formspree ignores automatically.
Without an endpoint, the form validates and then tells the visitor to call or email. Nothing is lost silently.
For Resend, point the endpoint at a small serverless function that forwards to Resend. Keep the API key server-side.

## 3. Editing text

- **All copy, EN and ES:** `src/i18n/en.ts` and `src/i18n/es.ts` (same structure, side by side).
- **Services** (home page and `/services/*` pages): `src/data/services.ts`.
- **Cities** (map, `/areas/*` pages, footer): `src/data/cities.ts`. A city is shown only if its great-circle distance from Charleston is ≤ 100 mi, computed in `src/lib/geo.ts`. Verified distances: Myrtle Beach ≈ 87 mi is the farthest. North Myrtle Beach (≈ 102) and Little River (≈ 107) are outside and excluded.

## 4. Replacing visual assets

| What | Where | How |
|---|---|---|
| Original Higgsfield files + exact prompts | `assets/raw/` (`prompts.md`, `style_token.txt`) | Reference / regeneration |
| Hero frame sequence | `public/seq/hero/{desktop,mobile}/0000.webp…` | `python3 scripts/extract_sequence.py <clip.mp4> hero` (regrades and exports 1280px desktop + 600px portrait mobile WebP frames, and updates `src/data/seq-hero.json`) |
| Stills (AVIF + WebP, desktop + portrait) | `public/img/` | Edit `JOBS` in `scripts/process_stills.py`, then run it |
| Open Graph image | `public/img/og.jpg` (1200×630) | |
| Map geometry / ZIP data | `src/data/chart.json`, `public/data/zips.json` | `npm run data` |

To add more filmed scenes later, generate a clip, run `extract_sequence.py <clip> <name>`, and reuse the `Sequence` class in `src/scripts/sequence.ts`.

## 5. How the film works

- **Scroll is the clock.** Every pinned scene (`[data-stage]`) is a GSAP timeline normalized to 0→1 and scrubbed by ScrollTrigger. Lenis smooths the scroll.
- **Hero:** 142 frames drawn on a `<canvas>`, the Apple product-page technique, not `<video>`. Key frames (every 10th) load behind the pressure-gauge loader, which shows real progress. The rest stream in the background.
- **Scene handovers:** a fog veil fades out the end of one scene and the start of the next, while the air-particle layer (`src/scripts/air.ts`) surges.
- **Drawn scenes:** the house cutaway, exploded condenser and water heaters are hand-built SVG. AI video can't draw a correct compressor or anode rod.
- **Loading:** only the hero is initialized at load. The other scenes are built on the first interaction, one per task, which keeps total blocking time low.
- **Interactive details:**
  - Thermometer cursor (`data-temp` per section; °C in Spanish).
  - Magnetic buttons (`data-magnetic`).
  - Clickable tide-gauge progress bar.
  - Optional ambient sound, synthesized with Web Audio (no audio files), off by default.
- **Reduced motion** (`prefers-reduced-motion`): no Lenis, no pinning or scrubbing, still frames, every label visible.

## 6. SEO

- `/` and `/es/` home pages.
- `/services/<slug>/` (11 services) and `/areas/<city>/` (13 cities), each in EN and ES. 51 static pages in total.
- schema.org `HVACBusiness` / `LocalBusiness`, with `areaServed` as a 100-mile `GeoCircle` plus each city.
- `Service`, `FAQPage` and `BreadcrumbList` schema on inner pages.
- hreflang alternates, canonical URLs, Open Graph tags, `sitemap-index.xml` and `robots.txt`.

## 7. Deploy

**Vercel:** import the repo. The framework is detected as Astro (build `npm run build`, output `dist`). Add `PUBLIC_FORM_ENDPOINT` and `SITE_URL` under Project → Settings → Environment Variables.

**Netlify:** set build command `npm run build` and publish directory `dist`, then add the same environment variables.

Both serve the site as static files; no server runtime is needed.

## 8. QA results (local, production build)

| Page | Perf | A11y | Best practices | SEO |
|---|---|---|---|---|
| Home — mobile | 92 | 100 | 100 | 100 |
| Home — desktop | 99 | 100 | 100 | 100 |
| Service page (EN) — mobile | 99 | 100 | 100 | 100 |
| Area page (ES) — mobile | 97 | 100 | 100 | 100 |

Lighthouse 13, simulated throttling, measured against the local `astro preview` server. Real hosting with a CDN should be similar or better.

Also checked:
- **Viewports:** 375 (iPhone 13), 768, 1440 and 1920, with no horizontal overflow.
- **Reduced motion:** renders with no pins and no errors.
- **ZIP checker:** inside, outside, unknown and invalid ZIPs.
- **Tools:** both Workbench tools return results.
- **Form:** validation and the "not connected" state.
- **Language toggle:** EN ↔ ES on every page.

## 9. Project map

```
assets/raw/          Higgsfield originals, prompts.md, QA log
docs/PLAN.md         Phase 1 plan (storyboard, style token, budget)
public/seq, img      Optimized frames and stills
scripts/             Asset + data pipelines (Python / Node)
src/config/          business.ts  ← all PENDIENTE fields
src/i18n/            en.ts, es.ts
src/data/            services, cities, chart + sequence metadata
src/components/      scenes/ (S01–S10), tools/, ui/, pages/
src/scripts/         home.ts (film), sequence, air, rain, sound, ui, form, zip, tools
src/pages/           routes (EN + /es/)
```
