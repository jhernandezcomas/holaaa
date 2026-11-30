# Blue Harbor Comfort Solutions — Phase 1 Plan

Status: **awaiting approval** · Budget: **10 Higgsfield credits** (free plan)

---

## 1. Budget strategy (10 credits)

Measured with `higgsfield generate cost` on 2026-11-30:

| Asset | Model | Settings | Credits |
|---|---|---|---|
| K1 Harbor dawn (hero start frame) | GPT Image 2.6 | 16:9 · 1k · medium | 1.00 |
| K2 Lowcountry house (hero end frame / scene 2) | GPT Image 2.6 | 16:9 · 1k · medium | 1.00 |
| K3 Commercial rooftop at sunset (scene 5) | GPT Image 2.6 | 16:9 · 1k · medium | 1.00 |
| K4 Storm call-out, crew + truck (scene 6) | GPT Image 2.6 | 16:9 · 1k · medium | 1.00 |
| V1 Hero film: harbor fog → air travels inland → house | Seedance 2.0 Mini | 5 s · 720p · start K1 / end K2 · no audio | 5.00 |
| **Reserve** — one regeneration if any asset fails QA | — | — | **1.00** |
| **Total** | | | **10.00** |

Why this split:
- **One real film clip where it matters most** — the hero. It is the first impression and the one scene where only real motion (fog, water, light) sells the concept. Its start and end frames are our own keyframes, so it lands exactly on the scene-2 house.
- **Technical scenes are drawn, not generated.** The house cutaway, the exploded condenser, and the water-heater cutaway are built as hand-made SVG/canvas illustrations animated by scroll. AI video cannot reliably draw a correct compressor, contactor, or anode rod, and the brief bans technically wrong equipment. Blueprint drawings also match the custom icon style.
- **Other photographic scenes use stills animated in code**: a depth-split parallax push, procedural rain, a lightning flash, a canvas fog and air-particle layer, and colour-grade shifts tied to scroll. Stills scrub like film without costing video credits.
- **Scene 10 (harbor at night) reuses K1** with a night grade, a drawn lighthouse beam and water glints. It closes the film on the same frame it opened with, at zero cost.
- 720p video softness is hidden by fog, film grain, and a slight vignette. It is rendered to a 1280px canvas and scaled up.

## 2. Full-production estimate (if credits are added later)

The original brief fully generated would be **12 keyframes plus 9 chained clips, with desktop and mobile crops**:

| Item | Calculation | Credits |
|---|---|---|
| 12 keyframes, GPT Image 2.6, 2k high | 12 × 2 | 24 |
| 9 chained clips, Kling 3.0 Omni (Frames), 5 s std | 9 × 6.25 | ~56 |
| Regenerations (~50% of images, ~40% of clips) | | ~35 |
| Optional 9:16 mobile clips for the 3 key scenes | 3 × 6.25 | ~19 |
| **Total** | | **~115–135** |

On current public plans, the Starter plan (~$19/month, ~270 credits) covers this if it includes Kling Omni Frames. If it does not, the Plus plan (~$59/month, ~1,200 credits) does. Subscription credits do not roll over, so a single month is enough.

## 3. Style token (reused verbatim in every prompt)

```
BH_STYLE: cinematic still from a 35mm film, 35mm lens at f/2.8, Kodak Vision3 500T emulation,
fine organic film grain, teal-navy shadows (#0E2A3B, #173F55), warm brass highlights (#B8893B),
soft coastal humidity haze, restrained low-contrast grade, Charleston South Carolina Lowcountry,
natural motivated light, editorial composition with generous negative space, photoreal,
no text, no signage, no logos, no watermark.
```

```
BH_NEGATIVE: legible text, letters, numbers, logos, watermark, close-up faces, a single hero person,
deformed hands, neon, purple, magenta, oversaturated, glossy CGI, fisheye, lens flare spam,
impossible pipework, extra fan blades.
```

## 4. Prompts by scene

**K1 — Harbor dawn (scene 1 start)**
> {BH_STYLE} Blue-hour dawn over Charleston Harbor, still glassy water, a weathered wooden pier leading from the left foreground toward the horizon, low blue fog drifting a metre above the water, faint silhouettes of distant moored sailboats, first warm brass light on the horizon behind the fog, empty, wide 16:9 composition with the upper-right third left calm for a headline.

**K2 — Lowcountry house (scene 1 end / scene 2)**
> {BH_STYLE} Early morning, a two-storey Lowcountry coastal house raised on piers with a deep wraparound porch, louvered shutters, standing-seam metal roof, live oaks with Spanish moss framing the left edge, light marsh mist moving across the lawn toward the house, a modern outdoor AC condenser on a pad at the side of the house with correct proportions, no people, the same teal-navy and brass grade, wide 16:9 composition.

**K3 — Commercial rooftop at sunset (scene 5)**
> {BH_STYLE} Elevated aerial view at golden hour over the flat roof of a low-rise commercial building near Charleston, a row of four packaged rooftop units (RTUs) on curbs with correct condenser fans and service panels, galvanized ductwork, a crew of three technicians in navy uniforms seen from behind and far away working at one unit, the Ravenel bridge silhouette softly out of focus on the horizon, long warm shadows, wide 16:9 composition.

**K4 — Storm call-out (scene 6)**
> {BH_STYLE} Night, heavy rain, a dark navy service van with no lettering parked in a residential driveway with amber work lights on, a team of two technicians in rain jackets seen from behind as silhouettes kneeling at an outdoor AC condenser with a headlamp beam, wet reflective pavement, a distant lightning flash lighting low clouds, cool teal shadows with brass work-light highlights, wide 16:9 composition.

**V1 — Hero film (K1 → K2), Seedance 2.0 Mini, 5 s**
> Slow continuous dolly forward and rising slightly, starting over the still harbor at dawn; the low fog lifts and stretches into soft visible streams of cool air that travel inland across the marsh, and the camera follows them until they settle around a Lowcountry house; smooth, calm, no cuts, no people, no text. {BH_STYLE}

## 5. Storyboard as built

| # | Scene | Source | Scroll behaviour |
|---|---|---|---|
| 1 | Harbor dawn: "Calm in any weather." | V1 frames on canvas | pinned · scrubbed frames · masked headline reveal |
| 2 | The house breathes | K2 still → SVG cutaway overlay (ducts, air handler, condenser) | pinned · photo dissolves into blueprint · labels attach to components |
| 3 | Exploded condenser | Hand-built SVG (fan, coil, compressor, capacitor, contactor) | pinned · parts separate and reassemble · residential services |
| 4 | Water heaters | Hand-built SVG cutaways (tank and tankless) | pinned · animated water flow and steam · cursor shifts to warm |
| 5 | Commercial scale | K3 still with depth parallax | pinned · push-in · commercial services and contracts |
| 6 | Storm / 24/7 | K4 still with procedural rain and lightning | pinned · sky darkens · magnetic emergency call button |
| 7 | Maintenance plans | Grade clears to calm | cards flip in 3D as you scroll |
| 8 | 4-step process | SVG | horizontal pinned scroll: Call → Diagnose → Fix → Follow-up |
| 9 | Service area | Custom nautical-chart SVG | 100 mi ring expands · 13 city beacons · ZIP checker |
| 10 | Contact | K1 regraded to night with a drawn lighthouse beam | service-request form with visual selector |

Service-area distances (haversine from downtown Charleston, verified): Mount Pleasant 4 · North Charleston 6 · Hanahan 11 · Goose Creek 15 · Summerville 22 · Moncks Corner 29 · Walterboro 44 · Beaufort 49 · Georgetown 56 · Hilton Head 62 · Bluffton 66 · Orangeburg 73 · Myrtle Beach 87. All are inside the radius. North Myrtle Beach (102) and Little River (107) are outside and are excluded.

## 6. Folder structure

```
/assets/raw/            Higgsfield originals + prompts.md (exact prompts, model, cost, job IDs)
/public/seq/hero/       extracted WebP frames: desktop/ (1280w) and mobile/ (720w)
/public/img/            optimized AVIF/WebP stills (K1–K4, night grade)
/scripts/extract.sh     ffmpeg frame extraction
/src/config/business.ts every [PENDIENTE] field in one place
/src/i18n/{en,es}.ts    all copy, EN/ES
/src/components/scenes/ Scene01Harbor.astro … Scene10Contact.astro
/src/components/ui/     Cursor, MagneticButton, TideProgress, Loader (pressure gauge), SoundToggle
/src/components/tools/  RepairOrReplace, TonnageCalc, ZipCheck
/src/lib/               sequence.ts (canvas scrub), lenis.ts, split.ts, particles.ts, geo.ts
/src/pages/             index, es/index, services/[slug], areas/[city], sitemap via @astrojs/sitemap
```

Stack: Astro 5 + TypeScript + GSAP/ScrollTrigger + Lenis, with CSS variables. Fonts: Fraunces (headlines), General Sans (body), JetBrains Mono (labels). Ambient sound is synthesized with the Web Audio API, so there are no audio files to load.
