/** Site-wide UI: sticky header state, scroll progress, mobile menu, reveals, sticky call bar. */
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

export function initUI(reduce: boolean) {
  header();
  menu();
  dropdowns();
  reveals(reduce);
}

function header() {
  const hdr = $('[data-header]');
  const bar = $('[data-progress]');
  const sticky = $('.sticky');
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    hdr?.classList.toggle('is-scrolled', y > 8);
    if (bar) bar.style.transform = `scaleX(${Math.min(1, y / Math.max(1, max)).toFixed(4)})`;
    if (sticky) sticky.classList.toggle('is-hidden', innerHeight + y > document.documentElement.scrollHeight - 160);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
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

function reveals(reduce: boolean) {
  const els = $$('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  els.forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * 80}ms`; io.observe(el); });
}

/* Header dropdowns: hover on desktop, click/tap and keyboard everywhere */
function dropdowns() {
  const dds = $$('[data-dd]');
  const shut = (keep?: HTMLElement) => dds.forEach((d) => {
    if (d === keep) return;
    d.classList.toggle('is-open', false);
    $('button', d)?.setAttribute('aria-expanded', 'false');
  });
  dds.forEach((dd) => {
    const btn = $<HTMLButtonElement>('button', dd)!;
    btn.addEventListener('click', () => {
      const open = !dd.classList.contains('is-open');
      shut(dd);
      dd.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', (e) => { if (!(e.target as Element).closest('[data-dd]')) shut(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
}
