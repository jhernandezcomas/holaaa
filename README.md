# Blue Harbor Comfort Solutions — website

Bilingual (EN/ES) static site for **Blue Harbor Comfort Solutions** (Charleston, SC).

- `index.html` — page markup; Spanish text lives inline in `data-es` attributes
- `styles.css` — design tokens, layout and animations
- `main.js` — interactions: live local weather on the hero thermostat (IP location via geojs.io, optional precise location, Open-Meteo forecast), tools (system check, repair-or-replace, filter schedule, water heater age, savings, ZIP coverage), tune-up checklist, Harbor Club toggle, booking wizard, language switch
- `scene3d.js` — page-wide scroll journey: one 3D object (thermostat, condenser, compressor, water heater, fan) travels between `data-3d` anchors and morphs as you scroll
- `assets/vendor/three.min.js` — Three.js r149 (MIT, see `THREE-LICENSE.txt`)
- `assets/img/` — photography from Pexels and Unsplash (free licenses)
- `blue-harbor-website.html` — self-contained single-file build for quick previewing

No build step: serve the folder with any static host and point `www.blueharborsolutions.com` to it. The booking form prepares an email to `info@blueharborsolutions.com`; connect a form service (Formspree, Netlify Forms) to receive requests directly.
