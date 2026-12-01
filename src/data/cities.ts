/**
 * Service-area cities. Distances are computed (haversine) from downtown Charleston
 * in src/lib/geo.ts. A city is only rendered if it is within business.serviceRadiusMiles.
 * Verified 2026-11-30: all 13 below are inside 100 mi (Myrtle Beach ≈ 87 mi is the farthest).
 * Outside and intentionally excluded: North Myrtle Beach ≈ 102 mi, Little River ≈ 107 mi.
 */
export type City = {
  slug: string;
  name: string;
  county: string;
  region: { en: string; es: string };
  lat: number;
  lon: number;
  /** label placement on the chart */
  label?: 'l' | 'r' | 't' | 'b';
  note: { en: string; es: string };
};

export const cities: City[] = [
  {
    slug: 'mount-pleasant', name: 'Mount Pleasant', county: 'Charleston County', lat: 32.7941, lon: -79.8626, label: 'r',
    region: { en: 'East Cooper', es: 'East Cooper' },
    note: {
      en: 'Salt air off the harbor and the creeks is hard on outdoor coils. Coastal-rated coils, a fresh-water rinse at every visit and stainless hardware buy years of equipment life.',
      es: 'El aire salino del puerto y los arroyos castiga los serpentines exteriores. Serpentines con recubrimiento costero, un enjuague con agua dulce en cada visita y tornillería inoxidable alargan años la vida del equipo.',
    },
  },
  {
    slug: 'north-charleston', name: 'North Charleston', county: 'Charleston County', lat: 32.8546, lon: -79.9748, label: 'l',
    region: { en: 'Neck & I-26 corridor', es: 'Corredor de la I-26' },
    note: {
      en: 'A mix of mid-century ranch homes, new construction and light-industrial buildings. We service everything from crawlspace ductwork to rooftop units along the I-26 corridor.',
      es: 'Una mezcla de casas de una planta de mediados de siglo, construcción nueva y edificios de industria ligera. Atendemos desde ductos en crawlspace hasta unidades de techo a lo largo de la I-26.',
    },
  },
  {
    slug: 'hanahan', name: 'Hanahan', county: 'Berkeley County', lat: 32.9185, lon: -80.022, label: 'r',
    region: { en: 'Berkeley County', es: 'Condado de Berkeley' },
    note: {
      en: 'Close-in neighborhoods on smaller lots, where a quiet, correctly sized condenser matters to you and to the house next door.',
      es: 'Vecindarios cercanos en lotes pequeños, donde un condensador silencioso y del tamaño correcto importa para usted y para la casa de al lado.',
    },
  },
  {
    slug: 'goose-creek', name: 'Goose Creek', county: 'Berkeley County', lat: 32.981, lon: -80.0326, label: 'r',
    region: { en: 'Berkeley County', es: 'Condado de Berkeley' },
    note: {
      en: 'Two-storey homes with attic air handlers and long duct runs. Zoning or a second system often fixes the classic "upstairs is always hot" complaint better than a bigger unit.',
      es: 'Casas de dos plantas con manejadoras de aire en el ático y ductos largos. Zonificar o un segundo sistema suele resolver el clásico "arriba siempre hace calor" mejor que un equipo más grande.',
    },
  },
  {
    slug: 'summerville', name: 'Summerville', county: 'Dorchester County', lat: 33.0185, lon: -80.1756, label: 'l',
    region: { en: 'Dorchester County', es: 'Condado de Dorchester' },
    note: {
      en: 'Long cooling seasons and many newer subdivisions. We check new-build installs for refrigerant charge, static pressure and condensate routing — the three things most often rushed.',
      es: 'Temporadas de enfriamiento largas y muchas subdivisiones nuevas. Revisamos instalaciones recientes: carga de refrigerante, presión estática y drenaje de condensado, lo que más se apura en obra.',
    },
  },
  {
    slug: 'moncks-corner', name: 'Moncks Corner', county: 'Berkeley County', lat: 33.196, lon: -80.0131, label: 'r',
    region: { en: 'Lake Moultrie area', es: 'Zona del lago Moultrie' },
    note: {
      en: 'Many homes here run on well water, which can speed up sediment build-up in tank water heaters. A yearly flush and an anode check keep the tank from failing early.',
      es: 'Muchas casas usan agua de pozo, lo que puede acelerar los sedimentos en calentadores de tanque. Un lavado anual y la revisión del ánodo evitan que el tanque falle antes de tiempo.',
    },
  },
  {
    slug: 'walterboro', name: 'Walterboro', county: 'Colleton County', lat: 32.9052, lon: -80.6668, label: 'l',
    region: { en: 'Colleton County', es: 'Condado de Colleton' },
    note: {
      en: 'Inland heat means more cooling hours than the coast. Heat pumps here work hard all summer, so coil cleaning and capacitor checks pay for themselves.',
      es: 'El calor del interior suma más horas de enfriamiento que la costa. Las bombas de calor trabajan todo el verano, así que la limpieza del serpentín y la revisión del capacitor se pagan solas.',
    },
  },
  {
    slug: 'beaufort', name: 'Beaufort', county: 'Beaufort County', lat: 32.4316, lon: -80.6698, label: 'r',
    region: { en: 'Sea Islands', es: 'Sea Islands' },
    note: {
      en: 'Historic homes and tidal-marsh humidity. Older structures need careful duct routing and real dehumidification, not just a lower thermostat setting.',
      es: 'Casas históricas y la humedad de la marisma. Las estructuras antiguas necesitan ductos bien trazados y deshumidificación real, no solo bajar el termostato.',
    },
  },
  {
    slug: 'bluffton', name: 'Bluffton', county: 'Beaufort County', lat: 32.2371, lon: -80.8604, label: 'l',
    region: { en: 'May River', es: 'May River' },
    note: {
      en: 'Fast-growing, with lots of new construction. We size replacements with a load calculation, not by copying the tonnage on the old nameplate.',
      es: 'Crecimiento rápido y mucha construcción nueva. Dimensionamos los reemplazos con un cálculo de carga, no copiando el tonelaje de la placa vieja.',
    },
  },
  {
    slug: 'hilton-head-island', name: 'Hilton Head Island', county: 'Beaufort County', lat: 32.2163, lon: -80.7526, label: 'r',
    region: { en: 'Sea Islands', es: 'Sea Islands' },
    note: {
      en: 'Second homes and rentals sit closed for weeks. We set up humidity control and remote monitoring so an empty house does not grow mold while you are away.',
      es: 'Segundas residencias y alquileres pasan semanas cerrados. Configuramos control de humedad y monitoreo remoto para que una casa vacía no críe moho en su ausencia.',
    },
  },
  {
    slug: 'georgetown', name: 'Georgetown', county: 'Georgetown County', lat: 33.3768, lon: -79.2945, label: 'r',
    region: { en: 'Winyah Bay', es: 'Bahía de Winyah' },
    note: {
      en: 'Between Winyah Bay and the rivers: salt, humidity and flood-prone lots. We set outdoor equipment on raised stands and secure it with hurricane straps.',
      es: 'Entre la bahía de Winyah y los ríos: sal, humedad y lotes inundables. Instalamos el equipo exterior sobre bases elevadas y lo aseguramos con anclajes contra huracanes.',
    },
  },
  {
    slug: 'myrtle-beach', name: 'Myrtle Beach', county: 'Horry County', lat: 33.6891, lon: -78.8867, label: 'l',
    region: { en: 'Grand Strand', es: 'Grand Strand' },
    note: {
      en: 'Oceanfront salt spray corrodes coils and cabinets fast. Coated coils and rinses extend equipment life, and condos and rentals get same-day priority when they can be booked.',
      es: 'La brisa salina frente al mar corroe serpentines y gabinetes rápidamente. Los serpentines recubiertos y los enjuagues alargan la vida útil, y condominios y alquileres reciben prioridad el mismo día cuando hay agenda.',
    },
  },
  {
    slug: 'orangeburg', name: 'Orangeburg', county: 'Orangeburg County', lat: 33.4918, lon: -80.8556, label: 'r',
    region: { en: 'Midlands edge', es: 'Borde de los Midlands' },
    note: {
      en: 'The inland edge of our radius: hotter afternoons and more cooling hours. Correct sizing and clean coils matter more here than anywhere on the coast.',
      es: 'El borde interior de nuestro radio: tardes más calurosas y más horas de enfriamiento. El dimensionamiento correcto y los serpentines limpios importan aquí más que en la costa.',
    },
  },
];
