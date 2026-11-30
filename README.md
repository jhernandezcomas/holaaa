# Blue Harbor Comfort Solutions — website

Bilingual (EN/ES) site for **Blue Harbor Comfort Solutions**: AC repair and maintenance for homes and businesses in Charleston, SC.

The page is one long scroll with smooth scrolling (Lenis) and scroll animations (GSAP). It has these sections:

1. **Home**: full-screen AC video with the big "Blue Harbor" name (nothing covers it) and the live outdoor temperature.
2. **Promises**: on-time arrival, price before work, a clean home, and we come back if something isn't right.
3. **Services**: tune-ups, repair, commercial AC and water heaters. On desktop the cards scroll sideways; on phones they stack.
4. **How we work**: four steps, with the video changing for each step.
5. **Tune-up checklist**: 8 checks that tick off as you scroll.
6. **Numbers**: animated counters over an AC video.
7. **Service area**: town list, a ZIP code checker and an animated map.
8. **FAQ**
9. **Request service**: a 3-step form that prepares an email to info@blueharborsolutions.com.
10. **Footer**: includes a filter-change reminder you can download (.ics).

## Files

- `index.html`: the whole page (CSS and JS are inline).
- `assets/vid/`: AC videos.
- `assets/img/`: AC photos from Pexels and Unsplash.
- `blue-harbor-website.html`: a self-contained build with the videos, images and libraries all inside one file.
- `site-preview.html`: the version used for the claude.ai preview.
- `scroll-version.html`: an earlier version.

There is no build step: serve the folder with any static host. The page respects `prefers-reduced-motion`.
