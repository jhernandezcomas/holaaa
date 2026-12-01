/** Service-request form: visual selector, validation, JSON POST to PUBLIC_FORM_ENDPOINT. */
export function initForm() {
  const form = document.querySelector<HTMLFormElement>('[data-request]');
  if (!form) return;
  const t = JSON.parse(form.querySelector('[data-form-i18n]')!.textContent || '{}');
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const sos = form.querySelector<HTMLElement>('[data-sos]')!;
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const label = submit.querySelector<HTMLElement>('.btn__label')!;
  const endpoint = form.getAttribute('action') || '';

  form.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.name === 'urgency') sos.hidden = el.value !== 'emergency';
    const fs = el.closest('fieldset');
    if (fs) { const err = fs.querySelector<HTMLElement>(':scope > [data-err]'); if (err) err.textContent = ''; }
  });
  form.querySelector<HTMLInputElement>('[name="zip"]')?.addEventListener('input', (e) => {
    const i = e.target as HTMLInputElement; i.value = i.value.replace(/\D/g, '').slice(0, 5);
  });

  const setErr = (name: string, msg: string) => {
    const input = form.elements.namedItem(name) as HTMLInputElement | null;
    const wrap = input?.closest('.in');
    if (!input || !wrap) return;
    wrap.classList.toggle('is-invalid', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    const em = wrap.querySelector<HTMLElement>('[data-err]');
    if (em) { em.textContent = msg; em.id = `${name}-err`; input.setAttribute('aria-describedby', em.id); }
  };

  const validate = () => {
    let first: HTMLElement | null = null;
    const fd = new FormData(form);
    const mark = (el: HTMLElement | null) => { if (!first && el) first = el; };
    form.querySelectorAll<HTMLFieldSetElement>('fieldset[data-required]').forEach((fs) => {
      const name = fs.querySelector<HTMLInputElement>('input')!.name;
      const err = fs.querySelector<HTMLElement>(':scope > [data-err]')!;
      if (!fd.get(name)) { err.textContent = t.needOne; mark(fs.querySelector('input')); } else err.textContent = '';
    });
    const v = (n: string) => String(fd.get(n) || '').trim();
    setErr('name', v('name') ? '' : t.required); if (!v('name')) mark(form.elements.namedItem('name') as HTMLElement);
    const zipOk = /^\d{5}$/.test(v('zip'));
    setErr('zip', zipOk ? '' : t.invalidZip); if (!zipOk) mark(form.elements.namedItem('zip') as HTMLElement);
    const phone = v('phone').replace(/\D/g, ''), email = v('email');
    const phoneOk = !phone || phone.length >= 10;
    const emailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    setErr('phone', phoneOk ? (phone || email ? '' : t.needContact) : t.invalidPhone);
    setErr('email', emailOk ? '' : t.invalidEmail);
    if (!phoneOk || (!phone && !email)) mark(form.elements.namedItem('phone') as HTMLElement);
    if (!emailOk) mark(form.elements.namedItem('email') as HTMLElement);
    return first as HTMLElement | null;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.className = 'rq__status';
    const bad = validate();
    if (bad) { bad.focus(); return; }
    const fd = new FormData(form);
    if (fd.get('_gotcha')) return; // bot
    if (!endpoint) { status.textContent = t.notConfigured; status.classList.add('is-err'); return; }
    submit.disabled = true; label.textContent = t.sending;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(fd.entries())),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset(); sos.hidden = true;
      status.textContent = t.success; status.classList.add('is-ok');
    } catch {
      status.textContent = t.error; status.classList.add('is-err');
    } finally {
      submit.disabled = false; label.textContent = t.submit;
    }
  });
}
