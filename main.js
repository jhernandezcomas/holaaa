/* Blue Harbor Comfort Solutions — interactions */
(() => {
  "use strict";
  const doc = document.documentElement;
  doc.classList.add("js");
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* unavailable */ } }
  };
  const fmt$ = n => "$" + Math.round(n).toLocaleString("en-US");

  /* ---------------- i18n (inline data-es) ---------------- */
  let lang = "en";
  const i18nEls = $$("[data-es]");
  i18nEls.forEach(el => { el.dataset.en = el.innerHTML; });
  const L = (en, es) => (lang === "es" ? es : en);
  const listeners = [];
  const onLang = fn => listeners.push(fn);

  function applyLang(next, animate = true) {
    lang = next === "es" ? "es" : "en";
    const swap = () => {
      i18nEls.forEach(el => { el.innerHTML = lang === "es" ? el.dataset.es : el.dataset.en; });
      doc.lang = lang;
      $$(".lang__btn").forEach(b => { const on = b.dataset.lang === lang; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
      $(".lang").dataset.active = lang;
      listeners.forEach(fn => fn());
    };
    if (animate && !reduce) { document.body.classList.add("is-swapping"); setTimeout(() => { swap(); document.body.classList.remove("is-swapping"); }, 220); }
    else swap();
    store.set("bh-lang", lang);
  }
  $$(".lang__btn").forEach(b => b.addEventListener("click", () => applyLang(b.dataset.lang)));

  /* ---------------- preloader ---------------- */
  let loadedOnce = false;
  function finishLoad() {
    if (loadedOnce) return; loadedOnce = true;
    $("#preloader").classList.add("is-done");
    doc.classList.add("is-loaded"); document.body.classList.add("is-loaded");
    startHeroThermo(); revealInView();
  }
  if (reduce) finishLoad();
  else { window.addEventListener("load", () => setTimeout(finishLoad, 700)); setTimeout(finishLoad, 2600); }

  /* ---------------- scroll-linked chrome ---------------- */
  const header = $("#header"), progress = $("#scrollProgress"), toTop = $("#toTop"), ring = $("#toTopRing");
  const bandImg = $(".band__bg img"), band = $(".band"), stepsPath = $("#stepsPath"), steps = $("#steps");
  const actionbar = $("#actionbar"), menu = $("#mobileMenu");
  let lastY = window.scrollY, ticking = false;
  function onScroll() {
    const y = window.scrollY, max = doc.scrollHeight - innerHeight, p = max > 0 ? y / max : 0;
    progress.style.transform = `scaleX(${p})`;
    ring.style.strokeDashoffset = String(132 - 132 * p);
    header.classList.toggle("is-scrolled", y > 30);
    const menuOpen = menu.classList.contains("is-open");
    if (!menuOpen && y > 500 && y > lastY + 4) header.classList.add("is-hidden");
    if (y < lastY - 4) header.classList.remove("is-hidden");
    toTop.classList.toggle("is-on", y > 700);
    const bookR = $("#book").getBoundingClientRect();
    actionbar.classList.toggle("is-on", y > 600 && !(bookR.top < innerHeight && bookR.bottom > 0));
    lastY = y;
    if (!reduce && band) {
      const r = band.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) bandImg.style.setProperty("--py", `${((r.top + r.height / 2 - innerHeight / 2) / innerHeight) * -80}px`);
    }
    if (steps) {
      const r = steps.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .3)));
      stepsPath.style.setProperty("--dash", String(1000 - 1000 * t));
    }
    ticking = false;
  }
  window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  const navLinks = $$(".nav a");
  const secObs = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("is-current", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  ["services", "inside", "club", "tools", "faq"].forEach(id => { const s = document.getElementById(id); if (s) secObs.observe(s); });

  /* ---------------- mobile menu ---------------- */
  const burger = $("#burger");
  function setMenu(open) {
    menu.classList.toggle("is-open", open); menu.setAttribute("aria-hidden", String(!open));
    burger.setAttribute("aria-expanded", String(open)); document.body.classList.toggle("is-locked", open);
    header.classList.add("is-scrolled"); if (!open) onScroll();
  }
  burger.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  $$("a", menu).forEach(a => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("is-open")) setMenu(false); });

  /* ---------------- reveal ---------------- */
  const revealEls = $$("[data-reveal]");
  const groups = new Map();
  revealEls.forEach(el => { const p = el.parentElement, i = groups.get(p) || 0; el.style.setProperty("--rd", `${Math.min(i, 6) * .09}s`); groups.set(p, i + 1); });
  const revObs = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); revObs.unobserve(e.target); } }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  revealEls.forEach(el => revObs.observe(el));
  function revealInView() { revealEls.forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add("is-in"); }); }

  /* ---------------- counters ---------------- */
  const countObs = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.to, dur = reduce ? 1 : 1800, t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / dur); el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 4)))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); countObs.unobserve(el);
  }), { threshold: .6 });
  $$(".count").forEach(el => countObs.observe(el));

  /* ---------------- hero readout ---------------- */
  const ticks = $("#thermoTicks");
  const ns = "http://www.w3.org/2000/svg";
  if (ticks) for (let i = 0; i <= 30; i++) {
    const a = (i / 30) * 270 * Math.PI / 180, l = document.createElementNS(ns, "line"), r1 = 66, r2 = i % 5 === 0 ? 58 : 62;
    l.setAttribute("x1", String(100 + r1 * Math.cos(a))); l.setAttribute("y1", String(100 + r1 * Math.sin(a)));
    l.setAttribute("x2", String(100 + r2 * Math.cos(a))); l.setAttribute("y2", String(100 + r2 * Math.sin(a)));
    ticks.appendChild(l);
  }
  function startHeroThermo() {
    const tEl = $("#thermoTemp"), dEl = $("#thermoDelta"), hEl = $("#thermoHum"), arc = $("#thermoArc");
    const from = 78, to = 72, dur = reduce ? 1 : 3200, t0 = performance.now() + (reduce ? 0 : 900);
    const setArc = temp => { arc.style.strokeDasharray = `${386 * Math.max(0, Math.min(1, (temp - 60) / 30))} 516`; };
    setArc(from);
    const step = now => {
      const k = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - k, 3);
      tEl.textContent = String(Math.round(from - (from - to) * e)); dEl.textContent = String(Math.round(19 * e)); hEl.textContent = String(Math.round(68 - 18 * e));
      setArc(from - (from - to) * e); if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------------- hero particles ---------------- */
  const cv = $("#heroParticles");
  if (cv && !reduce) {
    const ctx = cv.getContext("2d"); let w, h, parts = [], running = true; const dpr = Math.min(2, devicePixelRatio || 1);
    const resize = () => {
      w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = Array.from({ length: Math.round(Math.min(70, w / 22)) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.8 + .4, vx: Math.random() * .35 + .08, vy: -(Math.random() * .25 + .05), a: Math.random() * .5 + .15, warm: Math.random() < .18, ph: Math.random() * 6.28 }));
    };
    resize(); window.addEventListener("resize", resize);
    new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) requestAnimationFrame(draw); }).observe($("#hero"));
    function draw(t) {
      if (!running) return; ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy + Math.sin(t / 1400 + p.ph) * .12; if (p.x > w + 10) p.x = -10; if (p.y < -10) p.y = h + 10;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = p.warm ? `rgba(242,178,122,${p.a})` : `rgba(191,239,255,${p.a})`; ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---------------- pointer effects ---------------- */
  if (finePointer && !reduce) {
    const heroImg = $(".hero__img"), thermo = $(".thermo");
    $("#hero").addEventListener("pointermove", e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      heroImg.style.translate = `${x * -18}px ${y * -12}px`; thermo.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${y * -10}deg)`;
    });
    $("#hero").addEventListener("pointerleave", () => { heroImg.style.translate = ""; thermo.style.transform = ""; });
    const glow = $("#cursorGlow"); let gx = 0, gy = 0, cx = 0, cy = 0;
    window.addEventListener("pointermove", e => { gx = e.clientX; gy = e.clientY; glow.classList.add("is-on"); }, { passive: true });
    document.addEventListener("pointerleave", () => glow.classList.remove("is-on"));
    const loop = () => { cx += (gx - cx) * .12; cy += (gy - cy) * .12; glow.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); }; loop();
    $$(".tilt").forEach(card => {
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${x * 100}%`); card.style.setProperty("--my", `${y * 100}%`);
        card.style.setProperty("--ry", `${(x - .5) * 7}deg`); card.style.setProperty("--rx", `${(.5 - y) * 7}deg`);
      });
      card.addEventListener("pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
    });
    $$(".magnetic").forEach(b => {
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.setProperty("--bx", `${(e.clientX - r.left - r.width / 2) * .22}px`); b.style.setProperty("--by", `${(e.clientY - r.top - r.height / 2) * .3}px`); });
      b.addEventListener("pointerleave", () => { b.style.setProperty("--bx", "0px"); b.style.setProperty("--by", "0px"); });
    });
  }

  /* ---------------- interactive thermostat ---------------- */
  (() => {
    const box = $("#tstat"); if (!box) return;
    const ringEl = $("#tstatRing"), arc = $("#tstatArc"), knob = $("#tstatKnob"), setEl = $("#tstatSet"), indoorEl = $("#tstatIndoor");
    const pctEl = $("#tstatPct"), barEl = $("#tstatBar"), noteEl = $("#tstatNote"), modeLbl = $("#tstatModeLbl"), tickG = $("#tstatTicks");
    const MIN = 60, MAX = 85, SWEEP = 270, R = 128, C = 2 * Math.PI * R, ARC = C * .75;
    let set = 74, mode = "cool", indoor = 77;
    for (let i = 0; i <= 25; i++) {
      const a = (i / 25) * SWEEP * Math.PI / 180, l = document.createElementNS(ns, "line"), r1 = 108, r2 = i % 5 === 0 ? 96 : 101;
      l.setAttribute("x1", String(150 + r1 * Math.cos(a))); l.setAttribute("y1", String(150 + r1 * Math.sin(a)));
      l.setAttribute("x2", String(150 + r2 * Math.cos(a))); l.setAttribute("y2", String(150 + r2 * Math.sin(a)));
      tickG.appendChild(l);
    }
    function render() {
      const f = (set - MIN) / (MAX - MIN), a = f * SWEEP * Math.PI / 180;
      arc.style.strokeDasharray = `${ARC * f} ${C}`;
      knob.setAttribute("cx", String(150 + R * Math.cos(a))); knob.setAttribute("cy", String(150 + R * Math.sin(a)));
      setEl.textContent = mode === "off" ? "--" : String(set);
      ringEl.setAttribute("aria-valuenow", String(set));
      modeLbl.textContent = { cool: L("COOL", "FRÍO"), heat: L("HEAT", "CALOR"), auto: "AUTO", off: L("OFF", "APAGADO") }[mode];
      box.dataset.mode = mode;
      // estimate: ~3% per °F over a full day vs 72°F (DOE: ~1% per °F per 8 h)
      let pct = 0;
      if (mode === "cool") pct = (72 - set) * 3;
      else if (mode === "heat") pct = (set - 68) * 3;
      else if (mode === "auto") pct = Math.max(0, (72 - set) * 3);
      else pct = -100;
      pct = Math.max(-100, Math.min(60, pct));
      pctEl.textContent = (pct > 0 ? "+" : "") + pct + "%";
      barEl.style.width = `${Math.max(2, Math.min(100, 50 + pct * .8))}%`;
      let note;
      if (mode === "off") note = L("System off. Fine for mild days, but keep humidity in check in summer.", "Sistema apagado. Bien para días templados, pero cuida la humedad en verano.");
      else if (mode === "heat") note = set <= 68 ? L("Efficient heating setting. Layer up and save.", "Calefacción eficiente. Abrígate y ahorra.") : L("Each degree above 68°F adds roughly 3% to heating use.", "Cada grado sobre 68 °F agrega cerca de 3% al consumo de calefacción.");
      else if (set >= 78) note = L("Great summer setting. You could use about " + Math.abs(pct) + "% less energy than at 72°F.", "Excelente ajuste de verano. Podrías usar cerca de " + Math.abs(pct) + "% menos energía que a 72 °F.");
      else if (set >= 74) note = L("Balanced comfort. Try 78°F when you're away.", "Confort equilibrado. Prueba 78 °F cuando no estés.");
      else note = L("Cooling hard. Each degree below 72°F adds about 3% to cooling use.", "Enfriando fuerte. Cada grado bajo 72 °F agrega cerca de 3% al consumo.");
      noteEl.textContent = note;
    }
    function setTemp(v) { set = Math.max(MIN, Math.min(MAX, Math.round(v))); render(); }
    function fromPointer(e) {
      const r = ringEl.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      let deg = Math.atan2(y, x) * 180 / Math.PI - 135; // svg rotated 135deg
      deg = ((deg % 360) + 360) % 360;
      if (deg > SWEEP) deg = deg > SWEEP + 45 ? 0 : SWEEP;
      setTemp(MIN + (deg / SWEEP) * (MAX - MIN));
    }
    let dragging = false;
    ringEl.addEventListener("pointerdown", e => { if (mode === "off") return; dragging = true; ringEl.setPointerCapture(e.pointerId); fromPointer(e); });
    ringEl.addEventListener("pointermove", e => { if (dragging) fromPointer(e); });
    ringEl.addEventListener("pointerup", () => { dragging = false; });
    ringEl.addEventListener("wheel", e => { if (mode === "off") return; e.preventDefault(); setTemp(set + (e.deltaY < 0 ? 1 : -1)); }, { passive: false });
    ringEl.addEventListener("keydown", e => { if (["ArrowUp", "ArrowRight"].includes(e.key)) { setTemp(set + 1); e.preventDefault(); } if (["ArrowDown", "ArrowLeft"].includes(e.key)) { setTemp(set - 1); e.preventDefault(); } });
    $("#tUp").addEventListener("click", () => mode !== "off" && setTemp(set + 1));
    $("#tDown").addEventListener("click", () => mode !== "off" && setTemp(set - 1));
    $$(".tmode").forEach(b => b.addEventListener("click", () => {
      mode = b.dataset.mode; $$(".tmode").forEach(x => x.classList.toggle("is-active", x === b));
      if (mode === "heat" && set > 72) setTemp(68); else if (mode === "cool" && set < 70) setTemp(76); else render();
    }));
    // indoor temp drifts toward the setting
    setInterval(() => {
      if (mode === "off" || document.hidden) return;
      if (indoor !== set) { indoor += indoor < set ? 1 : -1; indoorEl.textContent = String(indoor); }
    }, 2200);
    onLang(render); render();
  })();

  /* ---------------- tune-up checklist ---------------- */
  (() => {
    const boxes = $$("#tuneList input"), cnt = $("#tuneCount");
    $("#tuneTotal").textContent = String(boxes.length);
    const upd = () => { cnt.textContent = String(boxes.filter(b => b.checked).length); };
    boxes.forEach(b => b.addEventListener("change", upd));
    $("#tuneAll").addEventListener("click", () => {
      const all = boxes.every(b => b.checked);
      boxes.forEach((b, i) => setTimeout(() => { b.checked = !all; upd(); }, reduce ? 0 : i * 45));
    });
  })();

  /* ---------------- tabs ---------------- */
  $$(".tab").forEach(t => t.addEventListener("click", () => {
    $$(".tab").forEach(x => { const on = x === t; x.classList.toggle("is-active", on); x.setAttribute("aria-selected", String(on)); });
    $$(".tabs__panel").forEach(p => { const on = p.dataset.panel === t.dataset.tab; p.hidden = !on; p.classList.toggle("is-active", on); });
  }));

  const fillRange = el => { const f = (el.value - el.min) / (el.max - el.min) * 100; el.style.setProperty("--fill", f + "%"); };
  $$('input[type="range"]').forEach(r => { fillRange(r); r.addEventListener("input", () => fillRange(r)); });

  /* quiz */
  (() => {
    const quizSteps = $$(".quiz__step"), bar = $("#quizBar");
    let qi = 0, score = 0, last = null;
    const RES = () => [
      { label: L("Looking good", "Todo bien"), color: "#1fa463", pct: .25, t: L("Your systems sound healthy", "Tus sistemas se ven saludables"), d: L("Keep them that way with a yearly tune-up and water heater flush.", "Mantenlos así con un mantenimiento anual y el drenado del calentador.") },
      { label: L("Due soon", "Pronto"), color: "#e08a4f", pct: .6, t: L("A maintenance visit is due", "Toca una visita de mantenimiento"), d: L("Nothing urgent, but a tune-up in the next few weeks would prevent small issues from adding up.", "Nada urgente, pero un mantenimiento en las próximas semanas evitará que los detalles se acumulen.") },
      { label: L("Needs attention", "Requiere atención"), color: "#d9443a", pct: .92, t: L("Schedule a visit soon", "Agenda una visita pronto"), d: L("Those signs usually point to airflow, drainage or sediment problems. An inspection now can prevent a costly breakdown.", "Esas señales suelen indicar problemas de flujo de aire, drenaje o sedimento. Una inspección ahora puede evitar una avería costosa.") }
    ];
    const go = n => { const cur = quizSteps[qi]; cur.classList.remove("is-active"); qi = n; quizSteps[qi].classList.add("is-active"); bar.style.width = `${(qi / 3) * 100}%`; };
    const render = (animate = true) => {
      if (last == null) return; const r = RES()[last];
      $("#resultTitle").textContent = r.t; $("#resultText").textContent = r.d; $("#gaugeLabel").textContent = r.label;
      $(".quiz .gauge").style.setProperty("--g", r.color);
      const fill = $("#gaugeFill");
      if (animate) { fill.style.strokeDashoffset = "158"; requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.strokeDashoffset = String(158 - 158 * r.pct); })); }
      else fill.style.strokeDashoffset = String(158 - 158 * r.pct);
    };
    $$(".quiz .opt").forEach(o => o.addEventListener("click", () => {
      $$(".opt", o.parentElement).forEach(x => x.classList.remove("is-picked")); o.classList.add("is-picked"); score += +o.dataset.score;
      setTimeout(() => { if (qi < 2) go(qi + 1); else { last = score <= 1 ? 0 : score <= 4 ? 1 : 2; go(3); render(); } }, 280);
    }));
    $("#quizRestart").addEventListener("click", () => { score = 0; last = null; $$(".quiz .opt").forEach(x => x.classList.remove("is-picked")); go(0); });
    onLang(() => render(false));
  })();

  /* repair or replace */
  (() => {
    const age = $("#rrAge"), cost = $("#rrCost");
    const upd = () => {
      const a = +age.value, c = +cost.value, s = a * c;
      $("#rrAgeOut").textContent = String(a); $("#rrCostOut").textContent = fmt$(c); $("#rrScore").textContent = s.toLocaleString("en-US");
      const f = Math.min(1, s / 10000); const fill = $("#rrFill");
      fill.style.strokeDashoffset = String(158 - 158 * f);
      const col = s < 3500 ? "#1fa463" : s < 5000 ? "#e0a43a" : "#d9443a"; $("#rrDial").style.setProperty("--g", col); fill.style.stroke = col;
      if (s < 3500) { $("#rrTitle").textContent = L("Repair it", "Repáralo"); $("#rrText").textContent = L("The numbers favor repairing. Keep up with maintenance to get more years out of it.", "Los números favorecen la reparación. Con buen mantenimiento le sacarás más años."); }
      else if (s < 5000) { $("#rrTitle").textContent = L("Borderline", "En el límite"); $("#rrText").textContent = L("Repair is reasonable, but start planning for a replacement in the next few years.", "Reparar es razonable, pero empieza a planear un reemplazo en los próximos años."); }
      else { $("#rrTitle").textContent = L("Consider replacing", "Considera reemplazar"); $("#rrText").textContent = L("Above 5,000, a new high-efficiency system is often the better investment. We'll give you an honest second opinion.", "Por encima de 5,000, un sistema nuevo y eficiente suele ser mejor inversión. Te damos una segunda opinión honesta."); }
    };
    [age, cost].forEach(i => i.addEventListener("input", upd)); onLang(upd); upd();
  })();

  /* filter schedule */
  (() => {
    let pets = 0; const type = $("#flType"), allergy = $("#flAllergy"), build = $("#flBuild"), date = $("#flDate");
    const d0 = new Date(); d0.setDate(d0.getDate() - 40); date.value = d0.toISOString().slice(0, 10);
    const upd = () => {
      let days = +type.value;
      days *= Math.pow(.75, Math.min(pets, 3)); if (allergy.checked) days *= .7; if (build.checked) days *= .5;
      days = Math.max(20, Math.round(days / 5) * 5);
      $("#flDays").textContent = String(days); $("#flPets").textContent = String(pets);
      const last = date.value ? new Date(date.value + "T12:00:00") : new Date();
      const next = new Date(last); next.setDate(next.getDate() + days);
      const left = Math.round((next - new Date()) / 864e5);
      const used = Math.max(0, Math.min(1, 1 - left / days));
      $("#flDirt").style.opacity = String(used);
      const ds = next.toLocaleDateString(lang === "es" ? "es-US" : "en-US", { month: "long", day: "numeric", year: "numeric" });
      $("#flNext").textContent = left < 0 ? L(`Overdue by ${-left} days. Change it now.`, `Vencido hace ${-left} días. Cámbialo ya.`) : L(`Next change: ${ds} (${left} days left).`, `Próximo cambio: ${ds} (faltan ${left} días).`);
    };
    $$(".stepper button").forEach(b => b.addEventListener("click", () => { pets = Math.max(0, Math.min(6, pets + +b.dataset.step)); upd(); }));
    [type, allergy, build, date].forEach(i => i.addEventListener("change", upd)); onLang(upd); upd();
  })();

  /* water heater age */
  (() => {
    const type = $("#whType"), yr = $("#whYear");
    const life = { gas: [8, 12], elec: [10, 15], tankless: [15, 20] };
    const upd = () => {
      const now = new Date().getFullYear(); yr.max = String(now);
      const age = Math.max(0, now - +yr.value), [lo, hi] = life[type.value], max = hi + 5;
      $("#whYearOut").textContent = yr.value; $("#whMax").textContent = L(max + " yrs", max + " años");
      const f = Math.min(1, age / max);
      $("#whBar").style.width = `${f * 100}%`; $("#whMark").style.left = `calc(${f * 100}% - 2px)`;
      let t, d;
      if (age < lo * .6) { t = L(`${age} years old. Plenty of life left`, `${age} años. Le queda mucha vida`); d = L(`Typical lifespan is ${lo}–${hi} years. A yearly flush keeps it there.`, `La vida típica es de ${lo} a ${hi} años. Un drenado anual ayuda a lograrlo.`); }
      else if (age < lo) { t = L(`${age} years old. Middle age`, `${age} años. Edad media`); d = L("Check the anode rod now; replacing it can add years.", "Revisa el ánodo ahora; cambiarlo puede sumar años."); }
      else if (age <= hi) { t = L(`${age} years old. Near the end of typical life`, `${age} años. Cerca del final de su vida típica`); d = L("Watch for rust, moisture at the base or rumbling. Plan a replacement budget.", "Atento a óxido, humedad en la base o ruidos. Planea el presupuesto de reemplazo."); }
      else { t = L(`${age} years old. Past typical lifespan`, `${age} años. Pasó su vida típica`); d = L("Leak risk rises every year. Let us inspect it before it fails.", "El riesgo de fuga sube cada año. Déjanos revisarlo antes de que falle."); }
      $("#whTitle").textContent = t; $("#whText").textContent = d; fillRange(yr);
    };
    [type, yr].forEach(i => i.addEventListener("input", upd)); type.addEventListener("change", upd); onLang(upd); upd();
  })();

  /* savings */
  (() => {
    const bill = $("#svBill"), deg = $("#svDeg"), hrs = $("#svHrs"); let shown = 0, raf = 0;
    const upd = () => {
      const b = +bill.value, d = +deg.value, h = +hrs.value;
      $("#svBillOut").textContent = fmt$(b); $("#svDegOut").textContent = d + "°F"; $("#svHrsOut").textContent = h + " h";
      const pct = Math.min(.15, d * (h / 8) * .01), hvacShare = .45, yearly = b * 12 * hvacShare * pct;
      const target = Math.round(yearly);
      cancelAnimationFrame(raf); const from = shown, t0 = performance.now();
      const step = now => { const k = Math.min(1, (now - t0) / 500); shown = Math.round(from + (target - from) * k); $("#svOut").textContent = fmt$(shown); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
      $("#svText").textContent = L(`About ${(pct * 100).toFixed(1)}% less heating and cooling energy, assuming roughly half your bill is HVAC.`, `Cerca de ${(pct * 100).toFixed(1)}% menos energía de climatización, suponiendo que la mitad de tu factura es HVAC.`);
    };
    [bill, deg, hrs].forEach(i => i.addEventListener("input", upd)); onLang(upd); upd();
  })();

  /* zip coverage */
  (() => {
    const ZIPS = ["29492", "29464", "29466", "29401", "29403", "29405", "29406", "29407", "29409", "29410", "29412", "29414", "29418", "29420", "29423", "29424", "29425", "29429", "29439", "29445", "29449", "29451", "29455", "29456", "29457", "29461", "29470", "29482", "29483", "29485", "29486", "29404"];
    const inp = $("#zipIn"), badge = $("#zipBadge");
    let state = null;
    const render = () => {
      badge.classList.remove("is-yes", "is-no");
      if (state === null) return;
      void badge.offsetWidth;
      if (state === "bad") { $("#zipTitle").textContent = L("Enter a 5-digit ZIP", "Escribe 5 dígitos"); $("#zipText").textContent = L("For example 29492.", "Por ejemplo 29492."); return; }
      if (state) { badge.classList.add("is-yes"); $("#zipTitle").textContent = L(`Yes, we cover ${inp.value}`, `Sí, cubrimos ${inp.value}`); $("#zipText").textContent = L("You're in our service area. Book a visit below.", "Estás en nuestra zona. Agenda una visita abajo."); }
      else { badge.classList.add("is-no"); $("#zipTitle").textContent = L(`${inp.value} may be outside our area`, `${inp.value} puede estar fuera de la zona`); $("#zipText").textContent = L("Send us a request anyway. We'll confirm if we can reach you.", "Envíanos tu solicitud igual. Te confirmamos si podemos llegar."); }
    };
    const check = () => { const z = inp.value.trim(); state = /^\d{5}$/.test(z) ? ZIPS.includes(z) : "bad"; render(); };
    $("#zipBtn").addEventListener("click", check);
    inp.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
    inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, "").slice(0, 5); });
    onLang(render);
  })();

  /* ---------------- club toggle ---------------- */
  const seg = $(".seg"); let pickedPlan = "";
  $$(".seg__btn").forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.plan; seg.dataset.active = k;
    $$(".seg__btn").forEach(x => { const on = x === b; x.classList.toggle("is-active", on); x.setAttribute("aria-selected", String(on)); });
    $$(".plan-set").forEach(s => {
      const on = s.dataset.set === k; s.hidden = !on; s.classList.toggle("is-active", on);
      if (on) { $$("[data-reveal]", s).forEach(el => el.classList.add("is-in")); s.classList.remove("is-entering"); void s.offsetWidth; s.classList.add("is-entering"); }
    });
  }));

  /* ---------------- accordion ---------------- */
  $$(".acc__item").forEach(d => {
    const sum = $("summary", d), body = $(".acc__body", d);
    sum.addEventListener("click", e => {
      if (reduce) return; e.preventDefault();
      if (d.open) body.animate([{ height: body.scrollHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 350, easing: "cubic-bezier(.22,1,.36,1)" }).onfinish = () => { d.open = false; };
      else { $$(".acc__item[open]").forEach(o => { if (o !== d) o.open = false; }); d.open = true; body.animate([{ height: "0px", opacity: 0 }, { height: body.scrollHeight + "px", opacity: 1 }], { duration: 450, easing: "cubic-bezier(.22,1,.36,1)" }); }
    });
  });

  /* ---------------- toast & copy ---------------- */
  const toast = $("#toast"); let toastT;
  const showToast = msg => { toast.textContent = msg; toast.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("is-on"), 2400); };
  function copyText(text, el) {
    const fallback = () => { if (el) { const s = getSelection(), r = document.createRange(); r.selectNodeContents(el); s.removeAllRanges(); s.addRange(r); } showToast(L("Select the text and copy it", "Selecciona el texto y cópialo")); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => showToast(L("Copied", "Copiado")), fallback); else fallback();
  }
  $("#copyEmail").addEventListener("click", () => copyText("info@blueharborsolutions.com", $("#emailText")));

  /* ---------------- booking wizard ---------------- */
  (() => {
    const form = $("#wizard"), panes = $$(".wz", form), dots = $$(".wizard__steps li", form), err = $("#formErr"), done = $("#formDone");
    let cur = 0, extra = "";
    const daysBox = $("#wzDays");
    const buildDays = () => {
      const keep = (form.querySelector('input[name="day"]:checked') || {}).value;
      daysBox.innerHTML = ""; const d = new Date(); let added = 0;
      while (added < 14) {
        d.setDate(d.getDate() + 1); if (d.getDay() === 0) continue;
        const iso = d.toISOString().slice(0, 10);
        const lab = document.createElement("label");
        lab.innerHTML = `<input type="radio" name="day" value="${iso}"><span><i>${d.toLocaleDateString(lang === "es" ? "es-US" : "en-US", { weekday: "short" })}</i><b>${d.getDate()}</b><i>${d.toLocaleDateString(lang === "es" ? "es-US" : "en-US", { month: "short" })}</i></span>`;
        daysBox.appendChild(lab); added++;
      }
      const target = daysBox.querySelector(`input[value="${keep}"]`) || daysBox.querySelector("input"); target.checked = true;
    };
    buildDays(); onLang(buildDays);
    const show = n => {
      cur = n; panes.forEach((p, i) => p.classList.toggle("is-active", i === n));
      dots.forEach((d, i) => { d.classList.toggle("is-active", i === n); d.classList.toggle("is-done", i < n); });
    };
    $$("[data-next]", form).forEach(b => b.addEventListener("click", () => show(Math.min(2, cur + 1))));
    $$("[data-prev]", form).forEach(b => b.addEventListener("click", () => show(Math.max(0, cur - 1))));
    $$("[data-plan-pick]").forEach(a => a.addEventListener("click", () => { pickedPlan = a.dataset.planPick; form.querySelector('input[value="Harbor Club membership"]').checked = !pickedPlan.startsWith("Commercial"); if (pickedPlan.startsWith("Commercial")) form.querySelector('input[value="Commercial / property maintenance"]').checked = true; show(0); }));
    $$("[data-offer]").forEach(a => a.addEventListener("click", () => { extra = a.dataset.offer; show(0); }));
    form.addEventListener("submit", e => {
      e.preventDefault();
      const name = $("#f-name"), phone = $("#f-phone"), email = $("#f-email"), bad = [];
      if (!name.value.trim()) bad.push(name);
      if (phone.value.replace(/\D/g, "").length < 7) bad.push(phone);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) bad.push(email);
      $$(".field", form).forEach(f => f.classList.remove("is-invalid"));
      if (bad.length) { bad.forEach(i => { const f = i.closest(".field"); void f.offsetWidth; f.classList.add("is-invalid"); }); err.textContent = L("Please add your name, phone and a valid email.", "Agrega tu nombre, teléfono y un correo válido."); err.hidden = false; bad[0].focus(); return; }
      err.hidden = true;
      const svc = form.querySelector('input[name="service"]:checked').value, day = form.querySelector('input[name="day"]:checked').value, win = form.querySelector('input[name="window"]:checked').value;
      const urgent = $("#wzUrgent").checked;
      const lines = [
        urgent ? L("*** URGENT ***", "*** URGENTE ***") : "",
        `${L("Service", "Servicio")}: ${svc}`,
        pickedPlan ? `${L("Plan", "Plan")}: ${pickedPlan}` : "",
        extra ? `${L("Offer", "Oferta")}: ${extra}` : "",
        `${L("Preferred day", "Día preferido")}: ${day}`, `${L("Window", "Ventana")}: ${win}`,
        `${L("Name", "Nombre")}: ${name.value.trim()}`, `${L("Phone", "Teléfono")}: ${phone.value.trim()}`, `${L("Email", "Correo")}: ${email.value.trim()}`,
        $("#f-zip").value ? `ZIP: ${$("#f-zip").value}` : "",
        $("#f-msg").value.trim() ? `\n${L("Details", "Detalles")}:\n${$("#f-msg").value.trim()}` : ""
      ].filter(Boolean).join("\n");
      $("#formSummary").textContent = lines;
      $("#mailtoLink").href = `mailto:info@blueharborsolutions.com?subject=${encodeURIComponent((urgent ? "URGENT · " : "") + L("Service request", "Solicitud de servicio") + " · " + name.value.trim())}&body=${encodeURIComponent(lines)}`;
      done.hidden = false;
    });
    $("#copySummary").addEventListener("click", () => copyText($("#formSummary").textContent, $("#formSummary")));
    $("#formReset").addEventListener("click", () => { form.reset(); pickedPlan = ""; extra = ""; buildDays(); done.hidden = true; show(0); });
    $("#f-zip").addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 5); });
  })();

  /* ---------------- init ---------------- */
  $("#year").textContent = String(new Date().getFullYear());
  const saved = store.get("bh-lang");
  const initial = saved || ((navigator.language || "").toLowerCase().startsWith("es") ? "es" : "en");
  if (initial === "es") applyLang("es", false); else $(".lang").dataset.active = "en";
})();
