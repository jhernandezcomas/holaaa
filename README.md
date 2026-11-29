# Blue Harbor Comfort Solutions — website

Bilingual (EN/ES) static site for **Blue Harbor Comfort Solutions** (Charleston, SC).

- `index.html` — page markup; Spanish text lives inline in `data-es` attributes
- `styles.css` — design tokens, layout and animations
- `main.js` — interactions: thermostat, tools (system check, repair-or-replace, filter schedule, water heater age, savings, ZIP coverage), tune-up checklist, Harbor Club toggle, booking wizard, language switch
- `scene3d.js` — scroll-driven 3D explainers (outdoor AC unit and tank water heater) built with Three.js
- `assets/vendor/three.min.js` — Three.js r149 (MIT, see `THREE-LICENSE.txt`)
- `assets/img/` — photography from Pexels and Unsplash (free licenses)
- `blue-harbor-website.html` — self-contained single-file build for quick previewing

No build step: serve the folder with any static host and point `www.blueharborsolutions.com` to it. The booking form prepares an email to `info@blueharborsolutions.com`; connect a form service (Formspree, Netlify Forms) to receive requests directly.
