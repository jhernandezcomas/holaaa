/** ZIP coverage check against /data/zips.json (centroids within 170 mi, distances precomputed). */
import { fill } from '../i18n/fill';

export function initZip() {
  document.querySelectorAll<HTMLFormElement>('[data-zip]').forEach((form) => {
    const input = form.querySelector('input')!;
    const out = form.querySelector<HTMLElement>('[data-zip-out]')!;
    const t = JSON.parse(form.querySelector('[data-zip-i18n]')!.textContent || '{}');
    let data: Record<string, [number, string, string]> | null = null;
    const root = import.meta.url.replace(/_astro\/[^/]*$/, '');
    const load = async () => (data ??= await fetch(`${root}data/zips.json`).then((r) => r.json()));
    input.addEventListener('focus', () => { load(); }, { once: true });
    input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, '').slice(0, 5); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const zip = input.value.trim();
      out.className = 'zip__out';
      if (!/^\d{5}$/.test(zip)) { out.textContent = t.invalid; input.setAttribute('aria-invalid', 'true'); return; }
      input.removeAttribute('aria-invalid');
      out.textContent = t.loading;
      try {
        const db = await load();
        const hit = db![zip];
        if (!hit) { out.textContent = fill(t.unknown, { zip }); out.classList.add('is-out'); return; }
        const [mi, city, state] = hit;
        const inside = mi <= 100;
        out.textContent = fill(inside ? t.inside : t.outside, { zip, mi: Math.round(mi), city, state });
        out.classList.add(inside ? 'is-in' : 'is-out');
        if (inside && t.book) {
          const b = document.createElement('a');
          b.className = 'btn btn--sun zip__book';
          b.href = `${form.dataset.contact || '/contact/'}?zip=${zip}`;
          b.dataset.book = '';
          b.dataset.bookZip = zip;
          b.dataset.bookSource = 'zip-check';
          b.textContent = fill(t.book, { city });
          out.append(' ', b);
        }
      } catch { out.textContent = fill(t.unknown, { zip }); }
    });
  });
}
