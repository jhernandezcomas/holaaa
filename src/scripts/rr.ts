/** Home "Repair or replace?": live recommendation + booking button with the matching service. */
import { scoreVerdict, type Verdict } from '../lib/verdict';

const service: Record<Verdict, (wh: boolean) => string> = {
  tuneup: () => 'maint',
  plan: () => 'maint',
  repair: (wh) => (wh ? 'waterheater' : 'nocool'),
  compare: () => 'install',
  replace: (wh) => (wh ? 'waterheater' : 'install'),
};

export function initRepairReplace() {
  const root = document.querySelector<HTMLElement>('[data-rr]');
  if (!root) return;
  const t = JSON.parse(root.querySelector('[data-rr-i18n]')!.textContent || '{}');
  const form = root.querySelector<HTMLFormElement>('[data-rr-form]')!;
  const res = root.querySelector<HTMLElement>('[data-rr-res]')!;
  const verdictEl = root.querySelector<HTMLElement>('[data-rr-verdict]')!;
  const mark = root.querySelector<HTMLElement>('[data-rr-mark]')!;
  const why = root.querySelector<HTMLElement>('[data-rr-why]')!;
  const list = root.querySelector<HTMLElement>('[data-rr-reasons]')!;
  const cta = root.querySelector<HTMLAnchorElement>('[data-rr-cta]')!;
  const ctaLabel = root.querySelector<HTMLElement>('[data-rr-cta-label]')!;
  const peek = root.querySelector<HTMLAnchorElement>('[data-rr-peek]')!;
  const peekText = root.querySelector<HTMLElement>('[data-rr-peek-text]')!;
  peek.addEventListener('click', (e) => {
    e.preventDefault();
    res.scrollIntoView({ behavior: document.documentElement.classList.contains('reduce-motion') ? 'auto' : 'smooth', block: 'start' });
    res.focus({ preventScroll: true });
  });

  const sync = () => {
    const wh = (form.elements.namedItem('equipment') as RadioNodeList).value === 'waterheater';
    form.querySelectorAll<HTMLElement>('[data-only]').forEach((el) => {
      el.hidden = el.dataset.only === 'wh' ? !wh : wh;
      if (el.hidden) el.querySelectorAll<HTMLInputElement>('input[type=checkbox]').forEach((c) => (c.checked = false));
    });
  };

  const render = () => {
    const fd = new FormData(form);
    const equipment = String(fd.get('equipment'));
    const ageRaw = fd.get('age');
    const symptoms = fd.getAll('symptoms').map(String);
    const r22 = !!fd.get('r22');
    // wait until they have told us something about the equipment
    if (ageRaw === null && !symptoms.length && !r22) {
      res.dataset.state = 'idle';
      verdictEl.textContent = t.hint;
      why.hidden = true;
      ctaLabel.textContent = t.cta.none;
      cta.dataset.bookService = 'other';
      cta.dataset.bookSource = 'repair-replace';
      peek.hidden = true;
      return;
    }
    const age = ageRaw === '' || ageRaw === null ? null : Number(ageRaw);
    const { verdict, reasons, pts } = scoreVerdict({ equipment, age, symptoms, r22 });
    res.dataset.state = verdict;
    verdictEl.textContent = t.verdicts[verdict];
    // -1 (young, healthy) … 6+ (leaking tank) mapped onto the repair → replace track
    const pos = verdict === 'tuneup' ? 6 : verdict === 'plan' ? 58 : Math.max(6, Math.min(94, ((pts + 1) / 6) * 100));
    mark.style.left = `${pos}%`;
    list.replaceChildren(...reasons.map((k) => Object.assign(document.createElement('li'), { textContent: t.reasons[k] })));
    why.hidden = !reasons.length;
    const wh = equipment === 'waterheater';
    ctaLabel.textContent = t.cta[verdict];
    cta.dataset.bookService = service[verdict](wh);
    cta.dataset.bookSource = `repair-replace-${verdict}`;
    peekText.textContent = t.verdicts[verdict];
    peek.hidden = false;
  };

  form.addEventListener('change', (e) => {
    if ((e.target as HTMLInputElement).name === 'equipment') sync();
    render();
  });
  sync();
  render();
}
