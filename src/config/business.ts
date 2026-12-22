/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  BLUE HARBOR COMFORT SOLUTIONS — single source of truth for business details
 * ─────────────────────────────────────────────────────────────────────────────
 *  Every value marked PENDIENTE is a visible placeholder on the site.
 *  Search this file for "PENDIENTE" and replace each one. Nothing else in the
 *  codebase hard-codes phone numbers, emails, licences or prices.
 *
 *  Leave a value as the PENDIENTE string until you have the real one: the site
 *  shows it as a highlighted placeholder, and structured data (schema.org)
 *  automatically omits fields that are still pending.
 */

export const PENDING = '[PENDIENTE]';
export const isPending = (v: string | undefined | null) => !v || v.includes('PENDIENTE');

export const business = {
  name: 'Blue Harbor Comfort Solutions',
  shortName: 'Blue Harbor',
  tagline: { en: 'Calm in any weather.', es: 'Calma con cualquier clima.' },

  /** Public site URL, used for canonical links, sitemap and Open Graph. Also settable via SITE_URL env var. */
  siteUrl: 'https://blueharbor.example', // [PENDIENTE] – real domain

  /** Display phone, e.g. "(843) 555-0123". */
  phone: '[PENDIENTE – phone]',
  /** Same number in E.164 for tel:/sms: links, e.g. "+18435550123". Leave '' until known. */
  phoneE164: '',
  /** Number that accepts text messages (E.164). Usually the same as phoneE164. */
  smsE164: '',

  email: '[PENDIENTE – email]',

  /** Street address is optional for a service-area business; keep pending to hide it. */
  address: {
    street: '[PENDIENTE – street address or leave pending for service-area only]',
    city: 'Charleston',
    region: 'SC',
    postalCode: '[PENDIENTE – ZIP]',
    country: 'US',
  },
  /** Base of operations, used for the 100-mile coverage radius. */
  geo: { lat: 32.7765, lon: -79.9311 },
  serviceRadiusMiles: 100,

  hours: {
    emergency: '24/7',
    office: '[PENDIENTE – office hours, e.g. Mon–Fri 7:30–5:30]',
  },

  credentials: {
    epa608: true, // confirmed: technicians are EPA 608 certified
    others: '[PENDIENTE – other certifications (e.g. NATE, manufacturer dealer programs)]',
    scLicense: '[PENDIENTE – SC Mechanical Contractor licence #]',
    insured: '[PENDIENTE – insurance statement]',
  },

  /**
   * "From" prices shown on the site — always the lowest price, to get attention.
   * Suggested starting points for the Charleston market (Dec 2026). Edit freely; numbers only.
   */
  prices: {
    diagnostic: 79, // service call / diagnostic visit, credited toward the repair if approved
    smallBusinessDiagnostic: 119,
    emergency: 149, // after-hours / holiday visit, starting price
  },
  /** The diagnostic fee is credited toward the repair when the customer approves it. */
  diagnosticCredited: true,

  /** Maintenance plans (residential). Monthly "from" price; members get the emergency discount below. */
  plans: {
    basic: { monthly: 14.99, yearly: 169 }, // one AC / heat pump system
    plus: { monthly: 21.99, yearly: 249 }, // system + water heater
    extraSystem: 8, // per additional AC / heat pump system, per month
    extraSystemYearly: 90, // same, paid yearly
    minimumMonths: 12,
  },
  /** Member perks. */
  memberEmergencyDiscount: 15, // % off emergency / after-hours calls
  memberRepairDiscount: 10, // % off regular repairs
  memberFreeDiagnostic: true,

  social: {
    googleBusiness: '', // [PENDIENTE] – Google Business Profile URL
    facebook: '',
    instagram: '',
  },

  /**
   * Leads: the forms use Netlify Forms (see the Forms tab of the Netlify site; add an email
   * notification there when you have an address). To use another service instead, set
   * PUBLIC_FORM_ENDPOINT and the forms POST JSON to it.
   */
  formEndpoint: import.meta.env.PUBLIC_FORM_ENDPOINT ?? '',
} as const;

/** "$89", "$14.99" */
export const usd = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

export const telHref = () => (business.phoneE164 ? `tel:${business.phoneE164}` : '/contact/');
export const smsHref = () => {
  const n = business.smsE164 || business.phoneE164;
  return n ? `sms:${n}` : '/contact/';
};
export const mailHref = () => (isPending(business.email) ? '/contact/' : `mailto:${business.email}`);

/** Values for {diag} {biz} {emerg} {plan} {plus} {planYr} {plusYr} {extra} {n} {r} {min} placeholders in copy. */
export const priceVars = (lang: 'en' | 'es' = 'en') => ({
  diag: usd(business.prices.diagnostic),
  biz: usd(business.prices.smallBusinessDiagnostic),
  emerg: usd(business.prices.emergency),
  plan: usd(business.plans.basic.monthly),
  plus: usd(business.plans.plus.monthly),
  planYr: usd(business.plans.basic.yearly),
  plusYr: usd(business.plans.plus.yearly),
  extra: usd(business.plans.extraSystem),
  min: business.plans.minimumMonths,
  n: business.memberEmergencyDiscount,
  r: business.memberRepairDiscount,
  mo: lang === 'es' ? '/mes' : '/mo',
});

/** The single price tag a service page shows (or null). */
export const priceTag = (from: string | undefined, lang: 'en' | 'es') => {
  const es = lang === 'es';
  switch (from) {
    case 'diagnostic':
      return { label: es ? 'Diagnóstico' : 'Diagnostic', value: usd(business.prices.diagnostic), note: es ? 'se descuenta de la reparación' : 'credited to the repair' };
    case 'smallBusinessDiagnostic':
      return { label: es ? 'Diagnóstico' : 'Diagnostic', value: usd(business.prices.smallBusinessDiagnostic), note: es ? 'precio por escrito antes de empezar' : 'written price before any work' };
    case 'emergency':
      return { label: es ? 'Desde' : 'From', value: usd(business.prices.emergency), note: es ? `miembros ${business.memberEmergencyDiscount}% menos` : `members save ${business.memberEmergencyDiscount}%` };
    case 'plan':
      return { label: es ? 'Desde' : 'From', value: `${usd(business.plans.basic.monthly)}${es ? '/mes' : '/mo'}`, note: es ? 'dos visitas al año' : 'two visits a year' };
    default:
      return null;
  }
};
