import { business, isPending } from '../config/business';
import { services, type Service } from '../data/services';
import { coveredCities, type CityWithDistance } from './geo';
import { paths, type Lang } from '../i18n';

const site = () => (import.meta.env.SITE as string | undefined)?.replace(/\/$/, '') || business.siteUrl;
const abs = (p: string) => `${site()}${p}`;

const areaServed = () => ({
  '@type': 'GeoCircle',
  geoMidpoint: { '@type': 'GeoCoordinates', latitude: business.geo.lat, longitude: business.geo.lon },
  geoRadius: Math.round(business.serviceRadiusMiles * 1609.344), // metres
  description: `${business.serviceRadiusMiles}-mile radius from Charleston, SC`,
});

/** HVACBusiness (a LocalBusiness subtype). Pending fields are omitted, never published as placeholders. */
export function businessSchema(lang: Lang) {
  const b: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': ['HVACBusiness', 'LocalBusiness'],
    '@id': abs('/#business'),
    name: business.name,
    url: abs(paths.home(lang)),
    image: abs('/img/bh-harbor-1920.webp'),
    logo: abs('/brand/logo-640.png'),
    slogan: business.tagline[lang],
    description:
      lang === 'es'
        ? 'Reparación, instalación y mantenimiento de climatización residencial y comercial, bombas de calor, mini-splits, unidades de techo, ductos, termostatos inteligentes, calidad del aire y calentadores de agua. Emergencias 24/7.'
        : 'Residential and commercial HVAC repair, installation and maintenance: heat pumps, mini-splits, rooftop units, ductwork, smart thermostats, indoor air quality and water heaters. 24/7 emergency service.',
    areaServed: [areaServed(), ...coveredCities.map((c) => ({ '@type': 'City', name: `${c.name}, SC` }))],
    geo: { '@type': 'GeoCoordinates', latitude: business.geo.lat, longitude: business.geo.lon },
    address: {
      '@type': 'PostalAddress',
      addressLocality: business.address.city,
      addressRegion: business.address.region,
      addressCountry: business.address.country,
      ...(isPending(business.address.street) ? {} : { streetAddress: business.address.street }),
      ...(isPending(business.address.postalCode) ? {} : { postalCode: business.address.postalCode }),
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '23:59',
    },
    knowsAbout: ['HVAC', 'Heat pumps', 'Ductless mini-splits', 'Rooftop units', 'Water heaters', 'Tankless water heaters', 'Indoor air quality'],
    hasCredential: business.credentials.epa608 ? [{ '@type': 'EducationalOccupationalCredential', name: 'EPA Section 608 Technician Certification' }] : undefined,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: lang === 'es' ? 'Servicios' : 'Services',
      itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title[lang], url: abs(paths.service(lang, s.slug)) } })),
    },
  };
  if (!isPending(business.phone) && business.phoneE164) b.telephone = business.phoneE164;
  if (!isPending(business.email)) b.email = business.email;
  const sameAs = Object.values(business.social).filter(Boolean);
  if (sameAs.length) b.sameAs = sameAs;
  return b;
}

export function serviceSchema(s: Service, lang: Lang, city?: CityWithDistance) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: city ? `${s.title[lang]} — ${city.name}, SC` : s.title[lang],
    description: s.intro[lang],
    serviceType: s.title.en,
    provider: { '@id': abs('/#business') },
    areaServed: city ? { '@type': 'City', name: `${city.name}, SC` } : areaServed(),
    url: abs(paths.service(lang, s.slug)),
  };
}

export function faqSchema(s: Service, lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: s.faq
      .filter((f) => !f.a[lang].includes('PENDIENTE'))
      .map((f) => ({ '@type': 'Question', name: f.q[lang], acceptedAnswer: { '@type': 'Answer', text: f.a[lang] } })),
  };
}

export function breadcrumb(items: [string, string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
  };
}

export function areaSchema(city: CityWithDistance, lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: lang === 'es' ? `Climatización y calentadores en ${city.name}, SC` : `HVAC & water heaters in ${city.name}, SC`,
    provider: { '@id': abs('/#business') },
    areaServed: { '@type': 'City', name: `${city.name}, SC`, containedInPlace: { '@type': 'AdministrativeArea', name: `${city.county}, SC` } },
    url: abs(paths.area(lang, city.slug)),
  };
}
