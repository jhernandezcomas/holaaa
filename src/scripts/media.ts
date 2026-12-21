/**
 * Video behaviour shared by every page:
 *  - [data-autovideo]: load + play muted loops only while on screen (posters otherwise).
 *  - [data-player="play"]: interactive "how we work" player (click a step, auto-advance).
 *  - [data-player="scroll"]: same player driven by an outside controller (home page pin).
 */
const reduce = () => document.documentElement.classList.contains('reduce-motion');

function load(v: HTMLVideoElement) {
  if (!v.src && v.dataset.src) { v.src = v.dataset.src; v.load(); }
}

export function initAutoVideos() {
  const small = matchMedia('(max-width: 720px)').matches || (navigator as any).connection?.saveData;
  const vids = Array.from(document.querySelectorAll<HTMLVideoElement>('video[data-autovideo]'))
    .filter((v) => !(small && v.hasAttribute('data-desktop-only')));
  if (!vids.length || reduce()) return;
  vids.forEach((v) => v.addEventListener('playing', () => v.classList.add('is-playing'), { once: true }));
  const io = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      const v = target as HTMLVideoElement;
      if (isIntersecting) { load(v); v.play().catch(() => {}); } else v.pause();
    });
  }, { rootMargin: '120px 0px' });
  const start = () => vids.forEach((v) => io.observe(v));
  // after first paint so videos never compete with the page's main image
  if (document.readyState === 'complete') setTimeout(start, 300); else addEventListener('load', () => setTimeout(start, 300));
}

export type PlayerApi = { set: (i: number, autoplay?: boolean) => void; count: number };

export function initPlayer(root: HTMLElement): PlayerApi {
  const vids = Array.from(root.querySelectorAll<HTMLVideoElement>('.pp__v'));
  const steps = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-step]'));
  const bars = Array.from(root.querySelectorAll<HTMLElement>('.pp__bars i'));
  const title = root.querySelector<HTMLElement>('[data-pp-title]');
  const toggle = root.querySelector<HTMLButtonElement>('[data-pp-toggle]');
  const mode = root.dataset.player;
  // preview stills load only when the player gets close to the screen
  const posters = () => vids.forEach((v) => { if (!v.poster && v.dataset.poster) v.poster = v.dataset.poster; });
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { posters(); near.disconnect(); } }, { rootMargin: '600px 0px' });
  near.observe(root);
  let current = -1, paused = false, raf = 0;

  const tick = () => {
    const v = vids[current];
    if (v && v.duration) bars[current].style.transform = `scaleX(${Math.min(1, v.currentTime / v.duration)})`;
    raf = requestAnimationFrame(tick);
  };
  const set = (i: number, autoplay = true) => {
    if (i === current) return;
    current = i;
    vids.forEach((v, k) => {
      v.classList.toggle('is-on', k === i);
      if (k !== i) { v.pause(); }
    });
    bars.forEach((b, k) => (b.style.transform = `scaleX(${k < i ? 1 : 0})`));
    steps.forEach((s, k) => s.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
    if (title) title.textContent = steps[i].querySelector('.pp__t')!.textContent!.replace(/^\s*\d+\s*/, '');
    const v = vids[i];
    if (!reduce() && autoplay && !paused) { load(v); v.currentTime = 0; v.play().catch(() => {}); }
  };
  vids.forEach((v, k) => v.addEventListener('ended', () => {
    if (mode === 'play' && k === current) set((k + 1) % vids.length);
  }));
  steps.forEach((s, i) => s.addEventListener('click', () => { if (mode === 'play') { paused = false; root.classList.remove('is-paused'); set(i); current === i && vids[i].play().catch(() => {}); } }));
  toggle?.addEventListener('click', () => {
    paused = !paused;
    root.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-label', paused ? 'Play' : 'Pause');
    const v = vids[current]; if (!v) return;
    if (paused) v.pause(); else { load(v); v.play().catch(() => {}); }
  });
  if (mode === 'play' && !reduce()) {
    // start when the player scrolls into view
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (current < 0) set(0); else if (!paused) vids[current].play().catch(() => {}); }
      else vids[current]?.pause();
    }, { threshold: 0.35 });
    io.observe(root);
  } else set(0, false);
  raf = requestAnimationFrame(tick);
  return { set, count: vids.length };
}

export function initPlayers() {
  document.querySelectorAll<HTMLElement>('[data-player="play"]').forEach((el) => initPlayer(el));
}
