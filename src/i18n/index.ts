import { en, type Dict } from './en';
import { es } from './es';
import { pagesEn, type PagesDict } from './pages-en';
import { pagesEs } from './pages-es';

export type Lang = 'en' | 'es';
export const langs: Lang[] = ['en', 'es'];
export const dicts: Record<Lang, Dict> = { en, es };
export const t = (lang: Lang) => dicts[lang];
export const tp = (lang: Lang): PagesDict => (lang === 'es' ? pagesEs : pagesEn);

const prefix = (lang: Lang) => (lang === 'es' ? '/es' : '');
export const paths = {
  home: (lang: Lang) => `${prefix(lang)}/`,
  service: (lang: Lang, slug: string) => `${prefix(lang)}/services/${slug}/`,
  area: (lang: Lang, slug: string) => `${prefix(lang)}/areas/${slug}/`,
  diagnose: (lang: Lang) => `${prefix(lang)}/diagnose/`,
  services: (lang: Lang) => `${prefix(lang)}/services/`,
  plans: (lang: Lang) => `${prefix(lang)}/plans/`,
  process: (lang: Lang) => `${prefix(lang)}/how-we-work/`,
  about: (lang: Lang) => `${prefix(lang)}/about/`,
  vision: (lang: Lang) => `${prefix(lang)}/vision/`,
  emergency: (lang: Lang) => `${prefix(lang)}/emergency/`,
  areaIndex: (lang: Lang) => `${prefix(lang)}/service-area/`,
  faq: (lang: Lang) => `${prefix(lang)}/faq/`,
  contact: (lang: Lang) => `${prefix(lang)}/contact/`,
};

/** Path of the same page in the other language. */
export function altPath(pathname: string, to: Lang) {
  const bare = pathname.replace(/^\/es(?=\/|$)/, '') || '/';
  if (bare.startsWith('/404')) return to === 'es' ? '/es/' : '/';
  return to === 'es' ? `/es${bare === '/' ? '/' : bare}` : bare;
}

export { fill } from "./fill";
