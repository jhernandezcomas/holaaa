/**
 * The film. Every pinned scene is a scrubbed GSAP timeline normalised to 0→1,
 * so scroll position is the film's clock. Scenes hand over through a fog veil
 * (end of one, start of the next) plus a surge in the air-particle layer.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';
import { Sequence } from './sequence';
import { Air } from './air';
import { Rain } from './rain';
import { Ambience } from './sound';
import { sceneListeners } from './ui';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
// Hand-tuned curves — nothing linear except the film clock itself.
CustomEase.create('tide', 'M0,0 C0.62,0.02 0.18,1 1,1');
CustomEase.create('swell', 'M0,0 C0.3,0 0.08,1.12 0.6,1.02 C0.75,0.98 0.9,1 1,1');
CustomEase.create('drift', 'M0,0 C0.45,0 0.55,1 1,1');
CustomEase.create('lift', 'M0,0 C0.16,1 0.3,1 1,1');

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

let air: Air | null = null;
let lenis: Lenis | null = null;

export async function initHome(reduce: boolean) {
  const root = document.documentElement;
  const canvas = $<HTMLCanvasElement>('[data-seq="hero"]');
  const seq = new Sequence(canvas, 'hero', Number(canvas.dataset.frames));

  // Loader: real progress of hero key frames + webfonts.
  await runLoader(seq, reduce);
  seq.streamRest();

  if (!reduce) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.2 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis!.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    air = new Air($<HTMLCanvasElement>('[data-air]'));
  }
  anchors();
  sound();

  if (reduce) {
    staticFilm(seq);
    return;
  }

  const mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 1001px)', mob: '(max-width: 1000px)' }, (ctx) => {
    const { desk } = ctx.conditions as { desk: boolean; mob: boolean };
    // The hero is live immediately; the other nine scenes are built on first interaction,
    // one per task, so loading never blocks the main thread.
    harbor(seq);
    introTitle();
    firstInteraction.then(async () => {
      const steps = [
        () => splitHeadings(), house, condenser, water, commercial, storm,
        () => plans(desk), () => company(desk), () => coverage(desk), () => looseHeadings(),
      ];
      for (const step of steps) { ctx.add(step); await yieldToMain(); }
      ScrollTrigger.refresh();
      builtResolve();
    });
  });
  addEventListener('load', () => ScrollTrigger.refresh());
}

let builtResolve: () => void = () => {};
const scenesBuilt = new Promise<void>((r) => (builtResolve = r));
const interactionEvents = ['wheel', 'touchstart', 'pointerdown', 'pointermove', 'keydown', 'scroll'];
const firstInteraction = new Promise<void>((res) => {
  if (location.hash.length > 1) return res();
  const go = () => {
    interactionEvents.forEach((name) => window.removeEventListener(name, go));
    res();
  };
  interactionEvents.forEach((name) => window.addEventListener(name, go, { passive: true }));
});
const yieldToMain = () => new Promise<void>((r) => setTimeout(r, 0));

/* ───────────────── Loader ───────────────── */
async function runLoader(seq: Sequence, reduce: boolean) {
  const el = document.querySelector<HTMLElement>('[data-loader]');
  const set = (p: number) => {
    if (!el) return;
    const v = Math.round(p * 100);
    el.setAttribute('aria-valuenow', String(v));
    $('[data-loader-pct]', el).textContent = String(v).padStart(3, '0');
    $('.ldr__needle', el).style.transform = `rotate(${-135 + 270 * p}deg)`;
    ($('.ldr__progress', el) as unknown as SVGPathElement).style.strokeDashoffset = String(100 - v);
    const states = JSON.parse($('[data-loader-status]', el).dataset.states || '[]') as string[];
    $('[data-loader-status]', el).textContent = states[Math.min(states.length - 1, Math.floor(p * states.length))] ?? '';
  };
  let frames = 0, fonts = 0;
  const report = () => set(frames * 0.85 + fonts * 0.15);
  const work = Promise.all([
    seq.preloadKeys((p) => { frames = p; report(); }),
    document.fonts.ready.then(() => { fonts = 1; report(); }),
  ]);
  await Promise.race([work, new Promise((r) => setTimeout(r, 6000))]);
  set(1);
  if (!el) return;
  if (reduce) { el.classList.add('is-done'); return; }
  await gsap.timeline()
    .to(el.querySelector('.ldr__in'), { opacity: 0, y: -20, duration: 0.5, ease: 'tide', delay: 0.15 })
    .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'tide' }, '-=0.15')
    .then(() => el.classList.add('is-done'));
}

/* ───────────────── Helpers ───────────────── */
type Build = (tl: gsap.core.Timeline, st: () => ScrollTrigger) => void;
function pin(section: HTMLElement, end: string, build: Build, opts: { veilIn?: boolean; veilOut?: boolean; onUpdate?: (p: number) => void; onToggle?: (a: boolean) => void } = {}) {
  const stage = $('[data-stage]', section);
  const { veilIn = true, veilOut = true } = opts;
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: stage, start: 'top top', end, pin: true, scrub: 0.9, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        // air surge through the fog veils
        const surge = (veilIn && p < 0.14 ? 1 - p / 0.14 : 0) + (veilOut && p > 0.88 ? (p - 0.88) / 0.12 : 0);
        air?.set(Math.max(surge, Number(section.dataset.air ?? 0)));
        opts.onUpdate?.(p);
      },
      onToggle: (self) => { if (!self.isActive) air?.set(0); opts.onToggle?.(self.isActive); },
    },
  });
  const vin = section.querySelector('.veil-in');
  const vout = section.querySelector('.veil-out');
  if (veilIn && vin) tl.fromTo(vin, { opacity: 1 }, { opacity: 0, duration: 0.12, ease: 'drift' }, 0);
  build(tl, () => tl.scrollTrigger!);
  if (veilOut && vout) tl.fromTo(vout, { opacity: 0 }, { opacity: 1, duration: 0.1, ease: 'drift' }, 0.9);
  tl.set({}, {}, 1);
  return tl;
}

const splitMap = new WeakMap<Element, SplitText>();
function splitHeadings() {
  $$('[data-split-lines]').forEach((el) => {
    const s = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'sl' });
    splitMap.set(el, s);
    gsap.set(s.lines, { yPercent: 110 });
  });
}
/** Lines rise out of their masks. */
function linesIn(tl: gsap.core.Timeline, el: Element | null, at: number, dur = 0.1) {
  if (!el) return;
  const s = splitMap.get(el);
  if (s) tl.to(s.lines, { yPercent: 0, duration: dur, stagger: dur * 0.18, ease: 'lift' }, at);
}
function fadeUp(tl: gsap.core.Timeline, els: Element[] | NodeListOf<Element> | Element | null, at: number, dur = 0.08, stagger = 0.02) {
  if (!els) return;
  tl.fromTo(els, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: dur, stagger, ease: 'lift' }, at);
}
/** Headings outside pinned stages reveal on their own trigger. */
function looseHeadings() {
  $$('[data-split-lines]').filter((el) => !el.closest('[data-stage]')).forEach((el) => {
    const s = splitMap.get(el);
    if (!s) return;
    gsap.to(s.lines, { yPercent: 0, duration: 1.1, stagger: 0.09, ease: 'lift', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
}

/* ───────────────── 01 Harbor ───────────────── */
function introTitle() {
  const h1 = $('[data-split-chars]');
  const s = SplitText.create(h1, { type: 'lines,chars', mask: 'lines', charsClass: 'ch' });
  gsap.from(s.chars, { yPercent: 115, opacity: 0, duration: 1.15, stagger: 0.035, ease: 'lift', delay: 0.1 });
  // transform-only (no fade) so the hero copy counts as painted immediately (LCP)
  gsap.from($$('#harbor [data-reveal]'), { y: 28, duration: 1.3, stagger: 0.1, ease: 'tide', delay: 0.5 });
}
function harbor(seq: Sequence) {
  const sec = $('#harbor');
  sec.dataset.air = '0.55';
  const clock = { f: 0 };
  pin(sec, '+=260%', (tl) => {
    tl.to(clock, { f: 1, duration: 0.92, onUpdate: () => seq.set(clock.f) }, 0);
    tl.to($('.harbor__title', sec), { yPercent: -18, opacity: 0, duration: 0.14, ease: 'tide' }, 0.05);
    tl.to($$('.harbor__slate, .harbor__coord, .harbor__cue', sec), { opacity: 0, duration: 0.08, ease: 'drift' }, 0.04);
    $$('[data-beat]', sec).forEach((b, i) => {
      const at = 0.2 + i * 0.22;
      tl.fromTo(b, { opacity: 0, y: 46, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.08, ease: 'lift' }, at);
      if (i < 2) tl.to(b, { opacity: 0, y: -36, filter: 'blur(4px)', duration: 0.06, ease: 'tide' }, at + 0.16);
    });
  }, { veilIn: false, onUpdate: (p) => air?.set(p > 0.88 ? 1 : 0.35 + p * 0.5, 0) });
}

/* ───────────────── 02 House ───────────────── */
function house() {
  const sec = $('#house');
  const paths = $$<SVGGeometryElement>('.bp__draw [pathLength]', sec);
  const pins = $$('[data-pin]', sec), calls = $$('[data-callout]', sec), legend = $$('[data-legend]', sec);
  gsap.set(paths, { strokeDashoffset: 1 });
  gsap.set([...pins, ...calls], { opacity: 0 });
  pin(sec, '+=280%', (tl) => {
    tl.fromTo($('[data-photo] img', sec), { scale: 1.12 }, { scale: 1, duration: 0.4, ease: 'drift' }, 0);
    tl.to($('[data-ink]', sec), { opacity: 1, duration: 0.2, ease: 'drift' }, 0.14);
    tl.to($('[data-photo]', sec), { opacity: 0.18, duration: 0.2, ease: 'drift' }, 0.16);
    linesIn(tl, $('#house-h'), 0.06);
    fadeUp(tl, $$('.house__text [data-reveal]', sec), 0.12);
    tl.to(paths, { strokeDashoffset: 0, duration: 0.14, stagger: 0.008, ease: 'tide' }, 0.18);
    tl.to($$('.flow', sec), { opacity: 1, duration: 0.05 }, 0.44);
    pins.forEach((p, i) => {
      const at = 0.46 + i * 0.065;
      tl.to(p, { opacity: 1, duration: 0.03, ease: 'drift' }, at);
      tl.fromTo(calls[i], { opacity: 0, y: 12, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, y: 0, clipPath: 'inset(0 0% 0 0)', duration: 0.05, ease: 'tide' }, at + 0.01);
    });
  }, {
    onUpdate: (p) => {
      const k = Math.floor((p - 0.46) / 0.065);
      legend.forEach((li, i) => li.classList.toggle('is-on', i === Math.min(k, legend.length - 1)));
    },
  });
}

/* ───────────────── 03 Condenser (exploded view) ───────────────── */
function condenser() {
  const sec = $('#condenser');
  const parts = $$<SVGGElement>('[data-part]', sec);
  const labels = $$('[data-xlabel]', sec), legend = $$('[data-legend]', sec);
  const blades = $('.xp__blades', sec);
  pin(sec, '+=320%', (tl) => {
    linesIn(tl, $('#cond-h'), 0.04);
    fadeUp(tl, $$('.cond__text [data-reveal]', sec), 0.1);
    // explode
    parts.forEach((g, i) => {
      tl.to(g, { x: Number(g.dataset.dx), y: Number(g.dataset.dy), duration: 0.24, ease: 'tide' }, 0.14 + i * 0.012);
    });
    tl.to(blades, { scaleX: -1, duration: 0.3, ease: 'drift', svgOrigin: '450 480' }, 0.14);
    labels.forEach((l, i) => tl.fromTo(l, { opacity: 0 }, { opacity: 1, duration: 0.04, ease: 'drift' }, 0.34 + i * 0.035));
    // hold, then reassemble — perfect, as it should be
    tl.to(labels, { opacity: 0, duration: 0.04, ease: 'drift' }, 0.68);
    parts.slice().reverse().forEach((g, i) => tl.to(g, { x: 0, y: 0, duration: 0.18, ease: 'tide' }, 0.7 + i * 0.01));
    tl.to(blades, { scaleX: 1, duration: 0.18, ease: 'drift', svgOrigin: '450 480' }, 0.7);
    tl.fromTo($('[data-assembled]', sec), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.05, ease: 'lift' }, 0.86);
  }, {
    onUpdate: (p) => {
      const k = Math.floor((p - 0.34) / 0.035);
      legend.forEach((li, i) => li.classList.toggle('is-on', p < 0.7 && i === Math.min(k, legend.length - 1)));
    },
  });
}

/* ───────────────── 04 Water heaters ───────────────── */
function water() {
  const sec = $('#water');
  const paths = $$('.wsvg__draw [pathLength]', sec);
  const pins = $$('[data-wpin]', sec), legend = $$('[data-wleg]', sec);
  gsap.set(paths, { strokeDashoffset: 1 });
  pin(sec, '+=240%', (tl) => {
    tl.to($('[data-warm]', sec), { opacity: 1, duration: 0.3, ease: 'drift' }, 0.05);
    linesIn(tl, $('#water-h'), 0.05);
    fadeUp(tl, $$('.water__text [data-reveal]', sec), 0.1);
    tl.to(paths, { strokeDashoffset: 0, duration: 0.16, stagger: 0.006, ease: 'tide' }, 0.12);
    tl.fromTo($('[data-heat]', sec), { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.3, ease: 'tide' }, 0.3);
    tl.to($$('.flow', sec), { opacity: 1, duration: 0.05 }, 0.32);
    tl.fromTo($$('.flames path', sec), { opacity: 0, scaleY: 0.2 }, { opacity: 0.9, scaleY: 1, duration: 0.08, stagger: 0.006, ease: 'swell' }, 0.36);
    tl.to($('.wsvg__hx', sec), { stroke: '#d3a55a', duration: 0.2, ease: 'drift' }, 0.4);
    pins.forEach((p, i) => tl.to(p, { opacity: 1, duration: 0.03 }, 0.4 + i * 0.05));
  }, {
    onUpdate: (p) => {
      const k = Math.floor((p - 0.4) / 0.05);
      legend.forEach((li, i) => { li.classList.toggle('is-on', i <= k); li.classList.toggle('is-cur', i === k); });
      sec.classList.toggle('is-hot', p > 0.35);
      air?.set(p > 0.88 || p < 0.14 ? 1 : 0.15, 1);
    },
  });
}

/* ───────────────── 05 Commercial ───────────────── */
function commercial() {
  const sec = $('#commercial');
  pin(sec, '+=170%', (tl) => {
    tl.fromTo($('[data-parallax] img', sec), { scale: 1.22, yPercent: 4 }, { scale: 1.02, yPercent: -2, duration: 1, ease: 'drift' }, 0);
    linesIn(tl, $('#com-h'), 0.08, 0.12);
    fadeUp(tl, $$('.com__head [data-reveal]', sec), 0.16);
    fadeUp(tl, $$('[data-point]', sec), 0.24, 0.08, 0.04);
  }, { onUpdate: (p) => air?.set(p > 0.88 || p < 0.14 ? 1 : 0.1, 0.2) });
}

/* ───────────────── 06 Storm ───────────────── */
function storm() {
  const sec = $('#storm');
  const rain = new Rain($<HTMLCanvasElement>('[data-rain]', sec));
  const flash = $('[data-flash]', sec);
  pin(sec, '+=210%', (tl) => {
    tl.fromTo($('[data-dark]', sec), { opacity: 0.3 }, { opacity: 1, duration: 0.35, ease: 'drift' }, 0);
    tl.fromTo($('.storm__bg img', sec), { scale: 1.08 }, { scale: 1, duration: 1, ease: 'drift' }, 0);
    linesIn(tl, $('#storm-h'), 0.1, 0.12);
    fadeUp(tl, $$('.storm__head [data-reveal]', sec), 0.14);
    tl.fromTo($('.sos', sec), { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.12, ease: 'swell' }, 0.24);
    fadeUp(tl, $('.storm__sms', sec), 0.3);
    fadeUp(tl, $('.storm__wait', sec), 0.42, 0.1);
    [0.3, 0.56, 0.74].forEach((at) => {
      tl.to(flash, { keyframes: [{ opacity: 0.95, duration: 0.004 }, { opacity: 0.1, duration: 0.008 }, { opacity: 0.7, duration: 0.004 }, { opacity: 0, duration: 0.03 }] }, at);
    });
  }, {
    onUpdate: (p) => { rain.setIntensity(Math.min(1, 0.25 + p * 1.6)); air?.set(p > 0.88 || p < 0.14 ? 1 : 0, 0); },
    onToggle: (a) => rain.play(a),
  });
}

/* ───────────────── 07 Plans ───────────────── */
function plans(desk: boolean) {
  const sec = $('#plans');
  const cards = $$('.card__in', sec);
  if (desk) {
    pin(sec, '+=240%', (tl) => {
      tl.to($('[data-clear]', sec), { opacity: 0, duration: 0.35, ease: 'drift' }, 0.02);
      tl.fromTo($('.plans__bg img', sec), { scale: 1.15 }, { scale: 1, duration: 1, ease: 'drift' }, 0);
      linesIn(tl, $('#plans-h'), 0.1);
      fadeUp(tl, $$('.plans__head [data-reveal]', sec), 0.16);
      fadeUp(tl, $$('[data-card]', sec), 0.2, 0.1, 0.03);
      cards.forEach((c, i) => tl.to(c, { rotateY: 180, duration: 0.16, ease: 'tide' }, 0.42 + i * 0.1));
    });
  } else {
    gsap.to($('[data-clear]', sec), { opacity: 0, ease: 'drift', scrollTrigger: { trigger: sec, start: 'top 80%', end: 'top 20%', scrub: 1 } });
    const s = splitMap.get($('#plans-h'));
    if (s) gsap.to(s.lines, { yPercent: 0, stagger: 0.08, duration: 1, ease: 'lift', scrollTrigger: { trigger: sec, start: 'top 70%' } });
    cards.forEach((c) => gsap.to(c, { rotateY: 180, ease: 'tide', scrollTrigger: { trigger: c, start: 'top 80%', end: 'top 30%', scrub: 1 } }));
  }
}

/* ───────────────── 08 Company + horizontal process ───────────────── */
function company(desk: boolean) {
  const sec = $('#company');
  const img = $('[data-reveal-img]', sec);
  gsap.fromTo(img, { clipPath: 'inset(14% 10% 14% 10%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'tide', scrollTrigger: { trigger: img, start: 'top 90%', end: 'center 50%', scrub: 1 } });
  gsap.fromTo($('img', img), { scale: 1.25 }, { scale: 1, ease: 'drift', scrollTrigger: { trigger: img, start: 'top 90%', end: 'bottom 30%', scrub: 1 } });
  const track = $('[data-track]', sec);
  const steps = $$('.proc__step', sec);
  if (desk) {
    const dist = () => Math.max(0, track.scrollWidth - innerWidth + innerWidth * 0.08);
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: $('.proc__pin', sec), start: 'top top', end: () => '+=' + dist() * 1.1, pin: true, scrub: 0.9, invalidateOnRefresh: true },
    });
    tl.to(track, { x: () => -dist(), duration: 1 }, 0);
    tl.to($('[data-rail]', sec), { scaleX: 1, duration: 1 }, 0);
    steps.forEach((s, i) => tl.fromTo(s, { opacity: 0.25 }, { opacity: 1, duration: 0.12, ease: 'drift' }, Math.max(0, i * 0.24 - 0.05)));
  } else {
    steps.forEach((s) => gsap.from(s, { opacity: 0, y: 40, duration: 1, ease: 'lift', scrollTrigger: { trigger: s, start: 'top 85%' } }));
  }
}

/* ───────────────── 09 Coverage ───────────────── */
function coverage(desk: boolean) {
  const sec = $('#coverage');
  const ring = $('[data-ring]', sec);
  const cities = $$<SVGGElement>('[data-city]', sec);
  const lis = $$('[data-city-li]', sec);
  const label = $('[data-ring-label]', sec);
  gsap.set(ring, { scale: 0, svgOrigin: '0 0' });
  gsap.set(label, { opacity: 0 });
  const light = (p: number) => {
    const miles = Math.max(0, Math.min(1, (p - 0.12) / 0.6)) * 100;
    cities.forEach((c, i) => {
      const on = Number(c.dataset.mi) <= miles + 0.5;
      c.classList.toggle('is-lit', on);
      lis[i]?.classList.toggle('is-lit', on);
    });
  };
  if (desk) {
    pin(sec, '+=170%', (tl) => {
      linesIn(tl, $('#cov-h'), 0.08);
      fadeUp(tl, $$('.cov__side [data-reveal]', sec), 0.12);
      tl.to(ring, { scale: 1, duration: 0.6, ease: 'none' }, 0.12);
      tl.to(label, { opacity: 1, duration: 0.06 }, 0.72);
    }, { veilOut: false, onUpdate: light });
  } else {
    const s = splitMap.get($('#cov-h'));
    if (s) gsap.to(s.lines, { yPercent: 0, stagger: 0.08, duration: 1, ease: 'lift', scrollTrigger: { trigger: sec, start: 'top 70%' } });
    gsap.timeline({ scrollTrigger: { trigger: $('.cov__map', sec), start: 'top 85%', end: 'bottom 55%', scrub: 1, onUpdate: (self) => light(self.progress) } })
      .to(ring, { scale: 1, duration: 0.6, ease: 'none' }, 0.12)
      .to(label, { opacity: 1, duration: 0.1 }, 0.72);
  }
}

/* ───────────────── Reduced motion: still frames, everything readable ───────────────── */
function staticFilm(seq: Sequence) {
  seq.set(0);
  $$('[data-split-lines]').forEach((el) => { const s = splitMap.get(el); if (s) s.revert(); });
  $$('[data-xlabel], [data-pin], [data-callout], .wpin, .flow').forEach((el) => (el.style.opacity = '1'));
  $$('.wlegend li, .house__legend li, .cond__legend li').forEach((el) => el.classList.add('is-on', 'is-cur'));
  $$('.cov [data-city], .cov [data-city-li]').forEach((el) => el.classList.add('is-lit'));
  const ring = document.querySelector('[data-ring]');
  if (ring) gsap.set(ring, { scale: 1, svgOrigin: '0 0' });
}

/* ───────────────── Anchors + sound ───────────────── */
function anchors() {
  document.addEventListener('click', async (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href')!.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    await scenesBuilt;
    if (lenis) lenis.scrollTo(target, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else target.scrollIntoView();
    try { history.replaceState(null, '', `#${id}`); } catch { /* sandboxed frames may refuse */ }
    const focusable = target.querySelector<HTMLElement>('h1, h2, [tabindex]');
    if (focusable) { focusable.setAttribute('tabindex', '-1'); focusable.focus({ preventScroll: true }); }
  });
}
function sound() {
  const btn = document.querySelector<HTMLButtonElement>('[data-sound]');
  if (!btn) return;
  const amb = new Ambience();
  const txt = btn.querySelector<HTMLElement>('.hdr__soundtxt');
  btn.addEventListener('click', () => {
    const on = amb.toggle();
    btn.setAttribute('aria-pressed', String(on));
    if (txt) txt.textContent = on ? txt.dataset.on! : txt.dataset.off!;
  });
  sceneListeners.push((i) => amb.mix(i));
}
