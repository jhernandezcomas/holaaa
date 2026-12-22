/**
 * Video behaviour shared by every page:
 *  - [data-autovideo]: load + play muted loops only while on screen (posters otherwise).
 *  - [data-player]: "how we work" scroll story (video sticks, steps scroll past it).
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

/**
 * "How we work" scroll story (ProcessPlayer.astro).
 * The step that crosses the reading line becomes active. Highlight + still image switch at once;
 * the clip only starts once the scroll has settled on a step, so a fast flick never stacks videos.
 */
export function initPlayer(root: HTMLElement) {
  const chs = Array.from(root.querySelectorAll<HTMLElement>('.pp__ch'));
  const vids = chs.map((c) => c.querySelector('video')!);
  const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-step]'));
  const bars = Array.from(root.querySelectorAll<HTMLElement>('.pp__bars li'));
  const fills = bars.map((b) => b.querySelector('i')!);
  const media = root.querySelector<HTMLElement>('.pp__media')!;
  const rail = root.querySelector<HTMLElement>('[data-pp-rail]');
  const title = root.querySelector<HTMLElement>('[data-pp-title]');
  const num = root.querySelector<HTMLElement>('[data-pp-num]');
  const live = root.querySelector<HTMLElement>('[data-pp-live]');
  const toggle = root.querySelector<HTMLButtonElement>('[data-pp-toggle]');
  const labels = JSON.parse(root.dataset.labels || '{}');
  const still = reduce();
  let current = 0, paused = still, visible = false, timer = 0, raf = 0, ticking = false;

  vids.forEach((v, k) => {
    v.addEventListener('playing', () => { v.classList.add('is-playing'); preload(k + 1); });
  });
  function preload(k: number) {
    const v = vids[k];
    if (v && !v.src && v.dataset.src) { v.preload = 'auto'; load(v); }
  }
  function play() {
    if (paused || !visible) return;
    const v = vids[current];
    load(v);
    v.play().catch(() => {});
  }
  function select(i: number) {
    if (i === current) return;
    const prev = current;
    current = i;
    chs.forEach((c, k) => {
      c.classList.toggle('is-on', k === i);
      c.classList.toggle('is-prev', k === prev);
    });
    vids.forEach((v, k) => { if (k !== i && !v.paused) v.pause(); });
    steps.forEach((s, k) => {
      s.classList.toggle('is-on', k === i);
      if (k === i) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
    });
    bars.forEach((b, k) => { b.classList.toggle('is-done', k < i); if (k >= i) fills[k].style.transform = 'scaleX(0)'; });
    const t = steps[i].querySelector('.pp__go')!.textContent!.replace(/^\s*\d+\s*/, '').trim();
    if (title) title.textContent = t;
    if (num) num.textContent = String(i + 1).padStart(2, '0');
    if (live) live.textContent = `${i + 1}/${steps.length}: ${t}`;
    // start the clip only after the scroll rests on this step for a moment
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      const v = vids[current];
      if (v.readyState > 0) v.currentTime = 0;
      play();
    }, 220);
  }

  // the reading line: a little below centre on desktop, below the sticky video on phones
  function readingLine() {
    const m = media.getBoundingClientRect();
    return matchMedia('(max-width: 900px)').matches ? m.bottom + (innerHeight - m.bottom) * 0.42 : innerHeight * 0.62;
  }
  // which step is on the reading line?
  function measure() {
    ticking = false;
    const line = readingLine();
    let i = 0;
    steps.forEach((s, k) => { if (s.getBoundingClientRect().top <= line) i = k; });
    select(i);
    if (rail) {
      const a = steps[0].getBoundingClientRect().top, z = steps[steps.length - 1].getBoundingClientRect().top;
      const p = Math.max(0, Math.min(1, (line - a) / Math.max(1, z - a)));
      rail.style.transform = `scaleY(${p})`;
    }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(measure); } };

  function tick() {
    const v = vids[current];
    if (v && v.duration && !v.paused) fills[current].style.transform = `scaleX(${Math.min(1, v.currentTime / v.duration)})`;
    raf = requestAnimationFrame(tick);
  }

  // stills load only when the section gets close, so they never compete with the page's first image
  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    chs.forEach((c) => { const img = c.querySelector('img')!; if (img.dataset.src) img.src = img.dataset.src; });
    near.disconnect();
  }, { rootMargin: '700px 0px' });
  near.observe(root);

  // only work while the section is near the screen
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) {
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onScroll);
      measure();
      play();
      if (!raf && !still) raf = requestAnimationFrame(tick);
    } else {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      vids[current].pause();
      cancelAnimationFrame(raf); raf = 0;
    }
  }, { rootMargin: '0px 0px' });
  io.observe(root);

  // tap a step title: glide that step onto the reading line
  root.querySelectorAll<HTMLButtonElement>('[data-go]').forEach((b) => b.addEventListener('click', () => {
    const s = steps[Number(b.dataset.go)];
    const line = readingLine();
    const y = scrollY + s.getBoundingClientRect().top - line + 24;
    const lenis = (window as any).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 0.9 });
    else scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' });
  }));

  toggle?.addEventListener('click', () => {
    paused = !paused;
    root.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-label', paused ? labels.play : labels.pause);
    if (paused) vids[current].pause(); else play();
  });
  if (still) { root.classList.add('is-paused'); toggle?.setAttribute('aria-label', labels.play); }
}

export function initPlayers() {
  document.querySelectorAll<HTMLElement>('[data-player]').forEach((el) => initPlayer(el));
}
