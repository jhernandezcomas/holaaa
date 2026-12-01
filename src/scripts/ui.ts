/** Site-wide UI: header, mobile menu, thermometer cursor, magnetic buttons, reveals, scene tracking. */

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

export function initUI(reduce: boolean) {
  header();
  menu();
  reveals(reduce);
  const fine = matchMedia('(pointer: fine) and (hover: hover)').matches;
  if (fine && !reduce) {
    cursor();
    magnetic();
  }
  sceneWatcher();
}

/* Header hides on scroll down, returns on scroll up */
function header() {
  const hdr = $('[data-header]');
  const sticky = $('.sticky');
  if (!hdr) return;
  let last = scrollY, ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      const down = y > last + 4, up = y < last - 4;
      if (down && y > 200) hdr.classList.add('is-hidden');
      if (up || y < 120) hdr.classList.remove('is-hidden');
      if (sticky) {
        const nearEnd = innerHeight + y > document.documentElement.scrollHeight - 140;
        sticky.classList.toggle('is-hidden', nearEnd);
      }
      last = y; ticking = false;
    });
  }, { passive: true });
}

function menu() {
  const btn = $<HTMLButtonElement>('[data-menu]');
  const nav = $('[data-mnav]');
  if (!btn || !nav) return;
  const set = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    nav.hidden = !open;
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) $<HTMLAnchorElement>('a', nav)?.focus();
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !nav.hidden) { set(false); btn.focus(); } });
}

/* IntersectionObserver reveals for content outside pinned stages (pinned scenes are driven by GSAP). */
function reveals(reduce: boolean) {
  const els = $$('[data-reveal]').filter((el) => !el.closest('[data-stage]'));
  if (reduce || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  els.forEach((el, i) => { (el as HTMLElement).style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });
}

/* Thermometer cursor */
let setTemp: (f: number) => void = () => {};
function cursor() {
  const el = $('[data-cursor]');
  const out = $('[data-cursor-temp]');
  if (!el || !out) return;
  const root = document.documentElement;
  root.classList.add('has-cursor');
  const es = root.lang === 'es';
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, shown = false;
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    if (!shown) { cx = x; cy = y; shown = true; el.classList.remove('is-hidden'); }
    const t = e.target as Element;
    el.classList.toggle('is-hover', !!t.closest('a, button, label, [data-magnetic], input, textarea'));
  }, { passive: true });
  document.addEventListener('pointerleave', () => { el.classList.add('is-hidden'); shown = false; });
  const loop = () => {
    cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
    el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  let current = 68, target = 68, raf = 0;
  const color = (f: number) => {
    // 40°F → glacier blue, 72°F → sea salt, 120°F → brass/orange
    const k = Math.max(0, Math.min(1, (f - 40) / 80));
    const stops = [[127, 182, 207], [214, 220, 214], [211, 165, 90], [224, 89, 42]];
    const pos = k * (stops.length - 1); const i = Math.min(stops.length - 2, Math.floor(pos)); const u = pos - i;
    const c = stops[i].map((v, j) => Math.round(v + (stops[i + 1][j] - v) * u));
    return `rgb(${c.join(' ')})`;
  };
  const tick = () => {
    current += (target - current) * 0.08;
    if (Math.abs(target - current) < 0.3) current = target;
    const v = es ? Math.round(((current - 32) * 5) / 9) + '°C' : Math.round(current) + '°F';
    out.textContent = v;
    el.style.setProperty('--temp-c', color(current));
    el.style.setProperty('--level', String(0.12 + Math.max(0, Math.min(1, (current - 30) / 100)) * 0.88));
    raf = current === target ? 0 : requestAnimationFrame(tick);
  };
  setTemp = (f) => { target = f; if (!raf) raf = requestAnimationFrame(tick); };
  setTemp(66);
}

/* Magnetic buttons */
function magnetic() {
  $$('[data-magnetic]').forEach((el) => {
    const strength = parseFloat(el.dataset.magneticStrength || '0.32');
    const label = $('.btn__label, .sos__in', el);
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      el.style.transition = 'transform .25s cubic-bezier(.16,1,.3,1), background-color .4s';
      el.style.transform = `translate3d(${dx * strength}px, ${dy * strength}px, 0)`;
      if (label) { label.style.transition = 'transform .25s cubic-bezier(.16,1,.3,1)'; label.style.transform = `translate3d(${dx * strength * 0.45}px, ${dy * strength * 0.45}px, 0)`; }
    });
    el.addEventListener('pointerleave', () => {
      el.style.transition = 'transform .9s cubic-bezier(.34,1.56,.64,1), background-color .4s';
      el.style.transform = '';
      if (label) { label.style.transition = 'transform .9s cubic-bezier(.34,1.56,.64,1)'; label.style.transform = ''; }
    });
  });
}

/* Which scene is at the centre of the screen → tide nav, cursor temperature, sound mix */
export const sceneListeners: ((i: number) => void)[] = [];
function sceneWatcher() {
  const links = $$<HTMLAnchorElement>('[data-tide-link]');
  const water = $('[data-tide-water]');
  let lastScene = -1, lastTemp = -1, ticking = false;
  const update = () => {
    ticking = false;
    const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    const tempEl = el?.closest<HTMLElement>('[data-temp]');
    const sceneEl = el?.closest<HTMLElement>('[data-scene]');
    if (tempEl) { const f = Number(tempEl.dataset.temp); if (f !== lastTemp) { lastTemp = f; setTemp(f); } }
    if (sceneEl) {
      const i = Number(sceneEl.dataset.scene);
      if (i !== lastScene) {
        lastScene = i;
        links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
        sceneListeners.forEach((fn) => fn(i));
      }
    }
    if (water) {
      const max = document.documentElement.scrollHeight - innerHeight;
      water.style.height = `${Math.min(100, (scrollY / Math.max(1, max)) * 100).toFixed(2)}%`;
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('load', update);
  update();
}
