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
    revealInView();
  }
  if (reduce) finishLoad();
  else { window.addEventListener("load", () => setTimeout(finishLoad, 700)); setTimeout(finishLoad, 2600); }

  /* ---------------- scroll-linked chrome ---------------- */
  const header = $("#header"), progress = $("#scrollProgress"), toTop = $("#toTop"), ring = $("#toTopRing");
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
    ticking = false;
  }
  window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  const navLinks = $$(".nav a");
  const secObs = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("is-current", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  ["services", "club", "tools", "faq"].forEach(id => { const s = document.getElementById(id); if (s) secObs.observe(s); });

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

  const ns = "http://www.w3.org/2000/svg";

  /* ---------------- pointer effects ---------------- */
  if (finePointer && !reduce) {
    const heroImg = $(".hero__img");
    $("#hero").addEventListener("pointermove", e => { heroImg.style.translate = `${(e.clientX / innerWidth - .5) * -18}px ${(e.clientY / innerHeight - .5) * -12}px`; });
    $("#hero").addEventListener("pointerleave", () => { heroImg.style.translate = ""; });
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
    let pets = 0; const type = $("#flType"), allergy = $("#flAllergy"), date = $("#flDate");
    const d0 = new Date(); d0.setDate(d0.getDate() - 40); date.value = d0.toISOString().slice(0, 10);
    const upd = () => {
      let days = +type.value;
      days *= Math.pow(.75, Math.min(pets, 3)); if (allergy.checked) days *= .7;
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
    [type, allergy, date].forEach(i => i.addEventListener("change", upd)); onLang(upd); upd();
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
    $$("[data-svc]").forEach(a => a.addEventListener("click", () => { const r = form.querySelector(`input[name="service"][value="${a.dataset.svc}"]`); if (r) r.checked = true; show(0); }));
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

  /* ---------------- live local weather ---------------- */
  (() => {
    const box = $("#wx"); if (!box) return;
    const FALLBACK = { lat: 32.8656, lon: -79.9068, city: "Charleston", region: "SC", country: "US", approx: true, fallback: true };
    const CODES = {
      0: ["Clear", "Despejado", "sun"], 1: ["Mostly clear", "Mayormente despejado", "sun"], 2: ["Partly cloudy", "Parcialmente nublado", "cloudsun"], 3: ["Overcast", "Nublado", "cloud"],
      45: ["Fog", "Niebla", "fog"], 48: ["Fog", "Niebla", "fog"], 51: ["Drizzle", "Llovizna", "rain"], 53: ["Drizzle", "Llovizna", "rain"], 55: ["Drizzle", "Llovizna", "rain"],
      61: ["Light rain", "Lluvia ligera", "rain"], 63: ["Rain", "Lluvia", "rain"], 65: ["Heavy rain", "Lluvia fuerte", "rain"], 66: ["Freezing rain", "Lluvia helada", "rain"], 67: ["Freezing rain", "Lluvia helada", "rain"],
      71: ["Light snow", "Nieve ligera", "snow"], 73: ["Snow", "Nieve", "snow"], 75: ["Heavy snow", "Nieve fuerte", "snow"], 77: ["Snow grains", "Granizo fino", "snow"],
      80: ["Showers", "Chubascos", "rain"], 81: ["Showers", "Chubascos", "rain"], 82: ["Heavy showers", "Chubascos fuertes", "rain"], 85: ["Snow showers", "Nevadas", "snow"], 86: ["Snow showers", "Nevadas", "snow"],
      95: ["Thunderstorm", "Tormenta", "storm"], 96: ["Thunderstorm", "Tormenta", "storm"], 99: ["Thunderstorm", "Tormenta", "storm"]
    };
    const ICONS = {
      sun: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="9"/><path d="M24 5v5M24 38v5M5 24h5M38 24h5M10.6 10.6l3.5 3.5M33.9 33.9l3.5 3.5M10.6 37.4l3.5-3.5M33.9 14.1l3.5-3.5"/></svg>',
      moon: '<svg viewBox="0 0 48 48"><path d="M33 30A13 13 0 0 1 20 13a13 13 0 1 0 13 17Z"/></svg>',
      cloudsun: '<svg viewBox="0 0 48 48"><circle cx="18" cy="17" r="7"/><path d="M18 4v3M6 17H3M9.5 8.5l2 2M26.5 8.5l-2 2"/><path d="M15 38h20a7 7 0 0 0 0-14 10 10 0 0 0-19 3 5.5 5.5 0 0 0-1 11Z"/></svg>',
      cloud: '<svg viewBox="0 0 48 48"><path d="M13 36h22a8 8 0 0 0 0-16 11 11 0 0 0-21 3 6.5 6.5 0 0 0-1 13Z"/></svg>',
      fog: '<svg viewBox="0 0 48 48"><path d="M8 18h32M5 26h38M10 34h28"/></svg>',
      rain: '<svg viewBox="0 0 48 48"><path d="M13 28h22a8 8 0 0 0 0-16 11 11 0 0 0-21 3 6.5 6.5 0 0 0-1 13Z"/><path d="M16 34l-2 6M24 34l-2 6M32 34l-2 6"/></svg>',
      snow: '<svg viewBox="0 0 48 48"><path d="M24 6v36M8.4 15l31.2 18M39.6 15 8.4 33"/></svg>',
      storm: '<svg viewBox="0 0 48 48"><path d="M13 26h22a8 8 0 0 0 0-16 11 11 0 0 0-21 3 6.5 6.5 0 0 0-1 13Z"/><path d="m24 28-4 8h6l-3 7"/></svg>'
    };
    let unit = store.get("bh-unit") || "F", data = null;
    const cacheGet = () => { try { const c = JSON.parse(store.get("bh-wx") || "null"); return c && Date.now() - c.at < 15 * 60e3 ? c : null; } catch { return null; } };
    const timeout = (ms) => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
    const getJSON = (url) => fetch(url, { signal: timeout(6000) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });

    async function ipLocate() {
      try { const j = await getJSON("https://get.geojs.io/v1/ip/geo.json"); if (j.latitude) return { lat: +j.latitude, lon: +j.longitude, city: j.city, region: j.region, country: j.country_code, approx: true }; } catch { /* try next */ }
      try { const j = await getJSON("https://ipapi.co/json/"); if (j.latitude) return { lat: j.latitude, lon: j.longitude, city: j.city, region: j.region_code, country: j.country_code, approx: true }; } catch { /* fallback */ }
      return null;
    }
    async function weatherFor(loc) {
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat.toFixed(3)}&longitude=${loc.lon.toFixed(3)}&current=temperature_2m,relative_humidity_2m,weather_code,is_day&temperature_unit=fahrenheit&timezone=auto`;
      const j = await getJSON(u);
      return { tempF: j.current.temperature_2m, hum: j.current.relative_humidity_2m, code: j.current.weather_code, day: j.current.is_day === 1 };
    }
    function render() {
      const place = data ? [data.loc.city, data.loc.region].filter(Boolean).join(", ") : "";
      const tempF = data && data.w ? data.w.tempF : null;
      const shown = tempF == null ? null : unit === "F" ? tempF : (tempF - 32) * 5 / 9;
      $("#wxTemp").textContent = shown == null ? "--" : String(Math.round(shown));
      $("#wxUnit").textContent = "°" + unit;
      if (!data) return;
      if (!data.w) {
        $("#wxPlace").textContent = L("Weather unavailable right now", "Clima no disponible ahora");
        $("#wxCond").textContent = ""; $("#wxTip").textContent = L("Our tip: 78°F when you're home in summer.", "Nuestro consejo: 78 °F en casa en verano."); $("#wxIcon").innerHTML = ICONS.cloud; return;
      }
      const c = CODES[data.w.code] || ["", "", "cloud"];
      $("#wxPlace").textContent = place + (data.loc.fallback ? L(" (default)", " (predeterminado)") : "");
      $("#wxCond").textContent = `${L(c[0], c[1])} · ${Math.round(data.w.hum)}% ${L("humidity", "humedad")}`;
      $("#wxIcon").innerHTML = c[2] === "sun" && !data.w.day ? ICONS.moon : ICONS[c[2]];
      const f = tempF;
      let tip;
      if (f >= 88) tip = L("Hot out there. Set 76–78°F and keep blinds closed.", "Hace calor. Pon 76–78 °F y cierra las persianas.");
      else if (f >= 76) tip = L("Cooling weather. 78°F at home keeps bills in check.", "Clima de aire acondicionado. 78 °F en casa cuida tu factura.");
      else if (f >= 62) tip = L("Mild day. A good time to give your system a break.", "Día templado. Buen momento para darle un descanso al equipo.");
      else if (f >= 45) tip = L("Cool outside. 68°F for heating is the sweet spot.", "Fresco afuera. 68 °F de calefacción es lo ideal.");
      else tip = L("Cold snap. Protect exposed pipes and keep heat at 68°F.", "Frío. Protege tuberías expuestas y mantén 68 °F.");
      $("#wxTip").textContent = tip;
      $("#wxPrecise").hidden = !data.loc.approx;
      box.classList.toggle("is-hot", f >= 76); box.classList.toggle("is-cold", f < 55);
      window.dispatchEvent(new CustomEvent("bh:weather", { detail: { temp: shown, unit, place } }));
    }
    async function load(loc) {
      box.classList.add("is-loading");
      try {
        loc = loc || await ipLocate() || FALLBACK;
        let w = null; try { w = await weatherFor(loc); } catch { w = null; }
        data = { loc, w };
        if (w) store.set("bh-wx", JSON.stringify({ at: Date.now(), loc, w }));
      } finally { box.classList.remove("is-loading"); render(); }
    }
    $("#wxUnit").addEventListener("click", () => { unit = unit === "F" ? "C" : "F"; store.set("bh-unit", unit); render(); });
    $("#wxPrecise").addEventListener("click", () => {
      if (!navigator.geolocation) return;
      $("#wxPlace").textContent = L("Locating…", "Ubicando…");
      navigator.geolocation.getCurrentPosition(async pos => {
        const loc = { lat: pos.coords.latitude, lon: pos.coords.longitude, approx: false };
        try { const g = await getJSON(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${loc.lat}&longitude=${loc.lon}&localityLanguage=en`); loc.city = g.city || g.locality; loc.region = (g.principalSubdivisionCode || "").replace(/^US-/, ""); } catch { loc.city = L("Your location", "Tu ubicación"); }
        load(loc);
      }, () => { showToast(L("Location permission was not granted", "No se dio permiso de ubicación")); render(); }, { timeout: 10000, maximumAge: 600000 });
    });
    onLang(render);
    const cached = cacheGet();
    if (cached) { data = { loc: cached.loc, w: cached.w }; render(); } else load();
  })();

  /* ---------------- init ---------------- */
  $("#year").textContent = String(new Date().getFullYear());
  const saved = store.get("bh-lang");
  const initial = saved || ((navigator.language || "").toLowerCase().startsWith("es") ? "es" : "en");
  if (initial === "es") applyLang("es", false); else $(".lang").dataset.active = "en";
})();
