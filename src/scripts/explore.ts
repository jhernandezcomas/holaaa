/** Home: interactive house + symptom finder (tabs, hotspots, chips). */
export function initExplore() {
  const root = document.querySelector<HTMLElement>('[data-explore]');
  if (!root) return;
  const $$ = <T extends Element = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)] as T[];
  const reduce = document.documentElement.classList.contains('reduce-motion');
  const reveal = (el: Element | null) => {
    if (!el || matchMedia('(min-width: 961px)').matches) return;
    const r = el.getBoundingClientRect();
    if (r.top > innerHeight - 120 || r.bottom < 80) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  };

  // Tabs (WAI-ARIA pattern: arrows move focus and select)
  const tabs = $$<HTMLButtonElement>('[role="tab"]');
  const select = (tab: HTMLButtonElement, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      root.querySelector<HTMLElement>(`[data-pane="${t.dataset.tab}"]`)!.hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      select(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true);
    });
  });

  // House hotspots
  const spots = $$<HTMLButtonElement>('[data-spot]');
  const pickPart = (key: string) => {
    spots.forEach((s) => s.setAttribute('aria-pressed', String(s.dataset.spot === key)));
    $$('[data-detail]').forEach((c) => { c.hidden = c.dataset.detail !== key; });
    $$('[data-part]').forEach((g) => g.classList.toggle('is-hot', (g as HTMLElement).dataset.part === key));
    reveal(root.querySelector(`[data-detail="${key}"]`));
  };
  spots.forEach((s) => s.addEventListener('click', () => pickPart(s.dataset.spot!)));
  // Tapping the drawing itself also works
  $$('[data-part]').forEach((g) => g.addEventListener('click', () => pickPart((g as HTMLElement).dataset.part!)));
  if (spots[0]) pickPart(spots[0].dataset.spot!);

  // Symptom chips
  const chips = $$<HTMLButtonElement>('[data-symptom]');
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((o) => o.setAttribute('aria-pressed', String(o === c)));
    $$('[data-sdetail]').forEach((d) => { d.hidden = d.dataset.sdetail !== c.dataset.symptom; });
    reveal(root.querySelector(`[data-sdetail="${c.dataset.symptom}"]`));
  }));
}
