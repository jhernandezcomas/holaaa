/**
 * Lead forms: validation + submission.
 * Default: Netlify Forms (urlencoded POST to "/", form-name field included).
 * If the form has data-endpoint (PUBLIC_FORM_ENDPOINT), POST JSON there instead.
 */
export type SubmitResult = { ok: boolean };

export async function submitForm(form: HTMLFormElement, extra: Record<string, string> = {}): Promise<SubmitResult> {
  const fd = new FormData(form);
  Object.entries(extra).forEach(([k, v]) => fd.set(k, v));
  if (fd.get('bot-field')) return { ok: true };
  const endpoint = form.dataset.endpoint;
  try {
    const res = endpoint
      ? await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(fd.entries())) })
      : await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(fd as unknown as Record<string, string>).toString() });
    return { ok: res.ok };
  } catch {
    return { ok: false };
  }
}

export function validateLead(form: HTMLFormElement, t: Record<string, string>) {
  let first: HTMLElement | null = null;
  const set = (name: string, msg: string) => {
    const input = form.elements.namedItem(name) as HTMLInputElement | null;
    const wrap = input?.closest('.field');
    if (!input || !wrap) return;
    wrap.classList.toggle('is-invalid', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    const em = wrap.querySelector<HTMLElement>('[data-err]');
    if (em) { em.textContent = msg; em.id = `${input.id}-err`; input.setAttribute('aria-describedby', em.id); }
    if (msg && !first) first = input;
  };
  const v = (n: string) => String((form.elements.namedItem(n) as HTMLInputElement | null)?.value ?? '').trim();
  if (form.elements.namedItem('name')) set('name', v('name') ? '' : t.required);
  if (form.elements.namedItem('phone')) set('phone', v('phone').replace(/\D/g, '').length >= 10 ? '' : t.invalidPhone);
  if (form.elements.namedItem('zip')) set('zip', /^\d{5}$/.test(v('zip')) ? '' : t.invalidZip);
  return first as HTMLElement | null;
}

export function initForms() {
  document.querySelectorAll<HTMLFormElement>('form[data-lead]').forEach((form) => {
    const t = JSON.parse(form.querySelector('[data-form-i18n]')?.textContent || '{}');
    const status = form.querySelector<HTMLElement>('[data-status]')!;
    const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    const label = btn.querySelector<HTMLElement>('.btn__label')!;
    const zip = form.elements.namedItem('zip') as HTMLInputElement | null;
    zip?.addEventListener('input', () => { zip.value = zip.value.replace(/\D/g, '').slice(0, 5); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.className = 'lf__status'; status.textContent = '';
      const bad = validateLead(form, t);
      if (bad) { bad.focus(); return; }
      btn.disabled = true; label.textContent = t.sending;
      const { ok } = await submitForm(form, { page: location.pathname });
      btn.disabled = false; label.textContent = t.submit;
      if (ok) {
        const urgent = (form.elements.namedItem('urgency') as RadioNodeList | null)?.value === 'emergency';
        status.textContent = urgent ? t.successEmergency : t.success; status.classList.add('is-ok');
        form.querySelectorAll<HTMLInputElement>('input[name="name"], input[name="phone"], input[name="zip"]').forEach((i) => (i.value = ''));
      } else {
        status.textContent = t.error; status.classList.add('is-err');
      }
    });
  });
}
