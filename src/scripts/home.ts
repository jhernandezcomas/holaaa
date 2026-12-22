/**
 * Home page motion. A scroll-down page: everything animates with the scroll (parallax, reveals,
 * count-ups, the map ring), and only "How we work" holds the scroll briefly to step through its chapters.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';
import { Rain } from './rain';
import { initPlayer } from './media';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
CustomEase.create('lift', 'M0,0 C0.16,1 0.3,1 1,1');
CustomEase.create('tide', 'M0,0 C0.62,0.02 0.18,1 1,1');

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
let lenis: Lenis | null = null;

export function initHome(reduce: boolean) {
  if (reduce) process(reduce);
  if (reduce) { $$('.city').forEach((c) => c.classList.add('is-lit')); $$('[data-city-li]').forEach((c) => c.classList.add('is-lit')); return; }

  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  addEventListener('drawer:open', () => lenis?.stop());
  addEventListener('drawer:close', () => lenis?.start());
  gsap.ticker.lagSmoothing(0);
  anchors();

  hero();
  firstInteraction(() => document.fonts.ready.then(() => {
    process(false);
    headings();
    parallax();
    counts();
    cards();
    emergency();
    coverage();
    ScrollTrigger.refresh();
  }));
}

/* Run once, on the visitor's first scroll, touch, key or pointer move (or right away with a #hash). */
function firstInteraction(run: () => void) {
  if (location.hash.length > 1) { run(); return; }
  const evs = ['wheel', 'touchstart', 'pointerdown', 'pointermove', 'keydown', 'scroll'];
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    evs.forEach((name) => window.removeEventListener(name, go));
    run();
  };
  evs.forEach((name) => window.addEventListener(name, go, { passive: true }));
}

/* Hero: title rises letter by letter, the harbor drifts as you scroll away */
function hero() {
  const h1 = $('[data-split-chars]');
  if (h1) {
    const s = SplitText.create(h1, { type: 'words,chars', mask: 'words' });
    gsap.from(s.chars, { yPercent: 110, duration: 1, stagger: 0.025, ease: 'lift', delay: 0.15 });
  }
  gsap.from($$('[data-hero-in]'), { y: 24, duration: 1.1, stagger: 0.1, ease: 'tide', delay: 0.35 });
  gsap.from('[data-hero-form]', { y: 40, duration: 1.2, ease: 'lift', delay: 0.5 });
  const bg = $('[data-hero-bg]');
  if (bg) gsap.to(bg, { yPercent: 14, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}

function headings() {
  $$('[data-split-lines]').forEach((el) => {
    const s = SplitText.create(el, { type: 'lines', mask: 'lines' });
    gsap.from(s.lines, { yPercent: 110, duration: 1, stagger: 0.08, ease: 'lift', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
}

/* Images open from a clipped frame; full-bleed backgrounds drift */
function parallax() {
  $$('[data-clip]').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(10% 8% 10% 8% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', ease: 'tide', scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 45%', scrub: 0.8 } });
    const img = $('img', el);
    if (img) gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  [['[data-emg-bg]', '#emergency']].forEach(([sel, trig]) => {
    const el = $(sel);
    if (el) gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: trig, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* Prices count up from zero when they come into view */
function counts() {
  $$('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const plan = !!el.closest('.plan__price');
    const fmt = (v: number) => (plan ? String(Math.floor(v)) : `$${Math.round(v)}`);
    const final = el.textContent;
    ScrollTrigger.create({
      trigger: el, start: 'top 92%', once: true,
      onEnter: () => {
        const o = { v: target * 0.35 };
        gsap.to(o, { v: target, duration: 1.2, ease: 'tide', onUpdate: () => (el.textContent = fmt(o.v)), onComplete: () => (el.textContent = final) });
      },
    });
  });
}

function cards() {
  const feat = $('[data-svc-feat]');
  if (feat) gsap.from(feat, { y: 60, opacity: 0, duration: 1.1, ease: 'lift', scrollTrigger: { trigger: feat, start: 'top 85%' } });
  const items = $$('[data-svc-item]');
  if (items.length) gsap.from(items, { x: 60, opacity: 0, duration: 1, stagger: 0.12, ease: 'lift', scrollTrigger: { trigger: items[0], start: 'top 88%' } });
  $$('[data-plan]').forEach((p, i) => {
    gsap.fromTo(p, { rotateX: 28, y: 80, opacity: 0 }, { rotateX: 0, y: 0, opacity: 1, ease: 'tide', scrollTrigger: { trigger: p, start: 'top 98%', end: 'top 55%', scrub: 0.8 }, delay: i * 0.05 });
  });
}

/* How we work: hold the scroll and step through five video chapters */
function process(reduce: boolean) {
  const stage = $('[data-proc]');
  const root = stage?.querySelector<HTMLElement>('[data-player="scroll"]');
  if (!stage || !root) return;
  const api = initPlayer(root);
  const steps = $$<HTMLButtonElement>('[data-step]', root);
  const canPin = !reduce && matchMedia('(min-width: 901px), (min-height: 700px)').matches;
  if (!canPin) { steps.forEach((s, i) => s.addEventListener('click', () => api.set(i))); api.set(0, !reduce); return; }
  const st = ScrollTrigger.create({
    trigger: stage, start: 'top top', end: '+=140%', pin: true, anticipatePin: 1,
    onUpdate: (self) => api.set(Math.min(api.count - 1, Math.floor(self.progress * api.count))),
    onEnter: () => api.set(0), onEnterBack: () => api.set(api.count - 1),
  });
  steps.forEach((s, i) => s.addEventListener('click', () => {
    const y = st.start + ((i + 0.5) / api.count) * (st.end - st.start);
    if (lenis) lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: 'smooth' });
  }));
}

/* Storm: rain while in view, lightning when you arrive and now and then after */
function emergency() {
  const sec = $('#emergency');
  if (!sec) return;
  const rain = new Rain($<HTMLCanvasElement>('[data-rain]', sec)!);
  rain.setIntensity(0.8);
  const flash = $('[data-flash]', sec)!;
  const strike = () => gsap.timeline().to(flash, { opacity: 0.9, duration: 0.05 }).to(flash, { opacity: 0.1, duration: 0.08 }).to(flash, { opacity: 0.6, duration: 0.04 }).to(flash, { opacity: 0, duration: 0.6, ease: 'tide' });
  let timer = 0;
  ScrollTrigger.create({
    trigger: sec, start: 'top 75%', end: 'bottom 25%',
    onToggle: (self) => {
      rain.play(self.isActive);
      clearInterval(timer);
      if (self.isActive) { strike(); timer = window.setInterval(() => Math.random() < 0.5 && strike(), 4200); }
    },
  });
}

/* Service area: the 100-mile ring sweeps out and lights each city it reaches */
function coverage() {
  const map = $('.cov__map');
  const ring = $('[data-ring]');
  if (!map || !ring) return;
  const cities = $$<SVGGElement>('[data-city]');
  const lis = $$('[data-city-li]');
  gsap.set(ring, { scale: 0, svgOrigin: '0 0' });
  gsap.to(ring, {
    scale: 1, ease: 'none',
    scrollTrigger: {
      trigger: map, start: 'top 85%', end: 'center 45%', scrub: 0.6,
      onUpdate: (self) => {
        const miles = self.progress * 100;
        cities.forEach((c, i) => { const on = Number(c.dataset.mi) <= miles + 0.5; c.classList.toggle('is-lit', on); lis[i]?.classList.toggle('is-lit', on); });
      },
    },
  });
}

function anchors() {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || !lenis) return;
    const id = a.getAttribute('href')!.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: -70, duration: 1.4 });
    if (id === 'book') setTimeout(() => target.querySelector<HTMLInputElement>('input[name="name"]')?.focus({ preventScroll: true }), 900);
  });
}
