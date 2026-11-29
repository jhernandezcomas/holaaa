/* Blue Harbor — page-wide scroll journey (Three.js r149, global THREE).
   One floating 3D object travels between [data-3d] anchors as you scroll,
   morphing between a thermostat, condenser, compressor, water heater and fan. */
(() => {
  "use strict";
  const canvas = document.getElementById("journey");
  const anchors = Array.from(document.querySelectorAll("[data-3d]"));
  if (!canvas || !anchors.length) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ok = false;
  try { const c = document.createElement("canvas"); ok = !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch { ok = false; }
  if (!window.THREE || !ok) { document.documentElement.classList.add("no-3d"); return; }
  const T = window.THREE;
  document.documentElement.classList.add("has-3d");

  const M = (color, metalness = .3, roughness = .5, extra = {}) => new T.MeshStandardMaterial(Object.assign({ color, metalness, roughness }, extra));
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const easeOutBack = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const copper = M(0xc8763a, .95, .28);
  const steel = M(0xb9c2cc, .75, .32);
  const dark = M(0x1a2029, .45, .45);

  /* ---------- models (each normalised to ~2 units tall) ---------- */
  function fit(g, size = 2) {
    const box = new T.Box3().setFromObject(g), s = new T.Vector3(), c = new T.Vector3();
    box.getSize(s); box.getCenter(c);
    const k = size / Math.max(s.x, s.y, s.z);
    const wrap = new T.Group(); g.position.sub(c); wrap.add(g); wrap.userData.k = k; return wrap;
  }

  // Thermostat with a live canvas face
  const faceCanvas = document.createElement("canvas"); faceCanvas.width = faceCanvas.height = 512;
  const faceTex = new T.CanvasTexture(faceCanvas); faceTex.encoding = T.sRGBEncoding; faceTex.anisotropy = 4;
  const wxState = { temp: null, unit: "F", place: "", cond: "", hot: 0 };
  function drawFace(t = 0) {
    const g = faceCanvas.getContext("2d"), W = 512, C = W / 2;
    g.clearRect(0, 0, W, W);
    const bg = g.createRadialGradient(C, C * .8, 20, C, C, C);
    bg.addColorStop(0, "#173a6b"); bg.addColorStop(1, "#050f1f");
    g.fillStyle = bg; g.beginPath(); g.arc(C, C, C, 0, Math.PI * 2); g.fill();
    // ticks
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI * .75 + (i / 40) * Math.PI * 1.5, r1 = 214, r2 = i % 5 ? 200 : 190;
      g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = i % 5 ? 2 : 3;
      g.beginPath(); g.moveTo(C + Math.cos(a) * r1, C + Math.sin(a) * r1); g.lineTo(C + Math.cos(a) * r2, C + Math.sin(a) * r2); g.stroke();
    }
    // arc proportional to outdoor temp (20–110°F)
    const tf = wxState.temp == null ? null : (wxState.unit === "F" ? wxState.temp : wxState.temp * 9 / 5 + 32);
    const f = tf == null ? .5 + Math.sin(t * 1.5) * .05 : clamp01((tf - 20) / 90);
    const hot = tf == null ? 0 : clamp01((tf - 60) / 30);
    const col1 = hot > .5 ? "#e0662f" : "#2a7de1", col2 = hot > .5 ? "#f2b27a" : "#7fd8ff";
    const grad = g.createLinearGradient(0, W, W, 0); grad.addColorStop(0, col1); grad.addColorStop(1, col2);
    g.lineCap = "round"; g.lineWidth = 16; g.strokeStyle = "rgba(255,255,255,.08)";
    g.beginPath(); g.arc(C, C, 232, Math.PI * .75, Math.PI * 2.25); g.stroke();
    g.strokeStyle = grad; g.shadowColor = col2; g.shadowBlur = 24;
    g.beginPath(); g.arc(C, C, 232, Math.PI * .75, Math.PI * .75 + Math.PI * 1.5 * f); g.stroke(); g.shadowBlur = 0;
    // texts
    g.textAlign = "center"; g.fillStyle = col2; g.font = "600 26px 'JetBrains Mono', monospace";
    g.fillText(document.documentElement.lang === "es" ? "AFUERA" : "OUTSIDE", C, 168);
    g.fillStyle = "#ffffff"; g.font = "700 172px 'Bricolage Grotesque', 'Segoe UI', sans-serif";
    const tt = wxState.temp == null ? "--" : String(Math.round(wxState.temp));
    g.fillText(tt, C - 14, 318);
    const tw = g.measureText(tt).width;
    g.font = "500 44px 'Instrument Sans', sans-serif"; g.fillStyle = "rgba(255,255,255,.7)";
    g.textAlign = "left"; g.fillText("°" + wxState.unit, C - 14 + tw / 2 + 4, 240); g.textAlign = "center";
    g.font = "500 26px 'Instrument Sans', sans-serif"; g.fillStyle = "rgba(220,235,255,.85)";
    const place = (wxState.place || "").slice(0, 26);
    g.fillText(place, C, 370);
    faceTex.needsUpdate = true;
  }
  window.addEventListener("bh:weather", e => { Object.assign(wxState, e.detail || {}); drawFace(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => drawFace());
  drawFace();

  function buildThermostat() {
    const g = new T.Group();
    const plate = new T.Mesh(new T.CylinderGeometry(1.32, 1.32, .06, 64), M(0xeef2f6, .1, .6)); plate.rotation.x = Math.PI / 2; plate.position.z = -.2; g.add(plate);
    const body = new T.Mesh(new T.CylinderGeometry(1.08, 1.12, .3, 96), M(0xdfe5ec, .85, .22)); body.rotation.x = Math.PI / 2; g.add(body);
    const bezel = new T.Mesh(new T.TorusGeometry(1.06, .045, 16, 120), M(0xf5f7fa, 1, .15)); bezel.position.z = .15; g.add(bezel);
    const face = new T.Mesh(new T.CircleGeometry(1.0, 96), new T.MeshBasicMaterial({ map: faceTex, toneMapped: false })); face.position.z = .156; g.add(face);
    const glass = new T.Mesh(new T.CircleGeometry(1.0, 64), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .08, roughness: 0, metalness: 0, clearcoat: 1 })); glass.position.z = .17; g.add(glass);
    const glow = new T.Mesh(new T.TorusGeometry(1.2, .02, 8, 120), new T.MeshBasicMaterial({ color: 0x7fd8ff, transparent: true, opacity: .6 })); glow.position.z = -.12; g.add(glow);
    const w = fit(g, 2.3);
    w.userData.tick = (t, a) => { glow.material.opacity = .35 + .3 * Math.sin(t * 2); w.rotation.y = Math.sin(a * .8) * .45; w.rotation.x = Math.sin(a * .5) * .15 - .05; if ((t * 4 | 0) % 2 === 0 && wxState.temp == null) drawFace(t); };
    return w;
  }

  function buildCondenser() {
    const g = new T.Group();
    const casing = M(0xc3c9d0, .5, .42);
    const pad = new T.Mesh(new T.BoxGeometry(1.5, .08, 1.5), M(0x5a626c, 0, .9)); pad.position.y = -.04; g.add(pad);
    const panels = [];
    const slat = new T.BoxGeometry(.98, .018, .012), post = new T.BoxGeometry(.05, .84, .05);
    for (let s = 0; s < 4; s++) {
      const piv = new T.Group(); piv.rotation.y = s * Math.PI / 2; g.add(piv);
      const p = new T.Group(); p.position.z = .5; piv.add(p);
      for (let k = 0; k < 24; k++) { const m = new T.Mesh(slat, casing); m.position.y = .12 + k * .032; m.rotation.x = -.35; p.add(m); }
      const pm = new T.Mesh(post, casing); pm.position.set(.49, .49, 0); p.add(pm);
      panels.push(p);
    }
    const coil = new T.Mesh(new T.BoxGeometry(.86, .74, .86), M(0x8fa0b2, .8, .35)); coil.position.y = .5; g.add(coil);
    const top = new T.Group(); top.position.y = .92; g.add(top);
    const lid = new T.Mesh(new T.BoxGeometry(1.04, .05, 1.04), casing); top.add(lid);
    [.12, .22, .32, .41].forEach(r => { const ring = new T.Mesh(new T.TorusGeometry(r, .007, 6, 64), dark); ring.rotation.x = Math.PI / 2; ring.position.y = .04; top.add(ring); });
    const blades = new T.Group(); blades.position.y = .06; top.add(blades);
    for (let k = 0; k < 3; k++) { const arm = new T.Group(); arm.rotation.y = k * Math.PI * 2 / 3; blades.add(arm); const b = new T.Mesh(new T.BoxGeometry(.32, .008, .14), dark); b.position.x = .2; b.rotation.x = .4; arm.add(b); }
    const hub = new T.Mesh(new T.CylinderGeometry(.06, .06, .05, 20), dark); hub.position.y = .07; top.add(hub);
    const line1 = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[.5, .2, .4], [.8, .2, .4], [1.1, .25, .3]].map(a => new T.Vector3(...a))), 20, .025, 8), dark); g.add(line1);
    const line2 = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[.5, .13, .3], [.8, .13, .3], [1.1, .16, .2]].map(a => new T.Vector3(...a))), 20, .014, 8), copper); g.add(line2);
    const w = fit(g, 2.2);
    w.userData.tick = (t, a, focus) => {
      blades.rotation.y = reduce ? 0 : t * 10;
      const open = focus * .18;
      panels.forEach(p => { p.position.z = .5 + open; });
      top.position.y = .92 + open * 1.2;
      w.rotation.y = .6 + a * 1.1; w.rotation.x = .32;
    };
    return w;
  }

  function buildCompressor() {
    const g = new T.Group();
    const shellM = M(0x1d4a3e, .6, .32);
    const shell = new T.Mesh(new T.CylinderGeometry(.5, .5, 1.1, 64), shellM); shell.position.y = .55; g.add(shell);
    const capT = new T.Mesh(new T.SphereGeometry(.5, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), shellM); capT.scale.y = .5; capT.position.y = 1.1; g.add(capT);
    const capB = new T.Mesh(new T.SphereGeometry(.5, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), shellM); capB.scale.y = .35; capB.position.y = 0; g.add(capB);
    const weld = new T.Mesh(new T.TorusGeometry(.505, .02, 8, 64), steel); weld.rotation.x = Math.PI / 2; weld.position.y = .82; g.add(weld);
    const base = new T.Mesh(new T.BoxGeometry(1.3, .06, 1.3), dark); base.position.y = -.2; g.add(base);
    for (let i = 0; i < 4; i++) { const f = new T.Mesh(new T.CylinderGeometry(.07, .09, .12, 16), M(0x222831, .2, .8)); f.position.set(i < 2 ? -.5 : .5, -.12, i % 2 ? -.5 : .5); g.add(f); }
    const term = new T.Mesh(new T.BoxGeometry(.3, .26, .14), dark); term.position.set(0, .7, .52); g.add(term);
    const pipe = (pts, r) => g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a => new T.Vector3(...a))), 40, r, 10), copper));
    pipe([[.0, 1.25, 0], [0, 1.55, 0], [.2, 1.7, 0], [.7, 1.7, 0], [.9, 1.55, 0]], .055);
    pipe([[-.5, .6, 0], [-.75, .6, 0], [-.85, .9, 0], [-.85, 1.4, 0]], .07);
    const glowM = new T.MeshBasicMaterial({ color: 0x7fd8ff, transparent: true, opacity: .0 });
    const ring = new T.Mesh(new T.TorusGeometry(.6, .015, 8, 80), glowM); ring.rotation.x = Math.PI / 2; ring.position.y = .55; g.add(ring);
    const w = fit(g, 2.1);
    const bx = g.position.x;
    w.userData.tick = (t, a, focus) => {
      g.position.x = bx + (reduce ? 0 : Math.sin(t * 40) * .004 * focus);
      glowM.opacity = focus * (.4 + .3 * Math.sin(t * 3)); ring.position.y = .55 + Math.sin(t * 1.5) * .35;
      w.rotation.y = -.4 + a * 1.2; w.rotation.x = .18;
    };
    return w;
  }

  function buildHeater() {
    const g = new T.Group();
    const jacket = M(0xe7ebf0, .35, .38);
    const tank = new T.Mesh(new T.CylinderGeometry(.5, .5, 1.9, 72), jacket); tank.position.y = .95; g.add(tank);
    const lid = new T.Mesh(new T.CylinderGeometry(.5, .5, .06, 72), M(0xd5dbe2, .5, .3)); lid.position.y = 1.93; g.add(lid);
    const base = new T.Mesh(new T.CylinderGeometry(.54, .56, .08, 72), M(0x6e7680, .2, .8)); base.position.y = .0; g.add(base);
    const label = new T.Mesh(new T.PlaneGeometry(.34, .44), M(0x1f6fd1, .1, .6)); label.position.set(0, 1.15, .501); g.add(label);
    const panel = new T.Mesh(new T.BoxGeometry(.22, .14, .04), dark); panel.position.set(0, .4, .5); g.add(panel);
    const knob = new T.Mesh(new T.CylinderGeometry(.04, .04, .03, 20), M(0xd9443a, .2, .5)); knob.rotation.x = Math.PI / 2; knob.position.set(0, .4, .53); g.add(knob);
    const glowM = new T.MeshBasicMaterial({ color: 0xff8a4c, transparent: true, opacity: .0 });
    const band = new T.Mesh(new T.CylinderGeometry(.505, .505, .5, 72, 1, true), glowM); band.position.y = .55; g.add(band);
    const inP = new T.Mesh(new T.CylinderGeometry(.045, .045, .6, 16), copper); inP.position.set(-.2, 2.2, 0); g.add(inP);
    const outP = new T.Mesh(new T.CylinderGeometry(.045, .045, .6, 16), copper); outP.position.set(.2, 2.2, 0); g.add(outP);
    const tp = new T.Mesh(new T.BoxGeometry(.12, .1, .1), M(0xc9a43b, .9, .3)); tp.position.set(.52, 1.75, 0); g.add(tp);
    const drain = new T.Mesh(new T.CylinderGeometry(.03, .03, 1.5, 12), copper); drain.position.set(.6, 1.0, 0); g.add(drain);
    const bubM = new T.MeshBasicMaterial({ color: 0xffc29a, transparent: true, opacity: .0 });
    const bubbles = [];
    for (let i = 0; i < 18; i++) { const b = new T.Mesh(new T.SphereGeometry(.03, 8, 6), bubM); b.userData = { a: Math.random() * 6.28, o: Math.random() }; g.add(b); bubbles.push(b); }
    const w = fit(g, 2.3);
    w.userData.tick = (t, a, focus) => {
      glowM.opacity = focus * (.25 + .15 * Math.sin(t * 2.5));
      bubM.opacity = focus * .9;
      bubbles.forEach(b => { const u = ((reduce ? 0 : t) * .25 + b.userData.o) % 1; b.position.set(Math.cos(b.userData.a) * .62, 2.0 + u * .9, Math.sin(b.userData.a) * .62 * .3); b.scale.setScalar(1 - u); });
      w.rotation.y = .5 + a * 1.0; w.rotation.x = .1;
    };
    return w;
  }

  function buildFan() {
    const g = new T.Group();
    const shroud = new T.Mesh(new T.TorusGeometry(1, .08, 24, 96), M(0xdfe5ec, .8, .25)); g.add(shroud);
    const shroud2 = new T.Mesh(new T.CylinderGeometry(1, 1, .3, 96, 1, true), M(0x9aa6b4, .7, .35, { side: T.DoubleSide })); shroud2.rotation.x = Math.PI / 2; g.add(shroud2);
    const hub = new T.Mesh(new T.SphereGeometry(.18, 32, 16), M(0x2a3139, .6, .3)); hub.scale.z = .7; g.add(hub);
    const rotor = new T.Group(); g.add(rotor);
    const bladeShape = new T.Shape(); bladeShape.moveTo(0, 0); bladeShape.bezierCurveTo(.2, .1, .55, .35, .82, .18); bladeShape.bezierCurveTo(.9, .0, .7, -.18, .12, -.12); bladeShape.lineTo(0, 0);
    const bladeGeo = new T.ExtrudeGeometry(bladeShape, { depth: .02, bevelEnabled: false });
    for (let i = 0; i < 5; i++) { const b = new T.Mesh(bladeGeo, M(0x1f6fd1, .4, .35)); b.rotation.z = i * Math.PI * 2 / 5; b.rotation.y = .35; rotor.add(b); }
    for (let i = 0; i < 6; i++) { const s = new T.Mesh(new T.BoxGeometry(2, .02, .02), dark); s.rotation.z = i * Math.PI / 6; s.position.z = .17; g.add(s); }
    const airM = new T.MeshBasicMaterial({ color: 0x7fd8ff, transparent: true, opacity: 0 });
    const air = []; for (let i = 0; i < 24; i++) { const p = new T.Mesh(new T.SphereGeometry(.025, 6, 6), airM); p.userData = { a: Math.random() * 6.28, r: .2 + Math.random() * .7, o: Math.random() }; g.add(p); air.push(p); }
    const w = fit(g, 2.2);
    w.userData.tick = (t, a, focus) => {
      rotor.rotation.z = reduce ? 0 : -t * (4 + focus * 8);
      airM.opacity = focus * .8;
      air.forEach(p => { const u = ((reduce ? 0 : t) * .6 + p.userData.o) % 1; p.position.set(Math.cos(p.userData.a) * p.userData.r, Math.sin(p.userData.a) * p.userData.r, .2 + u * 1.6); p.scale.setScalar(1 - u * .8); });
      w.rotation.y = -.5 + Math.sin(a) * .5; w.rotation.x = -.15;
    };
    return w;
  }

  /* ---------- renderer ---------- */
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, .1, 100); camera.position.set(0, 0, 12);
  scene.add(new T.HemisphereLight(0xd6ecff, 0x1a2a44, 1.0));
  const key = new T.DirectionalLight(0xffffff, 1.7); key.position.set(4, 6, 8); scene.add(key);
  const rim = new T.DirectionalLight(0x7fd8ff, 1.2); rim.position.set(-6, 2, -4); scene.add(rim);
  const warm = new T.PointLight(0xf2b27a, .7, 20); warm.position.set(5, -3, 4); scene.add(warm);

  const models = { thermostat: buildThermostat(), condenser: buildCondenser(), compressor: buildCompressor(), heater: buildHeater(), fan: buildFan() };
  const rig = new T.Group(); scene.add(rig);
  Object.values(models).forEach(m => { m.userData.w = 0; m.scale.setScalar(0); rig.add(m); });

  // ambient drifting particles (snowflakes & warm sparks)
  const partGeo = new T.OctahedronGeometry(.05, 0);
  const coolM = new T.MeshBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: .35 });
  const warmM = new T.MeshBasicMaterial({ color: 0xf2b27a, transparent: true, opacity: .3 });
  const parts = [];
  for (let i = 0; i < 46; i++) {
    const p = new T.Mesh(partGeo, Math.random() < .25 ? warmM : coolM);
    p.userData = { x: (Math.random() - .5) * 2, y: Math.random(), z: -2 - Math.random() * 6, s: .5 + Math.random() * 1.5, sp: .2 + Math.random() * .8 };
    scene.add(p); parts.push(p);
  }

  let vw = 0, vh = 0, hh = 0, hw = 0;
  function resize() {
    vw = window.innerWidth; vh = window.innerHeight;
    renderer.setSize(vw, vh, false); camera.aspect = vw / vh; camera.updateProjectionMatrix();
    hh = Math.tan(T.MathUtils.degToRad(15)) * 12; hw = hh * camera.aspect;
  }
  resize(); window.addEventListener("resize", resize);

  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  window.addEventListener("pointermove", e => { ptr.x = e.clientX / vw - .5; ptr.y = e.clientY / vh - .5; }, { passive: true });

  const cur = { x: 0, y: 0, s: 0, init: false };
  const clock = new T.Clock();
  let running = true;
  document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running) requestAnimationFrame(frame); });

  function frame() {
    if (!running) return;
    const t = clock.getElapsedTime();
    const sy = window.scrollY;

    // weights for each anchor by distance to viewport centre
    let sum = 0, tx = 0, ty = 0, ts = 0, maxW = 0;
    const per = {};
    const data = anchors.map(el => {
      const r = el.getBoundingClientRect();
      if (r.width === 0) return null;
      const cy = r.top + r.height / 2, cx = r.left + r.width / 2;
      const d = (cy - vh / 2) / (vh * .55);
      const w = Math.exp(-d * d);
      return { el, cx, cy, size: Math.min(r.width, r.height), w, m: el.dataset["3d"] };
    }).filter(Boolean);
    data.forEach(a => { sum += a.w; tx += a.cx * a.w; ty += a.cy * a.w; ts += a.size * a.w; maxW = Math.max(maxW, a.w); per[a.m] = (per[a.m] || 0) + a.w; });
    if (sum > 1e-4) { tx /= sum; ty /= sum; ts /= sum; }
    const presence = clamp01(maxW * 1.8);

    const k = cur.init ? .14 : 1; cur.init = true;
    cur.x += (tx - cur.x) * k; cur.y += (ty - cur.y) * k; cur.s += (ts - cur.s) * k;
    ptr.sx += (ptr.x - ptr.sx) * .05; ptr.sy += (ptr.y - ptr.sy) * .05;

    rig.position.set((cur.x / vw * 2 - 1) * hw, -(cur.y / vh * 2 - 1) * hh, 0);
    const worldSize = cur.s / vh * 2 * hh;
    rig.rotation.set(ptr.sy * .25, ptr.sx * .4, 0);

    const a = sy / vh;
    Object.entries(models).forEach(([name, m]) => {
      const target = sum > 1e-4 ? (per[name] || 0) / sum : 0;
      m.userData.w += (target - m.userData.w) * .12;
      const w = m.userData.w;
      const sc = Math.max(0, easeOutBack(clamp01(w))) * presence * worldSize / 2.2 * m.userData.k * .92;
      m.scale.setScalar(Math.max(sc, 0.0001));
      m.visible = sc > .001;
      if (m.visible) {
        m.userData.tick(t, a, w * presence);
        m.rotation.y += (1 - w) * Math.PI * 1.2;
        m.position.y = Math.sin(t * 1.1) * .06 * worldSize;
      }
    });

    parts.forEach(p => {
      const u = p.userData;
      const span = hh * 3.2, raw = u.y * span + sy * .002 * u.sp * hh;
      const yy = ((raw % span) + span) % span;
      p.position.set(u.x * hw * 1.6, yy - span / 2, u.z);
      p.rotation.set(t * u.sp, t * u.sp * .7, 0);
      p.scale.setScalar(u.s);
    });

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
