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
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } }
  };

  /* ---------------- i18n ---------------- */
  const ES = {
    "nav.services": "Servicios", "nav.plans": "Planes de mantenimiento", "nav.about": "Nosotros", "nav.area": "Cobertura", "nav.faq": "Preguntas", "nav.cta": "Solicitar servicio",
    "hero.eyebrow": "Charleston, Carolina del Sur · Desde 2026",
    "hero.t1": "Confort", "hero.t2": "Lowcountry,", "hero.t3": "diseñado", "hero.t4": "para durar.",
    "hero.lead": "Mantenimiento de HVAC, servicio de calentadores de agua y cuidado preventivo para hogares y propiedades comerciales en el área de Charleston. Creado por un técnico certificado EPA&nbsp;608 que trata cada sistema como si fuera suyo.",
    "hero.cta1": "Agendar mantenimiento", "hero.cta2": "Haz el chequeo de 60 segundos",
    "hero.b1": "Certificado EPA Sección 608", "hero.b2": "Residencial y comercial", "hero.b3": "Puntuales, limpios, documentados",
    "thermo.label": "Lectura de confort · ejemplo", "thermo.status": "Enfriando", "thermo.target": "Meta", "thermo.s1": "ΔT de suministro", "thermo.s2": "Humedad", "thermo.s3": "Filtro", "thermo.ok": "OK",
    "svc.eyebrow": "Lo que hacemos",
    "svc.title": "Cada sistema que mantiene cómodo un edificio en Charleston.",
    "svc.lead": "El aire salino, 80% de humedad en verano y temporadas largas de aire acondicionado desgastan los equipos. Nos enfocamos en el mantenimiento que los mantiene funcionando, para que los problemas pequeños nunca se vuelvan emergencias.",
    "svc.1.t": "Mantenimiento de AC y bomba de calor",
    "svc.1.d": "Mantenimiento completo para sistemas split y bombas de calor: limpieza de serpentines, revisión de refrigerante y presiones, prueba eléctrica y de capacitores, y limpieza del drenaje de condensado.",
    "svc.1.l1": "Prueba de diferencial de temperatura (ΔT) y flujo de aire", "svc.1.l2": "Manejo de refrigerante por técnico EPA 608", "svc.1.l3": "Reporte escrito con fotos",
    "svc.2.t": "Servicio de calentadores de agua",
    "svc.2.d": "Drenado del tanque para eliminar sedimento, inspección del ánodo, prueba de la válvula de alivio T&amp;P y descalcificación de calentadores sin tanque.",
    "svc.3.t": "Planes de mantenimiento preventivo",
    "svc.3.d": "Visitas programadas en primavera y otoño, recordatorios de filtro e historial de servicio para cada equipo.",
    "svc.4.t": "Mantenimiento de propiedades residenciales",
    "svc.4.d": "Para propietarios, arrendadores y anfitriones de alquiler vacacional que quieren un solo equipo confiable para la parte mecánica de la propiedad.",
    "svc.5.t": "Mantenimiento de propiedades comerciales",
    "svc.5.d": "Oficinas, locales, HOAs y administradores: inspecciones recurrentes, revisión de unidades en techo y documentación clara para sus registros.",
    "svc.6.t": "Soporte en refrigeración",
    "svc.6.d": "Experiencia práctica en refrigeración aplicada a inspecciones y cuidado preventivo de equipos de refrigeración.",
    "svc.note": "Todos los servicios se ofrecen dentro del alcance de los requisitos de licencia de Carolina del Sur. Los trabajos que requieren un contratista mecánico licenciado se coordinan con aliados debidamente licenciados.",
    "stat.1": "Certificación EPA Sección 608 para manejo de refrigerantes", "stat.2": "Mantenimientos al año que recomendamos para el clima Lowcountry", "stat.3": "Intervalo máximo entre drenados del calentador de agua", "stat.4": "De las visitas documentadas con reporte escrito",
    "proc.eyebrow": "Cómo funciona una visita", "proc.title": "Cuatro pasos. Sin sorpresas.",
    "proc.1.t": "Solicitud", "proc.1.d": "Cuéntanos sobre tu propiedad y equipos en el formulario. Te respondemos con un horario que te funcione.",
    "proc.2.t": "Inspección", "proc.2.d": "Probamos el sistema de punta a punta, medimos lo importante y fotografiamos todo lo que necesite atención.",
    "proc.3.t": "Mantenimiento", "proc.3.d": "Limpieza, drenado, ajustes y apriete. Cualquier reparación adicional se cotiza primero, nunca se asume.",
    "proc.4.t": "Reporte", "proc.4.d": "Recibes un resumen escrito con lecturas, fotos y la próxima fecha de servicio recomendada.",
    "chk.eyebrow": "Chequeo de 60 segundos", "chk.title": "¿Tu sistema necesita atención?",
    "chk.lead": "Responde tres preguntas rápidas y recibe una recomendación de mantenimiento. No se envía nada.",
    "chk.q": "Pregunta",
    "chk.q1": "¿Cuándo fue el último servicio de tu AC?", "chk.q1a": "Hace menos de 6 meses", "chk.q1b": "Entre 6 y 12 meses", "chk.q1c": "Hace más de un año", "chk.q1d": "La verdad no sé",
    "chk.q2": "¿Has notado alguno de estos?", "chk.q2a": "Poco flujo de aire o aire tibio", "chk.q2b": "Hielo en las líneas o agua cerca de la unidad", "chk.q2c": "Facturas de luz más altas que el año pasado", "chk.q2d": "Todo parece normal",
    "chk.q3": "¿Cómo está tu calentador de agua?", "chk.q3a": "Ruidos o golpeteos", "chk.q3b": "Agua oxidada o humedad en la base", "chk.q3c": "El agua caliente se acaba más rápido", "chk.q3d": "Funciona bien",
    "chk.book": "Agendar esta visita", "chk.again": "Empezar de nuevo",
    "plan.eyebrow": "Planes de mantenimiento", "plan.title": "Elige el nivel de cuidado que necesita tu propiedad.", "plan.res": "Residencial", "plan.com": "Comercial",
    "plan.r1.t": "Esencial", "plan.r1.f": "Un sistema, una vez al año", "plan.r1.1": "1 mantenimiento de AC o bomba de calor al año", "plan.r1.2": "1 drenado e inspección del calentador", "plan.r1.3": "Reporte de servicio escrito",
    "plan.pop": "Recomendado",
    "plan.r2.t": "Comfort Plus", "plan.r2.f": "Pensado para el clima de Charleston", "plan.r2.1": "2 visitas de HVAC al año: enfriamiento en primavera, calefacción en otoño", "plan.r2.2": "Drenado del calentador, revisión de ánodo y válvula T&amp;P", "plan.r2.3": "Tratamiento del drenaje de condensado en cada visita", "plan.r2.4": "Prioridad en agenda y recordatorios de filtro",
    "plan.r3.t": "Arrendadores y alquileres", "plan.r3.f": "Varias unidades, un solo contacto", "plan.r3.1": "Visitas programadas en todas tus unidades", "plan.r3.2": "Inspecciones entre inquilinos o huéspedes", "plan.r3.3": "Historial de servicio por dirección",
    "plan.c1.t": "Local comercial", "plan.c1.f": "Comercios y oficinas pequeñas", "plan.c1.1": "Revisión trimestral de filtros y serpentines", "plan.c1.2": "2 inspecciones completas de HVAC al año", "plan.c1.3": "Servicio de calentador de agua",
    "plan.c2.t": "Property Partner", "plan.c2.f": "Administradores de propiedades y HOAs", "plan.c2.1": "Calendario de visitas a la medida de cada edificio", "plan.c2.2": "Cuidado preventivo de unidades de techo y split", "plan.c2.3": "Inventario de equipos con fotos", "plan.c2.4": "Resumen mensual para sus registros",
    "plan.c3.t": "Alcance personalizado", "plan.c3.f": "Equipos o calendarios especiales", "plan.c3.1": "Recorrido del sitio e inventario de equipos", "plan.c3.2": "Plan de mantenimiento escrito para tu sitio", "plan.c3.3": "Coordinación con aliados licenciados cuando se requiera",
    "plan.quote": "Pedir cotización", "plan.note": "El precio depende de la cantidad y el tamaño de los sistemas. Toda cotización es gratuita y por escrito.",
    "about.chip": "Propiedad de sus fundadores", "about.eyebrow": "Sobre Blue Harbor",
    "about.title": "Fundada en Charleston por un técnico, construida para crecer con sus licencias.",
    "about.p1": "Blue Harbor Comfort Solutions fue fundada por José Joaquín Hernández, técnico de mantenimiento con sólida experiencia en refrigeración, junto con un socio, como copropietarios en partes iguales. La idea es simple: empezar con el mantenimiento que mejor conocemos, hacerlo excepcionalmente bien y ampliar los servicios a medida que obtenemos cada nueva licencia.",
    "about.p2": "Por eso siempre te diremos con claridad qué podemos hacer hoy y qué requiere un contratista licenciado. Sin atajos, sin adivinanzas.",
    "about.path": "Ruta de certificaciones", "about.c1": "Certificación EPA Sección 608", "about.s1": "Certificado", "about.c2": "Programa de HVAC residencial", "about.s2": "En curso", "about.c3": "Programa de HVAC comercial", "about.c4": "Licencia mecánica de Carolina del Sur", "about.s4": "Próxima meta",
    "val.1.t": "Puntuales, siempre", "val.1.d": "Confirmamos un horario, llegamos dentro de él y te avisamos si algo cambia.",
    "val.2.t": "Todo por escrito", "val.2.d": "Lecturas, fotos y recomendaciones en un reporte que puedes guardar.",
    "val.3.t": "Solo dentro de nuestra licencia", "val.3.d": "Trabajamos dentro de nuestras credenciales y lo decimos claramente cuando un trabajo requiere más.",
    "val.4.t": "Hablamos tu idioma", "val.4.d": "Servicio en inglés y español, con la misma claridad.",
    "area.eyebrow": "Área de servicio", "area.title": "Con base en Daniel Island. Atendemos el área metropolitana de Charleston.",
    "area.lead": "Si tu propiedad está en el área Tri-County o cerca, pregúntanos. Con gusto confirmamos la cobertura para tu dirección.",
    "faq.eyebrow": "Preguntas", "faq.title": "Bueno saberlo antes de la visita.",
    "faq.1.q": "¿Cada cuánto se debe dar servicio al AC en Charleston?", "faq.1.a": "Lo ideal es dos veces al año: en primavera antes de la temporada de calor y en otoño. La humedad y los veranos largos hacen comunes los serpentines sucios y los drenajes tapados.",
    "faq.2.q": "¿Por qué drenar un calentador de agua?", "faq.2.a": "El sedimento se acumula en el fondo del tanque, reduce la eficiencia y puede acortar la vida del calentador. Un drenado anual y la revisión del ánodo ayudan a prevenir fugas y ruidos.",
    "faq.3.q": "¿Instalan sistemas nuevos?", "faq.3.a": "Hoy nos enfocamos en mantenimiento y cuidado preventivo. Las instalaciones y trabajos que requieren licencia mecánica de Carolina del Sur se coordinan con aliados licenciados mientras completamos nuestras licencias.",
    "faq.4.q": "¿Pueden manejar refrigerante?", "faq.4.a": "Sí. Nuestro técnico tiene la certificación EPA Sección 608 que exigen las normas federales para manejar refrigerantes.",
    "faq.5.q": "¿Trabajan con administradores de propiedades?", "faq.5.a": "Sí. Podemos programar visitas recurrentes en varias propiedades y enviar un resumen por cada dirección.",
    "faq.6.q": "¿Hablan español?", "faq.6.a": "¡Sí! Atendemos a nuestros clientes en inglés y en español.",
    "ct.eyebrow": "Solicitar servicio", "ct.title": "Cuéntanos sobre tu propiedad.",
    "ct.lead": "Llena el formulario y tu solicitud se prepara como un correo para nuestro equipo. Respondemos con un horario y una cotización por escrito.",
    "ct.email": "Correo", "ct.copy": "Copiar", "ct.web": "Sitio web", "ct.based": "Ubicados en",
    "ct.f.name": "Nombre completo", "ct.f.phone": "Teléfono", "ct.f.email": "Correo electrónico", "ct.f.type": "Tipo de propiedad", "ct.f.zip": "Código postal",
    "ct.f.need": "¿Qué necesitas?", "ct.n1": "AC / bomba de calor", "ct.n2": "Calentador de agua", "ct.n3": "Plan de mantenimiento", "ct.n4": "Mantenimiento de propiedad",
    "ct.f.msg": "Cuéntanos sobre el equipo o el problema", "ct.f.send": "Preparar mi solicitud",
    "ct.done.t": "Tu solicitud está lista", "ct.done.d": "Envíala desde tu app de correo, o cópiala y envíala a info@blueharborsolutions.com.",
    "ct.done.open": "Abrir en mi correo", "ct.done.copy": "Copiar solicitud", "ct.done.new": "Nueva solicitud",
    "ft.tag": "Mantenimiento de propiedades residenciales y comerciales, mantenimiento preventivo, mantenimiento de sistemas HVAC y de calentamiento de agua en Charleston, SC.",
    "ft.svc": "Servicios", "ft.co": "Compañía", "ft.ct": "Contacto", "ft.lang": "English · Español", "ft.rights": "Todos los derechos reservados.",
    "ft.lic": "Los servicios se prestan sujetos a los requisitos de licencia aplicables en Carolina del Sur. Los trabajos que requieren un contratista mecánico licenciado son realizados o coordinados con profesionales debidamente licenciados.",
    "ft.photos": "Fotografía: colaboradores de Pexels y Unsplash."
  };
  const MSG = {
    en: {
      copied: "Copied to clipboard", copyFail: "Select the text and copy it manually",
      errRequired: "Please add your name, phone and a valid email.",
      results: [
        { label: "Looking good", color: "#1fa463", pct: .25, t: "Your systems sound healthy", d: "Keep them that way with a yearly tune-up and water heater flush. The Essential plan covers both." },
        { label: "Due soon", color: "#e08a4f", pct: .6, t: "A maintenance visit is due", d: "Nothing urgent, but your equipment would benefit from a tune-up in the next few weeks, before small issues add up." },
        { label: "Needs attention", color: "#d9443a", pct: .92, t: "Schedule a visit soon", d: "The signs you described usually point to restricted airflow, drainage or sediment issues. An inspection now can prevent a costly breakdown." }
      ],
      subject: "Service request", lbl: { name: "Name", phone: "Phone", email: "Email", type: "Property type", zip: "ZIP", need: "Needs", msg: "Details", plan: "Plan of interest" }
    },
    es: {
      copied: "Copiado al portapapeles", copyFail: "Selecciona el texto y cópialo manualmente",
      errRequired: "Agrega tu nombre, teléfono y un correo válido.",
      results: [
        { label: "Todo bien", color: "#1fa463", pct: .25, t: "Tus sistemas se ven saludables", d: "Mantenlos así con un mantenimiento anual y el drenado del calentador. El plan Esencial cubre ambos." },
        { label: "Pronto", color: "#e08a4f", pct: .6, t: "Toca una visita de mantenimiento", d: "Nada urgente, pero a tus equipos les vendría bien un mantenimiento en las próximas semanas, antes de que los detalles se acumulen." },
        { label: "Requiere atención", color: "#d9443a", pct: .92, t: "Agenda una visita pronto", d: "Las señales que describiste suelen indicar problemas de flujo de aire, drenaje o sedimento. Una inspección ahora puede evitar una avería costosa." }
      ],
      subject: "Solicitud de servicio", lbl: { name: "Nombre", phone: "Teléfono", email: "Correo", type: "Tipo de propiedad", zip: "Código postal", need: "Necesita", msg: "Detalles", plan: "Plan de interés" }
    }
  };

  const i18nEls = $$("[data-i18n]");
  i18nEls.forEach(el => { el.dataset.en = el.innerHTML; });
  let lang = "en";

  function applyLang(next, animate = true) {
    lang = next === "es" ? "es" : "en";
    const swap = () => {
      i18nEls.forEach(el => {
        const key = el.dataset.i18n;
        el.innerHTML = lang === "es" && ES[key] ? ES[key] : el.dataset.en;
      });
      doc.lang = lang;
      $$(".lang__btn").forEach(b => {
        const on = b.dataset.lang === lang;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      $(".lang").dataset.active = lang;
      if (lastResult != null) renderResult(lastResult, false);
    };
    if (animate && !reduce) {
      document.body.classList.add("is-swapping");
      setTimeout(() => { swap(); document.body.classList.remove("is-swapping"); }, 220);
    } else swap();
    store.set("bh-lang", lang);
  }
  $$(".lang__btn").forEach(b => b.addEventListener("click", () => applyLang(b.dataset.lang)));

  /* ---------------- preloader ---------------- */
  const pre = $("#preloader");
  let loadedOnce = false;
  function finishLoad() {
    if (loadedOnce) return; loadedOnce = true;
    pre.classList.add("is-done");
    doc.classList.add("is-loaded");
    document.body.classList.add("is-loaded");
    startThermo();
    revealInView();
  }
  if (reduce) finishLoad();
  else {
    window.addEventListener("load", () => setTimeout(finishLoad, 900));
    setTimeout(finishLoad, 2600); // safety net
  }

  /* ---------------- header / progress / to-top ---------------- */
  const header = $("#header");
  const progress = $("#scrollProgress");
  const toTop = $("#toTop");
  const ring = $("#toTopRing");
  const bandImg = $(".band__bg img");
  const band = $(".band");
  const stepsPath = $("#stepsPath");
  const steps = $("#steps");
  let lastY = window.scrollY, ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? y / max : 0;
    progress.style.transform = `scaleX(${p})`;
    ring.style.strokeDashoffset = String(132 - 132 * p);
    header.classList.toggle("is-scrolled", y > 30);
    const menuOpen = $("#mobileMenu").classList.contains("is-open");
    header.classList.toggle("is-hidden", !menuOpen && y > 500 && y > lastY + 4);
    if (y < lastY - 4) header.classList.remove("is-hidden");
    toTop.classList.toggle("is-on", y > 700);
    lastY = y;

    if (!reduce && band) {
      const r = band.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) {
        const t = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        bandImg.style.setProperty("--py", `${t * -80}px`);
      }
    }
    if (steps && stepsPath) {
      const r = steps.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .3)));
      stepsPath.style.setProperty("--dash", String(1000 - 1000 * t));
    }
    ticking = false;
  }
  window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  /* active nav link */
  const navLinks = $$(".nav a");
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navLinks.forEach(a => a.classList.toggle("is-current", a.getAttribute("href") === "#" + e.target.id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["services", "plans", "about", "area", "faq"].forEach(id => { const s = document.getElementById(id); if (s) secObs.observe(s); });

  /* ---------------- mobile menu ---------------- */
  const burger = $("#burger"), menu = $("#mobileMenu");
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    burger.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("is-locked", open);
    header.classList.add("is-scrolled");
    if (!open) onScroll();
  }
  burger.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  $$("a", menu).forEach(a => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("is-open")) setMenu(false); });

  /* ---------------- reveal on scroll ---------------- */
  const revealEls = $$("[data-reveal]");
  // stagger siblings
  const groups = new Map();
  revealEls.forEach(el => {
    const p = el.parentElement;
    const i = groups.get(p) || 0;
    el.style.setProperty("--rd", `${Math.min(i, 6) * 0.09}s`);
    groups.set(p, i + 1);
  });
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); revObs.unobserve(e.target); }
    });
  }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  revealEls.forEach(el => revObs.observe(el));
  function revealInView() {
    revealEls.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) el.classList.add("is-in");
    });
  }

  /* map pins */
  const map = $(".map");
  if (map) new IntersectionObserver((en, o) => { en.forEach(e => { if (e.isIntersecting) { map.classList.add("is-in"); o.disconnect(); } }); }, { threshold: .3 }).observe(map);

  /* ---------------- counters ---------------- */
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, to = +el.dataset.to, dur = reduce ? 1 : 1800, t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - k, 4);
        el.textContent = Math.round(to * eased).toString();
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      countObs.unobserve(el);
    });
  }, { threshold: .6 });
  $$(".count").forEach(el => countObs.observe(el));

  /* ---------------- thermostat ---------------- */
  const ticks = $("#thermoTicks");
  if (ticks) {
    const ns = "http://www.w3.org/2000/svg";
    for (let i = 0; i <= 30; i++) {
      const a = (i / 30) * 270 * Math.PI / 180;
      const l = document.createElementNS(ns, "line");
      const r1 = 66, r2 = i % 5 === 0 ? 58 : 62;
      l.setAttribute("x1", String(100 + r1 * Math.cos(a))); l.setAttribute("y1", String(100 + r1 * Math.sin(a)));
      l.setAttribute("x2", String(100 + r2 * Math.cos(a))); l.setAttribute("y2", String(100 + r2 * Math.sin(a)));
      ticks.appendChild(l);
    }
  }
  function startThermo() {
    const tEl = $("#thermoTemp"), dEl = $("#thermoDelta"), hEl = $("#thermoHum"), arc = $("#thermoArc");
    if (!tEl) return;
    const from = 78, to = 72, dur = reduce ? 1 : 3200, t0 = performance.now() + (reduce ? 0 : 900);
    const setArc = temp => {
      const frac = Math.max(0, Math.min(1, (temp - 60) / 30));
      arc.style.strokeDasharray = `${386 * frac} 516`;
    };
    setArc(from);
    const step = now => {
      const k = Math.max(0, Math.min(1, (now - t0) / dur));
      const e = 1 - Math.pow(1 - k, 3);
      tEl.textContent = String(Math.round(from - (from - to) * e));
      dEl.textContent = String(Math.round(19 * e));
      hEl.textContent = String(Math.round(68 - 18 * e));
      setArc(from - (from - to) * e);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------------- hero particles (cool air drift) ---------------- */
  const cv = $("#heroParticles");
  if (cv && !reduce) {
    const ctx = cv.getContext("2d");
    let w, h, parts = [], dpr = Math.min(2, window.devicePixelRatio || 1), running = true;
    const resize = () => {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(70, w / 22));
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.8 + .4,
        vx: Math.random() * .35 + .08, vy: -(Math.random() * .25 + .05), a: Math.random() * .5 + .15,
        warm: Math.random() < .18, ph: Math.random() * Math.PI * 2
      }));
    };
    resize(); window.addEventListener("resize", resize);
    const heroEl = $("#hero");
    new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) requestAnimationFrame(draw); }).observe(heroEl);
    function draw(t) {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy + Math.sin(t / 1400 + p.ph) * .12;
        if (p.x > w + 10) p.x = -10; if (p.y < -10) p.y = h + 10;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.warm ? `rgba(242,178,122,${p.a})` : `rgba(191,239,255,${p.a})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---------------- hero parallax on pointer ---------------- */
  const heroImg = $(".hero__img"), thermo = $(".thermo");
  if (finePointer && !reduce) {
    $("#hero").addEventListener("pointermove", e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      heroImg.style.translate = `${x * -18}px ${y * -12}px`;
      thermo.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${y * -10}deg)`;
    });
    $("#hero").addEventListener("pointerleave", () => { heroImg.style.translate = ""; thermo.style.transform = ""; });
  }

  /* ---------------- cursor glow ---------------- */
  const glow = $("#cursorGlow");
  if (finePointer && !reduce) {
    let gx = 0, gy = 0, cx = 0, cy = 0;
    window.addEventListener("pointermove", e => { gx = e.clientX; gy = e.clientY; glow.classList.add("is-on"); }, { passive: true });
    document.addEventListener("pointerleave", () => glow.classList.remove("is-on"));
    const loop = () => { cx += (gx - cx) * .12; cy += (gy - cy) * .12; glow.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); };
    loop();
  }

  /* ---------------- tilt cards ---------------- */
  if (finePointer && !reduce) {
    $$(".tilt").forEach(card => {
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${x * 100}%`); card.style.setProperty("--my", `${y * 100}%`);
        card.style.setProperty("--ry", `${(x - .5) * 7}deg`); card.style.setProperty("--rx", `${(.5 - y) * 7}deg`);
      });
      card.addEventListener("pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
    });

    /* magnetic buttons */
    $$(".magnetic").forEach(b => {
      b.addEventListener("pointermove", e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty("--bx", `${(e.clientX - r.left - r.width / 2) * .22}px`);
        b.style.setProperty("--by", `${(e.clientY - r.top - r.height / 2) * .3}px`);
      });
      b.addEventListener("pointerleave", () => { b.style.setProperty("--bx", "0px"); b.style.setProperty("--by", "0px"); });
    });
  }

  /* ---------------- quiz ---------------- */
  const quizSteps = $$(".quiz__step"), bar = $("#quizBar");
  let qi = 0, score = 0, lastResult = null;
  function goStep(n) {
    const cur = quizSteps[qi];
    cur.classList.add("is-leaving"); cur.classList.remove("is-active");
    setTimeout(() => cur.classList.remove("is-leaving"), 600);
    qi = n; quizSteps[qi].classList.add("is-active");
    bar.style.width = `${(qi / 3) * 100}%`;
  }
  function renderResult(idx, animate = true) {
    const r = MSG[lang].results[idx];
    $("#resultTitle").textContent = r.t; $("#resultText").textContent = r.d;
    $("#gaugeLabel").textContent = r.label;
    const g = $(".gauge"); g.style.setProperty("--g", r.color);
    const fill = $("#gaugeFill");
    if (animate) { fill.style.strokeDashoffset = "158"; requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.strokeDashoffset = String(158 - 158 * r.pct); })); }
    else fill.style.strokeDashoffset = String(158 - 158 * r.pct);
  }
  $$(".quiz .opt").forEach(o => o.addEventListener("click", () => {
    $$(".opt", o.parentElement).forEach(x => x.classList.remove("is-picked"));
    o.classList.add("is-picked");
    score += +o.dataset.score;
    setTimeout(() => {
      if (qi < 2) goStep(qi + 1);
      else {
        lastResult = score <= 1 ? 0 : score <= 4 ? 1 : 2;
        goStep(3); renderResult(lastResult);
      }
    }, 280);
  }));
  $("#quizRestart").addEventListener("click", () => {
    score = 0; lastResult = null; $$(".quiz .opt").forEach(x => x.classList.remove("is-picked")); goStep(0);
  });

  /* ---------------- plans toggle ---------------- */
  const seg = $(".seg"); let pickedPlan = "";
  $$(".seg__btn").forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.plan;
    seg.dataset.active = k;
    $$(".seg__btn").forEach(x => { const on = x === b; x.classList.toggle("is-active", on); x.setAttribute("aria-selected", String(on)); });
    $$(".plan-set").forEach(s => {
      const on = s.dataset.set === k;
      s.hidden = !on; s.classList.toggle("is-active", on);
      if (on) { $$("[data-reveal]", s).forEach(el => el.classList.add("is-in")); s.classList.remove("is-entering"); void s.offsetWidth; s.classList.add("is-entering"); }
    });
  }));
  $$("[data-plan-pick]").forEach(a => a.addEventListener("click", () => {
    pickedPlan = a.dataset.planPick;
    $("#f-type").value = pickedPlan.startsWith("Commercial") ? "Commercial" : "Residential";
    $("#n-plan").checked = true;
  }));

  /* ---------------- accordion: one open at a time, smooth ---------------- */
  $$(".acc__item").forEach(d => {
    const sum = $("summary", d), body = $(".acc__body", d);
    sum.addEventListener("click", e => {
      if (reduce) return;
      e.preventDefault();
      if (d.open) {
        const h = body.scrollHeight;
        body.animate([{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 350, easing: "cubic-bezier(.22,1,.36,1)" }).onfinish = () => { d.open = false; };
      } else {
        $$(".acc__item[open]").forEach(o => { if (o !== d) o.open = false; });
        d.open = true;
        const h = body.scrollHeight;
        body.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }], { duration: 450, easing: "cubic-bezier(.22,1,.36,1)" });
      }
    });
  });

  /* ---------------- toast & copy ---------------- */
  const toast = $("#toast"); let toastT;
  function showToast(msg) { toast.textContent = msg; toast.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("is-on"), 2400); }
  function copyText(text, fallbackEl) {
    const fallback = () => {
      if (fallbackEl) { const s = window.getSelection(), r = document.createRange(); r.selectNodeContents(fallbackEl); s.removeAllRanges(); s.addRange(r); }
      showToast(MSG[lang].copyFail);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => showToast(MSG[lang].copied), fallback);
    else fallback();
  }
  $("#copyEmail").addEventListener("click", () => copyText("info@blueharborsolutions.com", $("#emailText")));

  /* ---------------- contact form ---------------- */
  const form = $("#contactForm"), err = $("#formErr"), done = $("#formDone");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#f-name"), phone = $("#f-phone"), email = $("#f-email");
    const bad = [];
    if (!name.value.trim()) bad.push(name);
    if (phone.value.replace(/\D/g, "").length < 7) bad.push(phone);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) bad.push(email);
    $$(".field", form).forEach(f => f.classList.remove("is-invalid"));
    if (bad.length) {
      bad.forEach(i => { const f = i.closest(".field"); void f.offsetWidth; f.classList.add("is-invalid"); });
      err.textContent = MSG[lang].errRequired; err.hidden = false; bad[0].focus(); return;
    }
    err.hidden = true;
    const L = MSG[lang].lbl;
    const needs = $$('input[name="need"]:checked', form).map(c => c.closest("label").textContent.trim());
    const lines = [
      `${L.name}: ${name.value.trim()}`, `${L.phone}: ${phone.value.trim()}`, `${L.email}: ${email.value.trim()}`,
      `${L.type}: ${$("#f-type").selectedOptions[0].textContent.trim()}`,
      $("#f-zip").value ? `${L.zip}: ${$("#f-zip").value}` : "",
      needs.length ? `${L.need}: ${needs.join(", ")}` : "",
      pickedPlan ? `${L.plan}: ${pickedPlan}` : "",
      $("#f-msg").value.trim() ? `\n${L.msg}:\n${$("#f-msg").value.trim()}` : ""
    ].filter(Boolean).join("\n");
    $("#formSummary").textContent = lines;
    $("#mailtoLink").href = `mailto:info@blueharborsolutions.com?subject=${encodeURIComponent(MSG[lang].subject + " — " + name.value.trim())}&body=${encodeURIComponent(lines)}`;
    done.hidden = false;
  });
  $("#copySummary").addEventListener("click", () => copyText($("#formSummary").textContent, $("#formSummary")));
  $("#formReset").addEventListener("click", () => { form.reset(); pickedPlan = ""; done.hidden = true; });
  $("#f-zip").addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 5); });

  /* ---------------- misc ---------------- */
  $("#year").textContent = String(new Date().getFullYear());
  const saved = store.get("bh-lang");
  const initial = saved || ((navigator.language || "").toLowerCase().startsWith("es") ? "es" : "en");
  if (initial === "es") applyLang("es", false);
  else $(".lang").dataset.active = "en";
})();
