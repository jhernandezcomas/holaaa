/**
 * Video behaviour shared by every page:
 *  - [data-autovideo]: load + play muted loops only while on screen (posters otherwise).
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
