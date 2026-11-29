# Blue Harbor Comfort Solutions — website

Scroll-driven landing page for **Blue Harbor Comfort Solutions** (AC repair & maintenance, Charleston, SC), bilingual EN/ES.

- `index.html` — the whole page: inline CSS and JS (GSAP 3.13 + ScrollTrigger, CustomEase, SplitText; Lenis 1.3.15 from jsDelivr)
- Signature effect: a WebGL "slat" renderer that redraws photos and procedural AC art (spinning condenser fans,
  rooftop units, snowflakes, cool air) as rows of vertical lines whose width follows brightness
- Sections: hero with a scroll-scrubbed camera push toward a condenser, the "BLUE HARBOR" slat wordmark and live
  outdoor temperature; the promise quote that lights up letter by letter; "Why Blue Harbor keeps it cool" with
  service cards that fly in
- `assets/img/` — AC photography from Pexels and Unsplash (free licenses)
- `blue-harbor-website.html` — self-contained build (libraries, CSS, JS and images inlined) for offline preview

No build step: serve the folder with any static host and point `www.blueharborsolutions.com` to it.
