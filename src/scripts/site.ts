/** Entry point for every page. */
import { initUI } from './ui';
import { initForms } from './form';
import { initAutoVideos, initPlayers } from './media';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.toggle('reduce-motion', reduce);

initUI(reduce);
initForms();
initAutoVideos();
initPlayers();

// ?plan=basic|plus on the contact page: tag the lead and preselect maintenance
const plan = new URLSearchParams(location.search).get('plan');
if (plan) document.querySelectorAll<HTMLInputElement>('[data-plan-field]').forEach((f) => {
  f.value = plan;
  const sel = f.form?.querySelector<HTMLSelectElement>('select[name="service"]');
  if (sel) sel.value = 'tuneup';
});

if (root.dataset.home) import('./home').then((m) => m.initHome(reduce));
if (document.querySelector('[data-zip]')) import('./zip').then((m) => m.initZip());
