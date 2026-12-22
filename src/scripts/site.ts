/** Entry point for every page. */
import { initUI } from './ui';
import { initForms } from './form';
import { initAutoVideos } from './media';
import { initBooking } from './book';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.toggle('reduce-motion', reduce);

initUI(reduce);
initForms();
initAutoVideos();
initBooking();

if (root.dataset.home) import('./home').then((m) => m.initHome(reduce));
if (document.querySelector('[data-rr]')) import('./rr').then((m) => m.initRepairReplace());
if (document.querySelector('[data-explore]')) import('./explore').then((m) => m.initExplore());
if (document.querySelector('[data-builder]')) import('./plan').then((m) => m.initPlanBuilders());
if (document.querySelector('[data-zip]')) import('./zip').then((m) => m.initZip());
