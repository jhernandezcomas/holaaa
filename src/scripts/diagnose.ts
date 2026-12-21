/** Free diagnosis flow: capture the lead first, then the questionnaire, then an instant recommendation. */
import { submitForm, validateLead } from './form';

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

export function initDiagnose() {
  const t = JSON.parse(document.getElementById('dg-i18n')?.textContent || '{}');
  const f1 = document.querySelector<HTMLFormElement>('[data-diag-1]');
  const f2 = document.querySelector<HTMLFormElement>('[data-diag-2]');
  const res = document.querySelector<HTMLElement>('[data-diag-result]');
  if (!f1 || !f2 || !res) return;
  const dots = document.querySelectorAll<HTMLElement>('[data-dot]');
  const step = (n: number) => dots.forEach((d) => d.classList.toggle('is-on', Number(d.dataset.dot) <= n));
  const show = (el: HTMLElement) => {
    [f1, f2, res].forEach((x) => (x.hidden = x !== el));
    el.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    el.closest('.dg__card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const zip = f1.elements.namedItem('zip') as HTMLInputElement;
  zip.addEventListener('input', () => { zip.value = zip.value.replace(/\D/g, '').slice(0, 5); });

  // Step 1 → save the lead, then move on (even if saving fails, keep going; we retry with step 2).
  f1.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = validateLead(f1, t);
    if (bad) { bad.focus(); return; }
    const btn = f1.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    const label = btn.querySelector<HTMLElement>('.btn__label')!;
    btn.disabled = true; label.textContent = t.saving;
    await submitForm(f1, { page: location.pathname });
    btn.disabled = false; label.textContent = t.continue;
    ['name', 'phone', 'zip', 'email'].forEach((k) => {
      (f2.elements.namedItem(k) as HTMLInputElement).value = (f1.elements.namedItem(k) as HTMLInputElement).value;
    });
    step(2); show(f2);
  });

  // Equipment switch: water heaters get their own symptoms.
  const syncEq = () => {
    const eq = (f2.elements.namedItem('equipment') as RadioNodeList).value;
    const wh = eq === 'waterheater';
    f2.querySelectorAll<HTMLElement>('[data-only]').forEach((el) => {
      el.hidden = el.dataset.only === 'wh' ? !wh : wh;
      if (el.hidden) el.querySelectorAll<HTMLInputElement>('input[type=checkbox]').forEach((c) => (c.checked = false));
    });
  };
  f2.addEventListener('change', (e) => { if ((e.target as HTMLInputElement).name === 'equipment') syncEq(); });
  syncEq();

  f2.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(f2);
    const eq = String(fd.get('equipment'));
    const ageRaw = String(fd.get('age') ?? '');
    const age = ageRaw === '' ? null : Number(ageRaw);
    const sym = fd.getAll('symptoms').map(String);
    const R = t.reasons;
    const reasons: string[] = [];
    let pts = 0;
    const life = eq === 'waterheater' ? 10 : eq === 'minisplit' ? 15 : 14;
    if (age !== null) {
      if (age >= life) { pts += 2; reasons.push(R.old); }
      else if (age >= life - 4) pts += 1;
      else if (age <= 5) { pts -= 1; reasons.push(R.young); }
    }
    if (eq === 'waterheater') {
      if (sym.includes('leak')) { pts += 6; reasons.push(R.leak); }
      if (sym.includes('rusty') && (age ?? 0) >= 8) pts += 1;
      if (sym.includes('rumble')) reasons.push(R.rumble);
    } else {
      if (fd.get('r22')) { pts += 2; reasons.push(R.r22); }
      if (sym.includes('repeat')) { pts += 1; reasons.push(R.repeat); }
      if (sym.includes('bills') && (age ?? 0) >= 10) pts += 1;
      if (sym.includes('ice')) reasons.push(R.ice);
      if (sym.includes('humid')) reasons.push(R.humid);
    }
    const verdict = !sym.length && pts < 3 ? 'tuneup' : pts >= 4 ? 'replace' : pts >= 2 ? 'compare' : 'repair';
    if (verdict === 'tuneup') reasons.unshift(R.healthy);

    // Size estimate when they don't know the tonnage (hot-humid rule of thumb, Manual J decides).
    const tonsEl = res.querySelector<HTMLElement>('[data-tons]')!;
    const sqft = Number(String(fd.get('sqft') ?? '').replace(/[^\d]/g, ''));
    let tons = '';
    if (eq !== 'waterheater' && !fd.get('size') && sqft >= 300) {
      tons = (Math.max(1.5, Math.round((sqft / 550) * 2) / 2)).toFixed(1);
      tonsEl.textContent = fill(t.tons, { t: tons }); tonsEl.hidden = false;
    } else tonsEl.hidden = true;

    res.querySelector('[data-verdict]')!.textContent = t.verdicts[verdict];
    res.querySelector('[data-reasons]')!.replaceChildren(...reasons.map((r) => Object.assign(document.createElement('li'), { textContent: r })));
    (f2.elements.namedItem('verdict') as HTMLInputElement).value = verdict;
    (f2.elements.namedItem('tons_estimate') as HTMLInputElement).value = tons;
    submitForm(f2, { page: location.pathname }); // fire and forget; the lead is already saved
    step(3); show(res);
  });
}
