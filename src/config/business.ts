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

  /** Maintenance plan prices and perks. Shown on the plan cards. */
  plans: {
    residential: { price: '[PENDIENTE – price]', perk: '[PENDIENTE – member perk, e.g. repair discount]' },
    residentialPlus: { price: '[PENDIENTE – price]', perk: '[PENDIENTE – member perk]' },
    commercial: { price: '[PENDIENTE – priced per site / per RTU]', perk: '[PENDIENTE – response-time commitment]' },
  },

  social: {
    googleBusiness: '', // [PENDIENTE] – Google Business Profile URL
    facebook: '',
    instagram: '',
  },

  /** Form submissions are POSTed (JSON) here. Set PUBLIC_FORM_ENDPOINT in .env (Formspree, Resend proxy, webhook…). */
  formEndpoint: import.meta.env.PUBLIC_FORM_ENDPOINT ?? '',
} as const;

export const telHref = () => (business.phoneE164 ? `tel:${business.phoneE164}` : '#contact');
export const smsHref = () => {
  const n = business.smsE164 || business.phoneE164;
  return n ? `sms:${n}` : '#contact';
};
export const mailHref = () => (isPending(business.email) ? '#contact' : `mailto:${business.email}`);
