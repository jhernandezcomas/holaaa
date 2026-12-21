/** Entry point for every page. */
import { initUI } from './ui';
import { initForms } from './form';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.toggle('reduce-motion', reduce);

initUI(reduce);
initForms();

if (root.dataset.home) import('./home').then((m) => m.initHome(reduce));
if (document.querySelector('[data-zip]')) import('./zip').then((m) => m.initZip());
