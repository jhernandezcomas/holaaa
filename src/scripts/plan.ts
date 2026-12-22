/** Plan builder: live price for systems × water heater × billing; keeps the Join button's booking context in sync. */
import { fill } from '../i18n/fill';

type Cfg = {
  basic: { monthly: number; yearly: number }; plus: { monthly: number; yearly: number };
  extra: number; extraYr: number; names: { basic: string; plus: string };
  t: Record<'perMonth' | 'perYear' | 'save' | 'join' | 'systems' | 'monthly' | 'yearly', string>;
};
const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);

export function initPlanBuilders() {
  document.querySelectorAll<HTMLElement>('[data-builder]').forEach((root) => {
    const c: Cfg = JSON.parse(root.dataset.cfg!);
    const q = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
    const sysOut = q('[data-sys-out]');
    const [minus, plusBtn] = [...root.querySelectorAll<HTMLButtonElement>('[data-sys]')];
    const wh = q<HTMLInputElement>('[data-wh]');
    const join = q<HTMLAnchorElement>('[data-book]');
    let sys = 1;

    const render = () => {
      const yearly = root.querySelector<HTMLInputElement>('[data-bill]:checked')?.value === 'yearly';
      const key = wh.checked ? 'plus' : 'basic';
      const p = c[key];
      const extras = sys - 1;
      const total = yearly ? p.yearly + c.extraYr * extras : p.monthly + c.extra * extras;
      const [whole, cents] = total.toFixed(2).split('.');
      q('[data-price]').textContent = whole;
      q('[data-cents]').textContent = cents === '00' ? '' : `.${cents}`;
      q('[data-per]').textContent = yearly ? c.t.perYear : c.t.perMonth;
      q('[data-name]').textContent = c.names[key];
      const save = (p.monthly + c.extra * extras) * 12 - total;
      const saveEl = q('[data-save]');
      saveEl.hidden = !yearly || save <= 0;
      saveEl.textContent = fill(c.t.save, { s: money(Math.round(save)) });
      root.querySelectorAll<HTMLElement>('[data-wh-item]').forEach((li) => (li.hidden = !wh.checked));
      sysOut.textContent = String(sys);
      minus.disabled = sys <= 1;
      plusBtn.disabled = sys >= 5;
      q('[data-join]').textContent = fill(c.t.join, { plan: c.names[key] });
      const code = `${key}-${sys}-${yearly ? 'yearly' : 'monthly'}`;
      join.dataset.bookPlan = code;
      join.dataset.bookPlanLabel = `${c.names[key]} · ${sys} × ${c.t.systems} · ${money(total)}${yearly ? c.t.perYear : c.t.perMonth}`;
      join.href = join.href.replace(/plan=[^&]*/, `plan=${code}`);
    };

    minus.addEventListener('click', () => { sys = Math.max(1, sys - 1); render(); });
    plusBtn.addEventListener('click', () => { sys = Math.min(5, sys + 1); render(); });
    wh.addEventListener('change', render);
    root.querySelectorAll('[data-bill]').forEach((r) => r.addEventListener('change', render));
    render();
  });
}
