/** Workbench tools: "Repair or replace?" and a rule-of-thumb AC size estimate. */
export function initTools() {
  repairReplace();
  tonnage();
}

function repairReplace() {
  const form = document.querySelector<HTMLFormElement>('[data-rr]');
  if (!form) return;
  const t = JSON.parse(document.querySelector('[data-wb-i18n]')!.textContent || '{}');
  const out = form.querySelector<HTMLElement>('[data-out]')!;
  const syncEq = () => {
    const eq = (form.elements.namedItem('eq') as RadioNodeList).value;
    form.querySelectorAll<HTMLElement>('[data-only]').forEach((el) => (el.hidden = el.dataset.only !== eq));
  };
  form.addEventListener('change', (e) => { if ((e.target as HTMLInputElement).name === 'eq') { syncEq(); out.hidden = true; } });
  syncEq();
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const eq = fd.get('eq');
    const ageEl = form.elements.namedItem('age') as HTMLInputElement;
    const age = Number(fd.get('age'));
    if (!fd.get('age') || age < 0) { ageEl.focus(); ageEl.setAttribute('aria-invalid', 'true'); return; }
    ageEl.removeAttribute('aria-invalid');
    const cost = Number(fd.get('cost') || 0);
    const R = t.reasons;
    const reasons: string[] = [];
    let pts = 0;
    if (eq === 'ac') {
      const sym = fd.getAll('sa').map(Number);
      if (age >= 15) { pts += 2; reasons.push(R.old); } else if (age >= 10) { pts += 1; } else if (age <= 8) { pts -= 2; reasons.push(R.young); }
      if (cost > 0) { if (age * cost > 5000) { pts += 2; reasons.push(R.rule); } else { pts -= 1; reasons.push(R.ruleOk); } }
      if (fd.get('r22')) { pts += 2; reasons.push(R.r22); }
      if (sym.includes(2)) { pts += 1; reasons.push(R.repeat); }
      if (sym.includes(1) && age >= 10) pts += 1;
      if (sym.includes(3)) reasons.push(R.humid);
    } else {
      const sym = fd.getAll('sw').map(Number);
      if (sym.includes(0)) { pts += 6; reasons.push(R.tankLeak); }
      if (age >= 10) { pts += 2; reasons.push(R.old); } else if (age >= 8) { pts += 1; } else if (age <= 5) { pts -= 2; reasons.push(R.young); }
      if (cost > 0) { if (age * cost > 5000) { pts += 2; reasons.push(R.rule); } else { pts -= 1; reasons.push(R.ruleOk); } }
      if (sym.includes(1) && age >= 8) pts += 1;
    }
    const verdict = pts >= 3 ? 'replace' : pts >= 1 ? 'compare' : 'repair';
    out.querySelector('[data-verdict]')!.textContent = t.verdicts[verdict];
    const ul = out.querySelector('[data-reasons]')!;
    ul.replaceChildren(...reasons.map((r) => Object.assign(document.createElement('li'), { textContent: r })));
    out.hidden = false;
  });
}

function tonnage() {
  const form = document.querySelector<HTMLFormElement>('[data-tons]');
  if (!form) return;
  const out = form.querySelector<HTMLElement>('[data-out]')!;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const areaEl = form.elements.namedItem('area') as HTMLInputElement;
    const area = Number(String(fd.get('area') || '').replace(/[^\d.]/g, ''));
    if (!area || area < 200) { areaEl.focus(); areaEl.setAttribute('aria-invalid', 'true'); return; }
    areaEl.removeAttribute('aria-invalid');
    const ceil = [1, 1.1, 1.2][Number(fd.get('ceil'))];
    const env = [0.88, 1, 1.15][Number(fd.get('env'))];
    const sun = [0.92, 1, 1.12][Number(fd.get('sun'))];
    // Hot-humid coastal rule of thumb ≈ 550 sq ft per ton, then adjusted. Manual J decides.
    const raw = (area / 550) * ceil * env * sun;
    const tons = Math.max(1.5, Math.round(raw * 2) / 2);
    out.querySelector('[data-tons-val]')!.textContent = tons.toFixed(1);
    out.querySelector('[data-tons-range]')!.textContent = `${Math.max(1, tons - 0.5).toFixed(1)}–${(tons + 0.5).toFixed(1)}`;
    out.hidden = false;
  });
}
