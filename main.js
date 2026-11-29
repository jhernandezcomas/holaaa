/* Blue Harbor Comfort Solutions — scene engine.
   No document scroll: one wheel tick, swipe or key press moves between five scenes. */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const stage = $("#stage");
  const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } } };

  // easings (measured from the reference reel)
  const QOUT = "cubic-bezier(.25,1,.5,1)", COUT = "cubic-bezier(.33,1,.68,1)", CIN = "cubic-bezier(.32,0,.67,0)";
  const running = new Set();
  function anim(el, frames, o) {
    if (!el) return null;
    const a = el.animate(frames, Object.assign({ fill: "both" }, o));
    running.add(a); a.finished.then(() => running.delete(a)).catch(() => running.delete(a));
    return a;
  }
  function commitAll() {
    running.forEach(a => { try { a.commitStyles(); } catch { /* detached */ } a.cancel(); });
    running.clear();
  }

  /* ---------------- i18n ---------------- */
  let lang = "en";
  const i18n = $$("[data-es]"); i18n.forEach(el => { el.dataset.en = el.innerHTML; });
  const phs = $$("[data-ph-es]"); phs.forEach(el => { el.dataset.phEn = el.placeholder; });
  const L = (en, es) => (lang === "es" ? es : en);
  const langListeners = [];
  function setLang(l) {
    lang = l === "es" ? "es" : "en";
    i18n.forEach(el => { el.innerHTML = lang === "es" ? el.dataset.es : el.dataset.en; });
    phs.forEach(el => { el.placeholder = lang === "es" ? el.dataset.phEs : el.dataset.phEn; });
    document.documentElement.lang = lang;
    $$(".lang button").forEach(b => { const on = b.dataset.lang === lang; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", String(on)); });
    store.set("bh-lang", lang);
    langListeners.forEach(fn => fn());
  }
  $$(".lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));

  /* ---------------- marsh dunes (SVG, built once) ---------------- */
  function buildDunes() {
    const NS = "http://www.w3.org/2000/svg";
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    function ridge(side) {
      // left dune: high at the left edge, slopes into a V at bottom centre (720,810)
      const pts = [];
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        const x = side === "l" ? u * 720 : 1440 - u * 720;
        const base = 500 + Math.pow(u, 1.6) * 310;
        const bump = Math.sin(u * 9 + (side === "l" ? 0 : 2)) * 10 * (1 - u) + (rnd() - .5) * 6 * (1 - u);
        pts.push([x, Math.min(810, base + bump)]);
      }
      return pts;
    }
    function draw(svg, side) {
      const pts = ridge(side);
      const id = "d" + side;
      svg.innerHTML = `
        <defs>
          <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121821"/><stop offset=".45" stop-color="#080b10"/><stop offset="1" stop-color="#040507"/></linearGradient>
          <linearGradient id="${id}r" x1="${side === "l" ? 0 : 1}" y1="0" x2="${side === "l" ? 1 : 0}" y2="0"><stop offset="0" stop-color="#f2a46b" stop-opacity=".95"/><stop offset=".55" stop-color="#c5794b" stop-opacity=".6"/><stop offset="1" stop-color="#c5794b" stop-opacity="0"/></linearGradient>
          <filter id="${id}g" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
        </defs>`;
      const d = "M" + pts.map(p => p.join(",")).join(" L");
      const close = side === "l" ? ` L720,810 L0,810 Z` : ` L720,810 L1440,810 Z`;
      const g = document.createElementNS(NS, "g"); svg.appendChild(g);
      const glow = document.createElementNS(NS, "path"); glow.setAttribute("d", d); glow.setAttribute("fill", "none"); glow.setAttribute("stroke", `url(#${id}r)`); glow.setAttribute("stroke-width", "16"); glow.setAttribute("filter", `url(#${id}g)`); glow.setAttribute("opacity", ".75"); g.appendChild(glow);
      // spartina grass along the ridge
      let grass = "";
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], u = i / 60;
        const n = Math.round(7 * (1 - u * .6));
        for (let k = 0; k < n; k++) {
          const t = rnd(), x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + 4;
          const h = (14 + rnd() * 40) * (1 - u * .7), lean = (rnd() - .35) * 16 * (side === "l" ? 1 : -1);
          grass += `M${x.toFixed(1)},${y.toFixed(1)} Q${(x + lean * .3).toFixed(1)},${(y - h * .6).toFixed(1)} ${(x + lean).toFixed(1)},${(y - h).toFixed(1)} `;
        }
      }
      const gp = document.createElementNS(NS, "path"); gp.setAttribute("d", grass); gp.setAttribute("fill", "none"); gp.setAttribute("stroke", "#06080c"); gp.setAttribute("stroke-width", "2.2"); gp.setAttribute("stroke-linecap", "round"); g.appendChild(gp);
      const rimG = document.createElementNS(NS, "path"); rimG.setAttribute("d", grass); rimG.setAttribute("fill", "none"); rimG.setAttribute("stroke", `url(#${id}r)`); rimG.setAttribute("stroke-width", ".9"); rimG.setAttribute("opacity", ".35"); g.appendChild(rimG);
      const body = document.createElementNS(NS, "path"); body.setAttribute("d", d + close); body.setAttribute("fill", `url(#${id}f)`); g.appendChild(body);
      const rim = document.createElementNS(NS, "path"); rim.setAttribute("d", d); rim.setAttribute("fill", "none"); rim.setAttribute("stroke", `url(#${id}r)`); rim.setAttribute("stroke-width", "2.2"); g.appendChild(rim);
    }
    draw($("#moundL"), "l"); draw($("#moundR"), "r");
  }
  buildDunes();

  /* ---------------- hero title fit (desktop one-liner) ---------------- */
  const hTitle = $(".h-title"), hTitleSpan = $("#hTitle");
  function fitTitle() {
    hTitle.style.fontSize = "";
    if (getComputedStyle(hTitle).whiteSpace !== "nowrap") return;
    const u = Math.min(innerWidth / 1440, innerHeight / 810), limit = 1140 * u;
    const r = document.createRange(); r.selectNodeContents(hTitleSpan);
    const w = r.getBoundingClientRect().width;
    if (w > limit) hTitle.style.fontSize = (parseFloat(getComputedStyle(hTitle).fontSize) * limit / w) + "px";
  }
  langListeners.push(fitTitle); window.addEventListener("resize", fitTitle);

  /* ---------------- element handles ---------------- */
  const plates = $$(".plate");
  const moundL = $("#moundL"), moundR = $("#moundR"), fg = $("#fg");
  const letters = $$("#word i");
  const navLinks = $$(".links a");
  const menuBtn = $("#menuBtn");
  const glyphs = $(".glyphs");
  const bodySpan = $(".h-body span");
  const wxcard = $("#wx"), wxtip = $("#wxTip");
  const miRows = $$(".mi");
  const scenes = $$(".sc");
  const shade2 = $("#shade2"), sweep = $("#sweep");
  let scene = 0, locked = true;

  /* ---------------- intro ---------------- */
  function heroIntro(base, full) {
    if (full) anim(plates[0], [{ transform: "scale(1.3)" }, { transform: "none" }], { delay: base, duration: 1350, easing: QOUT });
    anim(moundR, [{ transform: "translateX(45%)" }, { transform: "none" }], { delay: base, duration: 1700, easing: QOUT });
    anim(moundL, [{ transform: "translateX(-45%)" }, { transform: "none" }], { delay: base + 40, duration: 1700, easing: QOUT });
    if (full) {
      navLinks.forEach((a, i) => anim(a, [{ transform: "translateY(-110%)" }, { transform: "none" }], { delay: base + 100 * (i + 1), duration: 300, easing: COUT }));
      [menuBtn, $(".lang"), $(".logo__txt")].forEach(el => anim(el, [{ opacity: 0 }, { opacity: 1 }], { delay: base + 530, duration: 200, easing: "linear" }));
      anim(glyphs, [{ opacity: 0, transform: "translateX(10px)" }, { opacity: 1, transform: "none" }], { delay: base + 600, duration: 400, easing: COUT });
      anim($(".counter"), [{ opacity: 0 }, { opacity: 1 }], { delay: base + 970, duration: 300, easing: "linear" });
    }
    anim(hTitleSpan, [{ transform: "translateY(-100%)" }, { transform: "none" }], { delay: base + 390, duration: 950, easing: COUT });
    anim(bodySpan, [{ transform: "translateY(100%)" }, { transform: "none" }], { delay: base + 450, duration: 900, easing: COUT });
    anim(wxcard, [{ opacity: 0 }, { opacity: 1 }], { delay: base + 570, duration: 260, easing: "linear" });
    anim(wxtip, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { delay: base + 760, duration: 500, easing: COUT });
    [0, 100, 270, 240, 200, 370].forEach((d, i) => anim(letters[i], [{ opacity: 0, transform: "translateY(.06em)" }, { opacity: 1, transform: "none" }], { delay: base + 630 + d, duration: 450, easing: COUT }));
    [730, 870, 970, 1000].forEach((d, i) => anim(miRows[i], [{ transform: "translateY(100%)" }, { transform: "none" }], { delay: base + d, duration: 220, easing: COUT }));
  }

  function heroOut() {
    anim(hTitleSpan, [{ transform: "none" }, { transform: "translateY(-100%)" }], { delay: 0, duration: 280, easing: CIN });
    anim(bodySpan, [{ transform: "none" }, { transform: "translateY(100%)" }], { delay: 50, duration: 250, easing: CIN });
    miRows.forEach((m, i) => anim(m, [{ transform: "none" }, { transform: "translateY(100%)" }], { delay: i * 20, duration: 260, easing: CIN }));
    anim(wxcard, [{ opacity: 1 }, { opacity: 0 }], { delay: 350, duration: 130, easing: "linear" });
    anim(wxtip, [{ opacity: 1 }, { opacity: 0 }], { delay: 0, duration: 200, easing: "linear" });
    const word = $("#word"), fgR = fg.getBoundingClientRect(), wR = word.getBoundingClientRect();
    const D = (fgR.bottom - wR.top) + 8;
    letters.forEach((el, i) => anim(el, [{ transform: "none" }, { transform: `translateY(${D}px)` }], { delay: i * 65, duration: 450, easing: CIN }));
    anim(moundL, [{ transform: "none" }, { transform: "translateX(-51%)" }], { delay: 20, duration: 560, easing: CIN });
    anim(moundR, [{ transform: "none" }, { transform: "translateX(51%)" }], { delay: 150, duration: 450, easing: CIN });
  }

  /* ---------------- glide curve (55 keyframes over 1.8 s) ---------------- */
  const F = [];
  for (let k = 0; k <= 54; k++) { const t = k / 54 * 1.8; F.push(k === 54 ? 0 : t < .47 ? 1 - 1.506 * t : .293 * Math.exp(-(t - .47) / .232)); }
  const glide = (fn) => F.map((f, k) => ({ offset: k / 54, transform: `translateY(${fn(f).toFixed(2)}px)`, opacity: 1 }));

  function inEls(sc) { return $$("[data-in]", sc); }
  function lagOut(el) { const l = +el.dataset.lag || 0; return el.classList.contains("card") || el.classList.contains("panel") ? 300 - Math.min(l, 300) : Math.max(0, 100 - l); }

  function sideIn(sc, dir, base) {
    sc.classList.add("is-vis");
    const H = innerHeight;
    inEls(sc).forEach(el => anim(el, glide(f => f * H * dir), { delay: base + (+el.dataset.lag || 0), duration: 1800, easing: "linear" }));
  }
  function sideOut(sc, dir) {
    const H = innerHeight;
    inEls(sc).forEach(el => anim(el, glide(f => -(1 - f) * H * dir), { delay: dir > 0 ? (+el.dataset.lag || 0) * .5 : lagOut(el), duration: 1800, easing: "linear" }));
  }

  /* ---------------- camera move between plates ---------------- */
  function camera(from, to, dir, delay, dur) {
    const A = plates[from], B = plates[to];
    if (RM) { A.classList.remove("is-on"); B.classList.add("is-on"); A.style.opacity = ""; B.style.opacity = ""; return; }
    B.style.opacity = ""; B.classList.add("is-on");
    anim(A, [{ transform: "none", filter: "blur(0px)" }, { transform: `scale(1.24) translateX(${-dir * 7}%)`, filter: "blur(6px)" }], { delay, duration: dur, easing: "cubic-bezier(.45,0,.2,1)" });
    anim(A, [{ opacity: 1 }, { opacity: 0 }], { delay: delay + dur * .2, duration: dur * .5, easing: "linear" });
    anim(B, [{ transform: `scale(1.26) translateX(${dir * 8}%)`, filter: "blur(8px)" }, { transform: "none", filter: "blur(0px)" }], { delay, duration: dur, easing: "cubic-bezier(.2,.7,.2,1)" });
    anim(B, [{ opacity: 0 }, { opacity: 1 }], { delay: delay + dur * .15, duration: dur * .45, easing: "linear" });
    anim(sweep, [{ opacity: 0, transform: `translateX(${-dir * 40}%)` }, { opacity: 1, offset: .5 }, { opacity: 0, transform: `translateX(${dir * 40}%)` }], { delay: delay + 100, duration: dur, easing: "ease-in-out" });
    setTimeout(() => { A.classList.remove("is-on"); }, delay + dur);
  }

  /* ---------------- chrome state ---------------- */
  function markScene(n) {
    $$(".glyphs button").forEach(b => b.classList.toggle("is-on", +b.dataset.go === n));
    navLinks.forEach(a => a.classList.toggle("is-on", +a.dataset.go === n));
    $("#cNow").textContent = String(n + 1).padStart(2, "0");
    $(".counter").style.setProperty("--cp", ((n + 1) / 5 * 100) + "%");
    stage.classList.toggle("not-hero", n !== 0);
  }

  /* ---------------- go to scene ---------------- */
  function go(target) {
    if (locked || target === scene || target < 0 || target > 4) return;
    const from = scene, dir = target > from ? 1 : -1;
    const fromEl = scenes[from], toEl = scenes[target];
    locked = true; scene = target; markScene(target);
    commitAll();
    if (RM) {
      fromEl.classList.remove("is-vis", "is-shown"); toEl.classList.add("is-vis", "is-shown");
      camera(from, target, dir, 0, 0);
      fg.style.visibility = target === 0 ? "" : "hidden";
      shade2.style.opacity = target === 0 ? "0" : "1";
      locked = false; return;
    }
    // out
    if (from === 0) heroOut(); else { fromEl.classList.remove("is-shown"); sideOut(fromEl, dir); }
    // in
    if (target === 0) { toEl.classList.add("is-vis"); heroIntro(800, false); }
    else sideIn(toEl, dir, from === 0 ? 180 : 260);
    anim(shade2, [{ opacity: from === 0 ? 0 : 1 }, { opacity: target === 0 ? 0 : 1 }], { delay: target === 0 ? 200 : 300, duration: 900, easing: COUT });
    camera(from, target, dir, from === 0 ? 550 : target === 0 ? 200 : 350, 1700);
    setTimeout(() => {
      fromEl.classList.remove("is-vis");
      if (target !== 0) toEl.classList.add("is-shown");
      locked = false;
    }, 2300);
  }

  /* ---------------- input ---------------- */
  const isField = el => el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT");
  window.addEventListener("wheel", e => {
    e.preventDefault();
    if (overlay.classList.contains("is-open")) return;
    if (Math.abs(e.deltaY) > 4) go(scene + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });
  let tx = 0, ty = 0, tActive = false;
  window.addEventListener("touchstart", e => { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; tActive = !e.target.closest(".days, .cards--plans, input[type=range]"); }, { passive: true });
  window.addEventListener("touchmove", e => { const t = e.touches[0]; if (tActive && Math.abs(t.clientY - ty) > Math.abs(t.clientX - tx)) e.preventDefault(); }, { passive: false });
  window.addEventListener("touchend", e => {
    if (!tActive) return; const t = e.changedTouches[0], dy = t.clientY - ty, dx = t.clientX - tx;
    if (Math.abs(dy) > 30 && Math.abs(dy) > Math.abs(dx)) go(scene + (dy < 0 ? 1 : -1));
  });
  window.addEventListener("keydown", e => {
    if (isField(document.activeElement)) return;
    if (["ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(scene + 1); }
    if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); go(scene - 1); }
    if (e.key === "Escape") setOverlay(false);
  });

  const overlay = $("#overlay");
  function setOverlay(open) { overlay.classList.toggle("is-open", open); overlay.setAttribute("aria-hidden", String(!open)); menuBtn.setAttribute("aria-expanded", String(open)); }
  menuBtn.addEventListener("click", () => setOverlay(!overlay.classList.contains("is-open")));

  let pickedPlan = "";
  $$("[data-go]").forEach(a => a.addEventListener("click", e => {
    e.preventDefault();
    const n = +a.dataset.go;
    if (a.dataset.svc) { const r = $(`input[name="svc"][value="${a.dataset.svc}"]`); if (r) r.checked = true; }
    if (a.dataset.plan) { pickedPlan = a.dataset.plan; const r = $('input[name="svc"][value="Harbor Club membership"]'); if (r) r.checked = true; }
    if (overlay.classList.contains("is-open")) { setOverlay(false); setTimeout(() => go(n), 450); } else go(n);
  }));

  /* ---------------- tools ---------------- */
  $$(".tab").forEach(t => t.addEventListener("click", () => {
    $$(".tab").forEach(x => { const on = x === t; x.classList.toggle("is-on", on); x.setAttribute("aria-selected", String(on)); });
    $$(".tp").forEach(p => p.classList.toggle("is-on", p.dataset.tp === t.dataset.tab));
  }));
  (() => { // system check
    const qs = $$(".qs"); let score = 0, qi = 0, res = null;
    const show = n => { qs.forEach((q, i) => q.classList.toggle("is-on", i === n)); qi = n; };
    const R = () => [
      [L("Looking good", "Todo bien"), L("Your systems sound healthy", "Tus sistemas se ven sanos"), L("Keep them that way with a yearly Blue Harbor tune-up and water heater flush.", "Mantenlos así con un mantenimiento anual de Blue Harbor y el drenado del calentador.")],
      [L("Due soon", "Pronto"), L("A maintenance visit is due", "Toca una visita de mantenimiento"), L("Nothing urgent, but a tune-up in the next few weeks keeps small issues from adding up.", "Nada urgente, pero un mantenimiento en las próximas semanas evita que los detalles se acumulen.")],
      [L("Needs attention", "Requiere atención"), L("Book a visit soon", "Agenda una visita pronto"), L("Those signs usually mean airflow, drainage or sediment problems. Let Blue Harbor inspect it before it fails.", "Esas señales suelen indicar problemas de aire, drenaje o sedimento. Deja que Blue Harbor lo revise antes de que falle.")]
    ];
    const render = () => { if (res == null) return; const r = R()[res]; $("#qrLbl").textContent = r[0]; $("#qrT").textContent = r[1]; $("#qrD").textContent = r[2]; };
    $$(".opts button").forEach(b => b.addEventListener("click", () => { score += +b.dataset.s; if (qi < 2) show(qi + 1); else { res = score <= 1 ? 0 : score <= 4 ? 1 : 2; render(); show(3); } }));
    $("#qrAgain").addEventListener("click", () => { score = 0; res = null; show(0); });
    langListeners.push(render);
  })();
  const fill = el => el.style.setProperty("--fill", ((el.value - el.min) / (el.max - el.min) * 100) + "%");
  (() => { // repair or replace
    const a = $("#rrAge"), c = $("#rrCost"), box = $(".rr");
    const upd = () => {
      fill(a); fill(c);
      const s = +a.value * +c.value;
      $("#rrA").textContent = a.value + L(" yrs", " años"); $("#rrC").textContent = "$" + (+c.value).toLocaleString("en-US"); $("#rrS").textContent = s.toLocaleString("en-US");
      box.classList.remove("ok", "mid", "bad");
      if (s < 3500) { box.classList.add("ok"); $("#rrT").textContent = L("Repair it. Regular maintenance will add years.", "Repáralo. El mantenimiento regular le suma años."); }
      else if (s < 5000) { box.classList.add("mid"); $("#rrT").textContent = L("Borderline. Repair, but start planning a replacement.", "En el límite. Repara, pero planea el reemplazo."); }
      else { box.classList.add("bad"); $("#rrT").textContent = L("Consider replacing. We'll give you an honest second opinion.", "Considera reemplazar. Te damos una segunda opinión honesta."); }
    };
    [a, c].forEach(i => i.addEventListener("input", upd)); langListeners.push(upd); upd();
  })();
  (() => { // coverage
    const Z = ["29492", "29464", "29466", "29401", "29403", "29405", "29406", "29407", "29409", "29410", "29412", "29414", "29418", "29420", "29423", "29424", "29425", "29429", "29439", "29445", "29449", "29451", "29455", "29456", "29457", "29461", "29470", "29482", "29483", "29485", "29486", "29404"];
    const inp = $("#zipIn"), out = $("#zipR"); let st = null;
    const render = () => {
      out.classList.remove("yes", "no"); if (st === null) return;
      if (st === "bad") out.textContent = L("Enter a 5-digit ZIP code.", "Escribe un código postal de 5 dígitos.");
      else if (st) { out.classList.add("yes"); out.textContent = L(`Yes, Blue Harbor covers ${inp.value}. Book your visit.`, `Sí, Blue Harbor cubre ${inp.value}. Agenda tu visita.`); }
      else { out.classList.add("no"); out.textContent = L(`${inp.value} may be outside our area. Send a request and we'll confirm.`, `${inp.value} puede estar fuera de la zona. Envía tu solicitud y te confirmamos.`); }
    };
    const check = () => { const z = inp.value.trim(); st = /^\d{5}$/.test(z) ? Z.includes(z) : "bad"; render(); };
    $("#zipBtn").addEventListener("click", check);
    inp.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
    inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, "").slice(0, 5); });
    langListeners.push(render);
  })();

  /* ---------------- toast & copy ---------------- */
  const toast = $("#toast"); let tt;
  const showToast = m => { toast.textContent = m; toast.classList.add("is-on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("is-on"), 2200); };
  function copy(text, el) {
    const fb = () => { if (el) { const s = getSelection(), r = document.createRange(); r.selectNodeContents(el); s.removeAllRanges(); s.addRange(r); } showToast(L("Select the text and copy it", "Selecciona el texto y cópialo")); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => showToast(L("Copied", "Copiado")), fb); else fb();
  }
  $("#copyMail").addEventListener("click", () => copy("info@blueharborsolutions.com", $("#mailTxt")));

  /* ---------------- booking wizard ---------------- */
  (() => {
    const form = $("#wiz"), steps = $$(".wz", form), dots = $$(".wiz__dots li", form), err = $("#err");
    let cur = 0;
    const show = n => { cur = n; steps.forEach((s, i) => s.classList.toggle("is-on", i === n)); dots.forEach((d, i) => d.classList.toggle("is-on", i <= Math.min(n, 2))); };
    const buildDays = () => {
      const box = $("#days"), keep = (form.querySelector('input[name="day"]:checked') || {}).value;
      box.innerHTML = ""; const d = new Date(); let n = 0;
      while (n < 12) {
        d.setDate(d.getDate() + 1); if (d.getDay() === 0) continue;
        const iso = d.toISOString().slice(0, 10), loc = lang === "es" ? "es-US" : "en-US";
        const l = document.createElement("label");
        l.innerHTML = `<input type="radio" name="day" value="${iso}"><span>${d.toLocaleDateString(loc, { weekday: "short" })}<b>${d.getDate()}</b>${d.toLocaleDateString(loc, { month: "short" })}</span>`;
        box.appendChild(l); n++;
      }
      (box.querySelector(`input[value="${keep}"]`) || box.querySelector("input")).checked = true;
    };
    buildDays(); langListeners.push(buildDays);
    $$("[data-next]", form).forEach(b => b.addEventListener("click", () => show(cur + 1)));
    $$("[data-prev]", form).forEach(b => b.addEventListener("click", () => show(cur - 1)));
    form.addEventListener("submit", e => {
      e.preventDefault();
      const name = $("#fName").value.trim(), phone = $("#fPhone").value.trim(), email = $("#fEmail").value.trim();
      if (!name || phone.replace(/\D/g, "").length < 7 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = L("Add your name, phone and a valid email.", "Agrega tu nombre, teléfono y un correo válido."); err.hidden = false; return; }
      err.hidden = true;
      const urgent = $("#urgent").checked;
      const lines = [
        urgent ? L("*** URGENT ***", "*** URGENTE ***") : "",
        `${L("Service", "Servicio")}: ${form.querySelector('input[name="svc"]:checked').value}`,
        pickedPlan ? `Plan: ${pickedPlan}` : "",
        `${L("Preferred day", "Día preferido")}: ${form.querySelector('input[name="day"]:checked').value}`,
        `${L("Window", "Ventana")}: ${form.querySelector('input[name="win"]:checked').value}`,
        `${L("Name", "Nombre")}: ${name}`, `${L("Phone", "Teléfono")}: ${phone}`, `${L("Email", "Correo")}: ${email}`,
        $("#fZip").value ? `ZIP: ${$("#fZip").value}` : ""
      ].filter(Boolean).join("\n");
      $("#sum").textContent = lines;
      $("#mailto").href = `mailto:info@blueharborsolutions.com?subject=${encodeURIComponent((urgent ? "URGENT · " : "") + "Blue Harbor · " + L("Service request", "Solicitud de servicio") + " · " + name)}&body=${encodeURIComponent(lines)}`;
      show(3);
    });
    $("#copySum").addEventListener("click", () => copy($("#sum").textContent, $("#sum")));
    $("#newReq").addEventListener("click", () => { form.reset(); pickedPlan = ""; buildDays(); show(0); });
    $("#fZip").addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 5); });
  })();

  /* ---------------- live local weather ---------------- */
  (() => {
    const ICON = {
      sun: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="9"/><path d="M24 5v5M24 38v5M5 24h5M38 24h5M10.6 10.6l3.5 3.5M33.9 33.9l3.5 3.5M10.6 37.4l3.5-3.5M33.9 14.1l3.5-3.5"/></svg>',
      moon: '<svg viewBox="0 0 48 48"><path d="M33 30A13 13 0 0 1 20 13a13 13 0 1 0 13 17Z"/></svg>',
      cloud: '<svg viewBox="0 0 48 48"><path d="M13 36h22a8 8 0 0 0 0-16 11 11 0 0 0-21 3 6.5 6.5 0 0 0-1 13Z"/></svg>',
      rain: '<svg viewBox="0 0 48 48"><path d="M13 28h22a8 8 0 0 0 0-16 11 11 0 0 0-21 3 6.5 6.5 0 0 0-1 13Z"/><path d="M16 34l-2 6M24 34l-2 6M32 34l-2 6"/></svg>',
      snow: '<svg viewBox="0 0 48 48"><path d="M24 6v36M8.4 15l31.2 18M39.6 15 8.4 33"/></svg>',
      storm: '<svg viewBox="0 0 48 48"><path d="M13 26h22a8 8 0 0 0 0-16 11 11 0 0 0-21 3 6.5 6.5 0 0 0-1 13Z"/><path d="m24 28-4 8h6l-3 7"/></svg>'
    };
    const kind = c => c <= 1 ? "sun" : c <= 48 ? "cloud" : c <= 67 || (c >= 80 && c <= 82) ? "rain" : c <= 77 || c === 85 || c === 86 ? "snow" : c >= 95 ? "storm" : "cloud";
    const COND = { sun: ["Clear", "Despejado"], cloud: ["Cloudy", "Nublado"], rain: ["Rain", "Lluvia"], snow: ["Snow", "Nieve"], storm: ["Storm", "Tormenta"] };
    const FALL = { lat: 32.8656, lon: -79.9068, city: "Charleston", region: "SC", country: "US", fallback: true };
    const sig = ms => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
    const getJSON = u => fetch(u, { signal: sig(6000) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
    let data = null;
    async function locate() {
      try { const j = await getJSON("https://get.geojs.io/v1/ip/geo.json"); if (j.latitude) return { lat: +j.latitude, lon: +j.longitude, city: j.city, region: j.region, country: j.country_code }; } catch { /* next */ }
      try { const j = await getJSON("https://ipapi.co/json/"); if (j.latitude) return { lat: j.latitude, lon: j.longitude, city: j.city, region: j.region_code, country: j.country_code }; } catch { /* fallback */ }
      return FALL;
    }
    function render() {
      if (!data) return;
      const C = data.loc.country && data.loc.country !== "US";
      const f = data.w ? data.w.t : null;
      $("#wxTemp").textContent = f == null ? "--" : String(Math.round(C ? (f - 32) * 5 / 9 : f));
      $("#wxUnit").textContent = C ? "°C" : "°F";
      const place = [data.loc.city, data.loc.region].filter(Boolean).join(", ");
      if (!data.w) { $("#wxPlace").textContent = L("Charleston, SC", "Charleston, SC"); $("#wxIcon").innerHTML = ICON.cloud; $("#wxTip").textContent = L("Blue Harbor tip: 78°F at home in summer keeps bills in check.", "Consejo Blue Harbor: 78 °F en casa en verano cuida tu factura."); return; }
      const k = kind(data.w.code);
      $("#wxIcon").innerHTML = k === "sun" && !data.w.day ? ICON.moon : ICON[k];
      $("#wxPlace").textContent = place + " · " + L(COND[k][0], COND[k][1]);
      let tip;
      if (f >= 88) tip = L(`It's hot in ${data.loc.city || "your area"}. Set 76–78°F and let Blue Harbor keep your AC ready.`, `Hace calor en ${data.loc.city || "tu zona"}. Pon 76–78 °F y deja que Blue Harbor tenga tu AC listo.`);
      else if (f >= 76) tip = L("Cooling weather. A clean coil and 78°F at home keep bills in check.", "Clima de aire acondicionado. Un serpentín limpio y 78 °F en casa cuidan tu factura.");
      else if (f >= 60) tip = L("Mild weather: the best time for a Blue Harbor tune-up.", "Clima templado: el mejor momento para un mantenimiento Blue Harbor.");
      else tip = L("Cool outside. 68°F for heating, and protect exposed pipes.", "Fresco afuera. 68 °F de calefacción y protege las tuberías expuestas.");
      $("#wxTip").textContent = tip;
      wxcard.classList.toggle("is-hot", f >= 76);
    }
    async function load() {
      wxcard.classList.add("is-loading");
      const loc = await locate();
      let w = null;
      try {
        const j = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${(+loc.lat).toFixed(3)}&longitude=${(+loc.lon).toFixed(3)}&current=temperature_2m,weather_code,is_day&temperature_unit=fahrenheit&timezone=auto`);
        w = { t: j.current.temperature_2m, code: j.current.weather_code, day: j.current.is_day === 1 };
      } catch { w = null; }
      data = { loc, w }; wxcard.classList.remove("is-loading"); render();
      if (w) store.set("bh-wx", JSON.stringify({ at: Date.now(), data }));
    }
    langListeners.push(render);
    try { const c = JSON.parse(store.get("bh-wx") || "null"); if (c && Date.now() - c.at < 15 * 60e3) { data = c.data; render(); return; } } catch { /* ignore */ }
    load();
  })();

  /* ---------------- boot ---------------- */
  $("#yr").textContent = String(new Date().getFullYear());
  const saved = store.get("bh-lang");
  setLang(saved || ((navigator.language || "").toLowerCase().startsWith("es") ? "es" : "en"));
  markScene(0);
  scenes[0].classList.add("is-vis");
  $$('input[type="range"]').forEach(fill);

  let started = false;
  function start() {
    if (started) return; started = true;
    fitTitle();
    if (RM) { stage.classList.remove("pre"); stage.classList.add("rm"); locked = false; return; }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      heroIntro(0, true);
      stage.classList.remove("pre");
      setTimeout(() => { locked = false; }, 1450);
    }));
  }
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  const plateReady = plates[0].decode ? plates[0].decode().catch(() => {}) : Promise.resolve();
  Promise.all([fontsReady, plateReady]).then(start);
  setTimeout(start, 2500);

  // deep links (#services, #club, #tools, #book)
  const HASH = { "#services": 1, "#club": 2, "#tools": 3, "#book": 4 };
  if (HASH[location.hash]) setTimeout(() => go(HASH[location.hash]), 1600);
})();
