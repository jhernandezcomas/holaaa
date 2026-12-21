import { en, type Dict } from './en';
import { es } from './es';

export type Lang = 'en' | 'es';
export const langs: Lang[] = ['en', 'es'];
export const dicts: Record<Lang, Dict> = { en, es };
export const t = (lang: Lang) => dicts[lang];

const prefix = (lang: Lang) => (lang === 'es' ? '/es' : '');
export const paths = {
  home: (lang: Lang) => `${prefix(lang)}/`,
  service: (lang: Lang, slug: string) => `${prefix(lang)}/services/${slug}/`,
  area: (lang: Lang, slug: string) => `${prefix(lang)}/areas/${slug}/`,
  diagnose: (lang: Lang) => `${prefix(lang)}/diagnose/`,
};

/** Path of the same page in the other language. */
export function altPath(pathname: string, to: Lang) {
  const bare = pathname.replace(/^\/es(?=\/|$)/, '') || '/';
  return to === 'es' ? `/es${bare === '/' ? '/' : bare}` : bare;
}

export { fill } from "./fill";
