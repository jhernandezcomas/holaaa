# Blue Harbor Comfort Solutions — website

Cinematic, bilingual (EN/ES) single-page site for **Blue Harbor Comfort Solutions** (Charleston, SC).
There is no document scroll: one wheel tick, swipe or arrow key moves between five full-screen scenes
(Home, Services, Harbor Club, Tools, Book), with a camera move between Charleston photos and masked text animations.

- `index.html` — markup; Spanish text lives inline in `data-es` attributes
- `styles.css` — layout on a 1440×810 design frame (`--u`), phone/tablet/landscape layouts
- `main.js` — intro timeline, scene transitions, marsh-dune SVG, tools, booking wizard, live local weather
  (IP location via geojs.io, forecast from Open-Meteo)
- `assets/img/` — photography from Pexels and Unsplash (free licenses)
- `blue-harbor-website.html` — self-contained single-file build for quick previewing

No build step. Serve the folder with any static host and point `www.blueharborsolutions.com` to it.
