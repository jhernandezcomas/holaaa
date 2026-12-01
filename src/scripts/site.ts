/** Entry point for every page. Home loads the heavy film engine on demand. */
import { initUI } from './ui';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.toggle('reduce-motion', reduce);

initUI(reduce);

if (root.dataset.home) {
  import('./home').then((m) => m.initHome(reduce));
}
if (document.querySelector('[data-zip]')) import('./zip').then((m) => m.initZip());
if (document.querySelector('[data-request]')) import('./form').then((m) => m.initForm());
if (document.querySelector('[data-rr], [data-tons]')) import('./tools').then((m) => m.initTools());
