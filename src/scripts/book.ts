/**
 * Booking wizard (3 steps) + the booking drawer.
 * Any element with [data-book] opens the drawer. Optional context:
 *   data-book-service="nocool|leak|noise|waterheater|maint|install|other"
 *   data-book-plan="basic-1-monthly"  data-book-plan-label="Harbor Care · 1 system"
 *   data-book-zip="29464"            data-book-source="finder"
 * Everything chosen ends up in the same Netlify "lead" form.
 */
import { submitForm, validateLead } from './form';
import { fill } from '../i18n/fill';

type Prefill = { service?: string; plan?: string; planLabel?: string; zip?: string; source?: string };
type Wizard = { form: HTMLFormElement; go: (n: number, focus?: boolean) => void; prefill: (p: Prefill) => void; reset: () => void };

const radios = (form: HTMLFormElement, name: string) => form.elements.namedItem(name) as RadioNodeList | null;

function initWizard(form: HTMLFormElement): Wizard {
  const t = JSON.parse(form.querySelector('[data-form-i18n]')?.textContent || '{}');
  const steps = [...form.querySelectorAll<HTMLFieldSetElement>('[data-step]')];
  const bar = form.querySelector<HTMLElement>('[data-bar]');
  const count = form.querySelector<HTMLElement>('[data-count-label]');
  const back = form.querySelector<HTMLButtonElement>('[data-back]')!;
  const next = form.querySelector<HTMLButtonElement>('[data-next]')!;
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const sos = form.querySelector<HTMLElement>('[data-sos]');
  const done = form.querySelector<HTMLElement>('[data-done]')!;
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const label = submit.querySelector<HTMLElement>('.btn__label')!;
  const chip = form.querySelector<HTMLElement>('[data-plan-chip]');
  const source = form.querySelector<HTMLInputElement>('[data-source]')!;
  const defaultSource = source.value;
  let cur = 1;

  const go = (n: number, focus = true) => {
    cur = Math.max(1, Math.min(steps.length, n));
    steps.forEach((s, i) => s.classList.toggle('is-on', i + 1 === cur));
    if (bar) bar.style.width = `${(cur / steps.length) * 100}%`;
    if (count) count.textContent = fill(t.step, { n: cur });
    back.hidden = cur === 1;
    next.hidden = cur !== 2;
    if (focus) {
      const target = steps[cur - 1].querySelector<HTMLElement>(cur === 3 ? 'input[name="name"]' : 'input:checked, input');
      target?.focus({ preventScroll: true });
    }
  };

  const syncSos = () => { if (sos) sos.hidden = radios(form, 'urgency')?.value !== 'emergency'; };

  // Picking an issue moves on to step 2. Keyboard users move between radio options with the
  // arrow keys (which also fires "change"), so for them only Enter/Space advances.
  let viaKeys = false;
  form.addEventListener('keydown', (e) => { if (e.key.startsWith('Arrow')) viaKeys = true; });
  form.addEventListener('pointerdown', () => { viaKeys = false; });
  form.querySelectorAll<HTMLInputElement>('[data-advance]').forEach((r) => {
    r.addEventListener('change', () => { if (!viaKeys) setTimeout(() => go(2), 180); });
    r.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); r.checked = true; viaKeys = false; go(2); } });
  });
  form.querySelectorAll<HTMLInputElement>('input[name="urgency"]').forEach((r) => r.addEventListener('change', syncSos));
  back.addEventListener('click', () => go(cur - 1));
  next.addEventListener('click', () => go(cur + 1));
  const zip = form.elements.namedItem('zip') as HTMLInputElement | null;
  zip?.addEventListener('input', () => { zip.value = zip.value.replace(/\D/g, '').slice(0, 5); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    if (!radios(form, 'service')?.value) { go(1); return; }
    const bad = validateLead(form, t);
    if (bad) { go(3, false); bad.focus(); return; }
    submit.disabled = true; label.textContent = t.sending;
    const { ok } = await submitForm(form, { page: location.pathname });
    submit.disabled = false; label.textContent = t.submit;
    if (!ok) { status.textContent = t.error; return; }
    const v = (n: string) => String((form.elements.namedItem(n) as HTMLInputElement).value).trim();
    const urgent = radios(form, 'urgency')?.value === 'emergency';
    form.querySelector<HTMLElement>('[data-done-text]')!.textContent = fill(urgent ? t.doneSos : t.done, { name: v('name').split(' ')[0], phone: v('phone') });
    form.querySelector<HTMLElement>('[data-done-call]')!.hidden = !urgent;
    form.classList.add('is-done');
    done.hidden = false;
    done.focus();
    window.dispatchEvent(new CustomEvent('lead:sent', { detail: { source: source.value } }));
  });

  const reset = () => {
    form.reset();
    source.value = defaultSource;
    (form.querySelector('[data-plan-field]') as HTMLInputElement).value = '';
    if (chip) chip.hidden = true;
    form.classList.remove('is-done');
    done.hidden = true;
    form.querySelectorAll('.field.is-invalid').forEach((f) => f.classList.remove('is-invalid'));
    syncSos();
    go(1, false);
  };
  form.querySelector('[data-again]')?.addEventListener('click', () => { reset(); go(1); });

  const prefill = (p: Prefill) => {
    if (p.source) source.value = p.source;
    if (p.plan) {
      (form.querySelector('[data-plan-field]') as HTMLInputElement).value = p.plan;
      if (chip && p.planLabel) { chip.querySelector('span')!.textContent = p.planLabel; chip.hidden = false; }
      p.service ??= 'maint';
    }
    if (p.zip && zip) zip.value = p.zip;
    if (p.service) {
      const r = form.querySelector<HTMLInputElement>(`input[name="service"][value="${p.service}"]`);
      if (r) r.checked = true;
    }
    go(p.service ? 2 : 1, false);
  };

  syncSos();
  go(1, false);
  return { form, go, prefill, reset };
}

function initDrawer(wizards: Map<HTMLFormElement, Wizard>) {
  const drawer = document.querySelector<HTMLElement>('[data-drawer]');
  if (!drawer) return;
  const panel = drawer.querySelector<HTMLElement>('[role="dialog"]')!;
  const wiz = wizards.get(drawer.querySelector('form')!)!;
  let opener: HTMLElement | null = null;

  const focusables = () => [...panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([type="hidden"]):not([tabindex="-1"]), select, textarea, [tabindex="0"]')]
    .filter((el) => el.offsetParent !== null);

  const open = (from: HTMLElement) => {
    opener = from;
    const ds = from.dataset;
    wiz.reset();
    wiz.prefill({ service: ds.bookService, plan: ds.bookPlan, planLabel: ds.bookPlanLabel, zip: ds.bookZip, source: ds.bookSource || 'drawer' });
    drawer.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    window.dispatchEvent(new Event('drawer:open'));
    requestAnimationFrame(() => {
      drawer.classList.add('is-open');
      const first = wiz.form.querySelector<HTMLElement>('.bw__step.is-on input:checked, .bw__step.is-on input');
      (first ?? panel).focus({ preventScroll: true });
    });
  };
  const close = () => {
    drawer.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    window.dispatchEvent(new Event('drawer:close'));
    const reduce = document.documentElement.classList.contains('reduce-motion');
    setTimeout(() => { drawer.hidden = true; }, reduce ? 0 : 450);
    opener?.focus({ preventScroll: true });
  };

  document.addEventListener('click', (e) => {
    const trigger = (e.target as Element).closest<HTMLElement>('[data-book]');
    if (trigger && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); open(trigger); return; }
    if ((e.target as Element).closest('[data-drawer-close]')) close();
  });
  drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables();
    if (!f.length) return;
    const [first, last] = [f[0], f[f.length - 1]];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}

export function initBooking() {
  const wizards = new Map<HTMLFormElement, Wizard>();
  document.querySelectorAll<HTMLFormElement>('form[data-wizard]').forEach((f) => wizards.set(f, initWizard(f)));

  // ?plan=…&service=… on the contact page (no-JS fallback links land here)
  const q = new URLSearchParams(location.search);
  const inline = [...wizards.values()].find((w) => !w.form.closest('[data-drawer]'));
  if (inline && (q.get('plan') || q.get('service') || q.get('zip'))) {
    inline.prefill({ plan: q.get('plan') ?? undefined, planLabel: q.get('planLabel') ?? undefined, service: q.get('service') ?? undefined, zip: q.get('zip') ?? undefined });
  }
  initDrawer(wizards);
}
