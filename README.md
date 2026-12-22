# Blue Harbor Comfort Solutions — website

A multi-page, bilingual (EN/ES) website for a residential HVAC and water-heater company in Charleston, SC.
Built with **Astro + TypeScript + GSAP (ScrollTrigger, SplitText) + Lenis**. Photos and videos were generated with **Higgsfield** (GPT Image 2.6 and Kling 3.0 Omni), with the real Blue Harbor logo on the vans.

**Live:** https://blue-harbor-comfort.netlify.app

```
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm run preview    # serve dist/ locally
```

---

## 1. Pages (each in English and Spanish under `/es/…`)

| Page | Path |
|---|---|
| Home (hero + booking form, previews of every area) | `/` |
| Services overview + 10 service pages | `/services/`, `/services/<slug>/` |
| Maintenance plans (cards, comparison table, FAQ) | `/plans/` |
| How we work (the 5 clips in a grid, all playing, each explained beside it; the home page keeps the scroll story) | `/how-we-work/` |
| About us | `/about/` |
| Our vision & values | `/vision/` |
| 24/7 Emergency | `/emergency/` |
| Service area (map, ZIP check) + 13 city pages | `/service-area/`, `/areas/<city>/` |
| FAQ | `/faq/` |
| Contact (form, phone, text, email, hours) | `/contact/` |
| Free diagnosis (lead first, then questionnaire) | `/diagnose/` |

Every menu item and button opens its own page. There are no same-page jumps.

## 2. Business details, prices and placeholders

Everything lives in **`src/config/business.ts`**:

- **`[PENDIENTE]` values:** phone, email, office hours, licence, other certifications, insurance, domain. Until they are filled in, they show on the site as orange dashed boxes.
- **Prices** (`prices`): diagnostic visit $79 (credited toward the repair), small-business diagnostic $119, after-hours visits from $149. Tune-up and flush prices are intentionally not shown.
- **Plans** (`plans`): Harbor Care $14.99/mo or $169/yr; Harbor Care Plus $21.99/mo or $249/yr; each extra system +$8/mo (+$90/yr); 12-month minimum.
- **Member perks:** `memberFreeDiagnostic` (no diagnostic fee), `memberRepairDiscount` 10 (%), `memberEmergencyDiscount` 15 (%).
- Copy uses placeholders like `{diag}`, `{plan}`, `{r}`, `{n}`, `{emerg}`, so changing a number here updates every page. The only exceptions are the two meta descriptions at the top of `src/i18n/en.ts` / `es.ts`.

Copy that should be confirmed before launch:

- About and Vision text: `src/i18n/pages-en.ts` and `pages-es.ts` (`about`, `vision`).
- Real Google reviews: `src/components/home/Plans.astro` (`reviewsPlaceholder`).
- After-hours price: `prices.emergency` in `business.ts`.

## 3. Leads (forms)

All forms use **Netlify Forms**, and form detection is enabled on the site.

- **`lead`:** the 3-step booking form (hero, contact page, and the side panel that every "Book a visit" button opens) plus step 1 of the diagnosis. Fields: service (nocool, leak, noise, waterheater, maint, install, other), urgency, time, name, phone, zip, notes, plan (e.g. `plus-2-yearly`), source (which button or tool the lead came from, e.g. `finder-burn`, `house-waterheater`, `plan-builder`, `zip-check`), page, lang.
- **`diagnosis`:** step 2 of the diagnosis. Fields: equipment, age, size, sqft, symptoms, r22, verdict, tons_estimate, plus contact details.

Submissions appear in Netlify → *Forms*. To get emails, add a notification under Site configuration → Forms → Form notifications.
To use another service, set `PUBLIC_FORM_ENDPOINT`; the forms then POST JSON there instead.

### Interactive pieces

| Piece | Component | Script |
|---|---|---|
| Booking form (3 steps) | `src/components/blocks/BookingWizard.astro` | `src/scripts/book.ts` |
| Booking side panel (any `[data-book]` button) | `src/components/ui/BookDrawer.astro` | `src/scripts/book.ts` |
| Interactive house + "What is going on?" | `src/components/home/Explore.astro` | `src/scripts/explore.ts` |
| Repair or replace? (home) | `src/components/home/RepairReplace.astro` | `src/scripts/rr.ts` (rules shared with the Free Diagnosis page in `src/lib/verdict.ts`) |
| Plan builder | `src/components/blocks/PlanBuilder.astro` | `src/scripts/plan.ts` |
| ZIP check → book | `Coverage.astro`, `AreaPage.astro` | `src/scripts/zip.ts` |

To make any link open the booking panel, add `data-book` (optionally `data-book-service`, `data-book-plan`, `data-book-zip`, `data-book-source`). Copy for all of these is in `src/i18n/en.ts` / `es.ts` (`book`, `explore`, `builder`).

## 4. Editing text

- **Home sections and shared UI:** `src/i18n/en.ts` / `es.ts`.
- **Inner pages:** `src/i18n/pages-en.ts` / `pages-es.ts`.
- **Services, with their FAQ:** `src/data/services.ts`.
- **Cities:** `src/data/cities.ts`. Only cities within 100 miles of Charleston are shown.

## 5. Images and videos

| What | Where | Regenerate |
|---|---|---|
| Logo (transparent + emblem icons) | `assets/brand/`, `public/brand/` | — |
| Source photos and exact prompts | `assets/raw/v3/` (`prompts.md`, `style_token.txt`) | `python3 scripts/gen_v3.py <shot>` |
| Web stills (AVIF/WebP, phone crops) | `public/img/bh-*` | `python3 scripts/process_v3.py` |
| One photo per service (`svc_*.png`, prompts in `prompts.md`) | `assets/raw/v3/`, `public/img/bh-svc-*` | `python3 scripts/gen_services.py <shot>` then `python3 scripts/process_services.py` |
| Video prompts and job IDs | `assets/raw/v3/videos/prompts.md` | `python3 scripts/gen_videos_v3.py <clip>` |
| Web videos (720p MP4, no audio) | `public/video/` | see the ffmpeg line in the git history |

**Video behavior:**
- Videos only load and play while on screen.
- The hero video plays on desktop only; phones show the photo, which keeps mobile fast.
- Videos fade in over their matching photo once they are playing.

## 6. Deploy (Netlify)

`netlify.toml` sets the build to `npm run build` with output in `dist`. Rebuild with `SITE_URL=https://blue-harbor-comfort.netlify.app npm run build` (or your real domain), then deploy `dist/`.
If you connect the GitHub repo in Netlify, every push to the branch deploys automatically.

## 7. QA (local production build, Lighthouse 13)

| Page | Perf (mobile) | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Home | 92 (desktop 100) | 100 | 100 | 100 |
| How we work | 97 | 100 | 100 | 100 |
| Plans (ES) | 100 | 100 | 100 | 100 |
| About | 98 | 100 | 100 | 100 |
| Free diagnosis | 99 | 100 | 100 | 100 |

Also checked:
- **Links:** all 6,386 internal links resolve, and there are no same-page anchors.
- **Phones:** no horizontal overflow at iPhone width.
- **Interactive parts:** the videos play, the player chapters work on click and on scroll, the dropdown menus open, and the plan pre-selects on the contact page.
- **Free diagnosis:** the flow works end to end.
