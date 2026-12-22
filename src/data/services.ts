/** Service catalog — feeds the home scenes and the indexable /services/[slug] pages. */
import { priceVars } from '../config/business';
import { fill } from '../i18n/fill';
type L = { en: string; es: string };
type LL = { en: string[]; es: string[] };

export type Service = {
  slug: string;
  /** key into business.prices, or 'plan' for the maintenance plan monthly price */
  from?: 'diagnostic' | 'smallBusinessDiagnostic' | 'emergency' | 'plan';
  group: 'residential' | 'water' | 'commercial' | 'care';
  image: string; // base name in /public/img
  title: L;
  short: L;
  intro: L;
  work: LL;
  signs: LL;
  faq: { q: L; a: L }[];
};

const raw: Service[] = [
  {
    slug: 'ac-repair', from: 'diagnostic', group: 'residential', image: 'bh-svc-ac-repair',
    title: { en: 'AC Repair', es: 'Reparación de aire acondicionado' },
    short: { en: 'Diagnosis with gauges and a meter, not guesswork.', es: 'Diagnóstico con manómetros y multímetro, no a ojo.' },
    intro: {
      en: 'Most no-cool calls in the Lowcountry come down to a handful of parts: a weak run capacitor, a pitted contactor, a clogged condensate line tripping the float switch, or a refrigerant leak. We test before we replace, show you the reading, and give you a written price before any work starts.',
      es: 'La mayoría de las llamadas por "no enfría" en el Lowcountry se reducen a pocas piezas: un capacitor de marcha débil, un contactor picado, una línea de condensado tapada que activa el interruptor de flotador o una fuga de refrigerante. Medimos antes de cambiar, le mostramos la lectura y le damos un precio por escrito antes de empezar.',
    },
    work: {
      en: ['Capacitor and contactor testing and replacement', 'Refrigerant leak search, repair and recharge (R-410A, R-454B, R-32)', 'Condensate line flush, float switch and pan repair', 'Blower and condenser fan motor replacement', 'Frozen evaporator coil diagnosis (airflow, charge, metering device)'],
      es: ['Prueba y reemplazo de capacitores y contactores', 'Búsqueda y reparación de fugas, recarga de refrigerante (R-410A, R-454B, R-32)', 'Limpieza de línea de condensado, interruptor de flotador y bandeja', 'Reemplazo de motor del ventilador interior y del condensador', 'Diagnóstico de serpentín congelado (flujo de aire, carga, dispositivo de expansión)'],
    },
    signs: {
      en: ['Outdoor fan not spinning, or a humming condenser', 'Ice on the copper line set', 'Water in the drain pan or a dead thermostat (float switch tripped)', 'Air blows but never gets below the mid-60s at the register'],
      es: ['El ventilador exterior no gira o el condensador zumba', 'Hielo en la tubería de cobre', 'Agua en la bandeja o termostato apagado (flotador activado)', 'Sale aire, pero nunca baja de 18–20 °C en la rejilla'],
    },
    faq: [
      { q: { en: 'Do you charge a diagnostic fee?', es: '¿Cobran por diagnóstico?' }, a: { en: 'Yes: a diagnostic visit is {diag}, credited toward the repair if you go ahead, and you get a written price before any work begins.', es: 'Sí: la visita de diagnóstico cuesta {diag}, se descuenta de la reparación si la aprueba, y recibe un precio por escrito antes de empezar cualquier trabajo.' } },
      { q: { en: 'My system uses R-22. Can you still repair it?', es: 'Mi equipo usa R-22. ¿Todavía se puede reparar?' }, a: { en: 'Often yes, but R-22 is no longer produced and reclaimed refrigerant is expensive. If the repair involves a leak, we will price both the repair and a replacement so you can compare.', es: 'A menudo sí, pero el R-22 ya no se fabrica y el refrigerante recuperado es caro. Si la reparación implica una fuga, le cotizamos la reparación y el reemplazo para que compare.' } },
    ],
  },
  {
    slug: 'ac-installation', group: 'residential', image: 'bh-svc-ac-installation',
    title: { en: 'AC Installation & Replacement', es: 'Instalación y reemplazo de aire acondicionado' },
    short: { en: 'Sized to your home, installed by the book.', es: 'Del tamaño correcto para su casa, instalado según norma.' },
    intro: {
      en: 'A new system is only as good as its sizing and its install. We measure the home and check the existing ducts before choosing a size, and install to the manufacturer\'s spec: nitrogen-purged brazing, a deep vacuum to under 500 microns, and charge verified by superheat or subcooling.',
      es: 'Un equipo nuevo es tan bueno como su dimensionamiento y su instalación. Medimos la casa y revisamos los ductos existentes antes de elegir el tamaño, e instalamos según el fabricante: soldadura con purga de nitrógeno, vacío profundo por debajo de 500 micrones y carga verificada por sobrecalentamiento o subenfriamiento.',
    },
    work: {
      en: ['Equipment sized to the home and the ducts, not copied from the old nameplate', 'High-efficiency SEER2 split systems and packaged units', 'A2L-ready installs for R-454B and R-32 equipment', 'New line sets, pads, raised stands and hurricane straps', 'Removal of the old system with EPA 608 refrigerant recovery'],
      es: ['Equipo dimensionado según la casa y los ductos, no copiado de la placa vieja', 'Sistemas divididos y paquetes de alta eficiencia SEER2', 'Instalaciones preparadas para refrigerantes A2L (R-454B y R-32)', 'Tuberías nuevas, bases, soportes elevados y anclajes contra huracanes', 'Retiro del equipo viejo con recuperación de refrigerante según EPA 608'],
    },
    signs: {
      en: ['System is 12–15+ years old and needs a major repair', 'Uses R-22 refrigerant', 'Humidity stays high even when the house is cool', 'Energy bills climbing year over year'],
      es: ['El equipo tiene 12–15+ años y necesita una reparación grande', 'Usa refrigerante R-22', 'La humedad sigue alta aunque la casa esté fresca', 'Las facturas de energía suben cada año'],
    },
    faq: [
      { q: { en: 'Is a bigger unit better for Charleston summers?', es: '¿Un equipo más grande es mejor para el verano de Charleston?' }, a: { en: 'No. An oversized unit cools the air fast and shuts off before it removes moisture, so the house feels cold and clammy. Correct sizing is what controls humidity.', es: 'No. Un equipo sobredimensionado enfría rápido y se apaga antes de quitar la humedad; la casa se siente fría y pegajosa. El tamaño correcto es lo que controla la humedad.' } },
      { q: { en: 'How long does a replacement take?', es: '¿Cuánto tarda un reemplazo?' }, a: { en: 'A like-for-like split system replacement is usually a one-day job. Duct changes or relocating equipment can add a day.', es: 'Un reemplazo equivalente de sistema dividido suele hacerse en un día. Cambios de ductos o reubicar equipos pueden sumar un día.' } },
    ],
  },
  {
    slug: 'heat-pumps', from: 'diagnostic', group: 'residential', image: 'bh-svc-heat-pumps',
    title: { en: 'Heat Pumps', es: 'Bombas de calor' },
    short: { en: 'One system for our long summers and short winters.', es: 'Un solo sistema para veranos largos e inviernos cortos.' },
    intro: {
      en: 'In a climate like ours, a heat pump is the default choice: it cools all summer and heats efficiently through mild winters. We install and service conventional and variable-speed (inverter) heat pumps, including defrost-board, reversing-valve and auxiliary heat-strip repairs.',
      es: 'En un clima como el nuestro, la bomba de calor es la opción natural: enfría todo el verano y calienta con eficiencia en inviernos suaves. Instalamos y damos servicio a bombas de calor convencionales y de velocidad variable (inverter), incluidas reparaciones de tarjeta de descongelamiento, válvula inversora y resistencias auxiliares.',
    },
    work: {
      en: ['Heat pump installation and replacement (SEER2 / HSPF2 rated)', 'Variable-speed inverter systems for humidity control', 'Reversing valve, defrost control and sensor repairs', 'Auxiliary heat strip testing and sequencing', 'Seasonal heat pump tune-ups'],
      es: ['Instalación y reemplazo de bombas de calor (SEER2 / HSPF2)', 'Sistemas inverter de velocidad variable para control de humedad', 'Reparación de válvula inversora, control de descongelamiento y sensores', 'Prueba y secuencia de resistencias auxiliares', 'Mantenimiento de temporada para bombas de calor'],
    },
    signs: {
      en: ['Blows cool air in heat mode', 'Outdoor unit iced over for hours', '"Aux heat" or "emergency heat" running constantly', 'Loud whoosh that never stops (stuck reversing valve)'],
      es: ['Sopla aire frío en modo calefacción', 'Unidad exterior congelada durante horas', '"Aux heat" o "emergency heat" encendido todo el tiempo', 'Un silbido fuerte que no para (válvula inversora trabada)'],
    },
    faq: [
      { q: { en: 'Is some frost on the outdoor unit in winter normal?', es: '¿Es normal algo de escarcha en invierno?' }, a: { en: 'Yes. A light frost that clears every 30–90 minutes during a defrost cycle is normal. A solid block of ice is not.', es: 'Sí. Una escarcha ligera que desaparece cada 30–90 minutos con el ciclo de descongelamiento es normal. Un bloque de hielo, no.' } },
      { q: { en: 'Will a heat pump keep up on a cold January night?', es: '¿Una bomba de calor rinde en una noche fría de enero?' }, a: { en: 'Here, almost always. Correctly sized heat pumps handle our design temperatures, with auxiliary heat strips covering the rare cold snap.', es: 'Aquí, casi siempre. Una bomba bien dimensionada cubre nuestras temperaturas de diseño, con resistencias auxiliares para las pocas olas de frío.' } },
    ],
  },
  {
    slug: 'mini-splits', from: 'diagnostic', group: 'residential', image: 'bh-svc-mini-splits',
    title: { en: 'Ductless Mini-Splits', es: 'Mini-splits sin ductos' },
    short: { en: 'For porches, bonus rooms and houses that were never ducted.', es: 'Para porches cerrados, cuartos extra y casas sin ductos.' },
    intro: {
      en: 'Ductless mini-splits are the cleanest answer for additions, garages, bonus rooms and historic homes where running ductwork would mean cutting into plaster. We design single- and multi-zone systems, place the heads where airflow actually reaches you, and route condensate properly.',
      es: 'Los mini-splits sin ductos son la solución más limpia para ampliaciones, garajes, cuartos extra y casas históricas donde instalar ductos implicaría romper yeso. Diseñamos sistemas de una o varias zonas, ubicamos los equipos interiores donde el aire realmente llega y trazamos bien el drenaje.',
    },
    work: {
      en: ['Single- and multi-zone design and installation', 'Wall, ceiling-cassette and concealed-duct heads', 'Line-set covers and clean exterior routing', 'Deep cleaning of indoor heads (blower wheel and coil)', 'Error-code diagnosis and control board replacement'],
      es: ['Diseño e instalación de una o varias zonas', 'Equipos de pared, casete de techo y ducto oculto', 'Cubiertas de tubería y trazado exterior limpio', 'Limpieza profunda de equipos interiores (turbina y serpentín)', 'Diagnóstico de códigos de error y cambio de tarjetas electrónicas'],
    },
    signs: {
      en: ['One room never matches the rest of the house', 'Musty smell from an indoor head', 'Flashing error code on the indoor unit', 'Water dripping down the wall below the head'],
      es: ['Una habitación nunca está como el resto de la casa', 'Olor a humedad en el equipo interior', 'Código de error parpadeando', 'Agua escurriendo por la pared bajo el equipo'],
    },
    faq: [
      { q: { en: 'Why does my mini-split smell musty?', es: '¿Por qué mi mini-split huele a humedad?' }, a: { en: 'Moisture and dust collect on the blower wheel. A filter rinse does not reach it; a full coil-and-wheel cleaning does.', es: 'La humedad y el polvo se acumulan en la turbina. Lavar el filtro no llega ahí; una limpieza completa de serpentín y turbina sí.' } },
      { q: { en: 'Can one outdoor unit run several rooms?', es: '¿Una unidad exterior puede atender varias habitaciones?' }, a: { en: 'Yes, multi-zone condensers run two to five or more heads. Sometimes two smaller systems are better; we size it either way and show you why.', es: 'Sí, los condensadores multizona alimentan de dos a cinco o más equipos interiores. A veces dos sistemas pequeños son mejores; lo calculamos y le explicamos por qué.' } },
    ],
  },
  {
    slug: 'ductwork', from: 'diagnostic', group: 'residential', image: 'bh-svc-ductwork',
    title: { en: 'Ductwork', es: 'Ductos' },
    short: { en: 'Sealed, sized and tested — where comfort is won or lost.', es: 'Sellados, dimensionados y probados: ahí se gana o se pierde el confort.' },
    intro: {
      en: 'In a vented Lowcountry attic, a leaky return pulls in air that is hot and wet. We measure static pressure, find disconnected or crushed runs, seal with mastic, and redesign undersized returns so the system can breathe.',
      es: 'En un ático ventilado del Lowcountry, un retorno con fugas aspira aire caliente y húmedo. Medimos la presión estática, encontramos tramos sueltos o aplastados, sellamos con mástique y rediseñamos retornos subdimensionados para que el sistema respire.',
    },
    work: {
      en: ['Duct cleaning', 'Static pressure and airflow testing', 'Duct sealing with mastic, and insulation repair', 'Return-air redesign and added returns', 'Full duct replacement sized to the system', 'Crawlspace and attic duct inspections with photos'],
      es: ['Limpieza de ductos', 'Prueba de presión estática y flujo de aire', 'Sellado de ductos con mástique y reparación de aislamiento', 'Rediseño y adición de retornos', 'Reemplazo completo de ductos del tamaño adecuado al sistema', 'Inspección de ductos en ático y crawlspace con fotos'],
    },
    signs: {
      en: ['Rooms far from the air handler are always warm', 'Whistling grilles or doors that slam when the system starts', 'Dust collecting quickly after cleaning', 'Sweating ducts or stained ceiling drywall'],
      es: ['Las habitaciones lejanas siempre están calientes', 'Rejillas que silban o puertas que se cierran solas al arrancar', 'Polvo que vuelve rápido tras limpiar', 'Ductos que sudan o manchas en el techo'],
    },
    faq: [
      { q: { en: 'Will sealing ducts lower my bill?', es: '¿Sellar los ductos baja mi factura?' }, a: { en: 'Usually, and it often fixes comfort and humidity problems first. We test before and after so you can see the difference instead of taking our word for it.', es: 'Normalmente sí, y suele resolver primero problemas de confort y humedad. Medimos antes y después para que vea la diferencia.' } },
      { q: { en: 'Do you clean ducts?', es: '¿Limpian ductos?' }, a: { en: 'Yes. We clean ducts, and we also seal, repair and replace them. If a run is crushed or water-damaged, we will recommend replacing it instead of cleaning it.', es: 'Sí. Limpiamos ductos y también los sellamos, reparamos y reemplazamos. Si un tramo está aplastado o dañado por agua, le recomendaremos cambiarlo en vez de limpiarlo.' } },
    ],
  },
  {
    slug: 'smart-thermostats', from: 'diagnostic', group: 'residential', image: 'bh-svc-smart-thermostats',
    title: { en: 'Smart Thermostats', es: 'Termostatos inteligentes' },
    short: { en: 'Set up for humidity, not just temperature.', es: 'Configurados para la humedad, no solo la temperatura.' },
    intro: {
      en: 'A smart thermostat is only as smart as its wiring and settings. We install C-wire-correct, configure heat pump staging and auxiliary heat lockouts, and set humidity targets so the system dehumidifies on muggy nights.',
      es: 'Un termostato inteligente es tan inteligente como su cableado y su configuración. Instalamos con el cable C correcto, configuramos etapas de la bomba de calor y bloqueos de calor auxiliar, y fijamos metas de humedad para que el sistema deshumidifique en noches pesadas.',
    },
    work: {
      en: ['Installation and wiring (including C-wire adapters)', 'Heat pump and multi-stage configuration', 'Humidity and overcooling-to-dehumidify setup', 'Remote alerts for vacation and rental homes', 'Zoning panel integration'],
      es: ['Instalación y cableado (incluidos adaptadores de cable C)', 'Configuración para bomba de calor y multietapa', 'Ajustes de humedad y sobreenfriamiento para deshumidificar', 'Alertas remotas para casas de vacaciones y alquiler', 'Integración con paneles de zonificación'],
    },
    signs: {
      en: ['Thermostat reboots or loses Wi-Fi', 'Aux heat runs when it should not', 'Short cycling after a DIY install', 'House feels damp at the setpoint'],
      es: ['El termostato se reinicia o pierde Wi-Fi', 'El calor auxiliar se activa sin motivo', 'Ciclos cortos tras una instalación casera', 'La casa se siente húmeda a la temperatura fijada'],
    },
    faq: [
      { q: { en: 'Which brand do you recommend?', es: '¿Qué marca recomiendan?' }, a: { en: 'The one that supports your equipment. Communicating inverter systems often need the manufacturer\'s own control; conventional systems have more options.', es: 'La que sea compatible con su equipo. Los sistemas inverter comunicantes suelen requerir el control del fabricante; los convencionales tienen más opciones.' } },
      { q: { en: 'Can I control humidity with it?', es: '¿Puedo controlar la humedad con él?' }, a: { en: 'Many models can slow the blower or over-cool slightly to pull moisture. If a home stays above 55–60% indoors, the cause is often sizing, airflow or duct leaks, which we can test.', es: 'Muchos modelos reducen el ventilador o sobreenfrían un poco para quitar humedad. Si la casa se mantiene por encima de 55–60 %, la causa suele ser el tamaño del equipo, el flujo de aire o fugas en los ductos, y eso lo podemos medir.' } },
    ],
  },
  {
    slug: 'water-heaters', from: 'diagnostic', group: 'water', image: 'bh-svc-water-heaters',
    title: { en: 'Water Heaters', es: 'Calentadores de agua' },
    short: { en: 'Electric tank, heat pump and gas tankless water heaters.', es: 'Eléctricos de tanque, con bomba de calor y tankless a gas.' },
    intro: {
      en: 'We install, repair and maintain electric tank water heaters, heat pump water heaters and gas tankless units. Most early tank failures come from sediment and a spent sacrificial anode, and both are cheap to prevent.',
      es: 'Instalamos, reparamos y damos mantenimiento a calentadores eléctricos de tanque, calentadores con bomba de calor y unidades tankless a gas. La mayoría de las fallas tempranas vienen de sedimentos y de un ánodo de sacrificio agotado, y prevenir ambos es barato.',
    },
    work: {
      en: ['Electric tank, heat pump and gas tankless installation', 'Sediment flush and drain valve replacement', 'Sacrificial anode rod inspection and replacement', 'Heating element and thermostat replacement (electric)', 'Tankless descaling, isolation valve kits, and T&P valve and expansion tank service'],
      es: ['Instalación de calentadores eléctricos de tanque, con bomba de calor y tankless a gas', 'Lavado de sedimentos y cambio de válvula de drenaje', 'Inspección y cambio del ánodo de sacrificio', 'Cambio de resistencias y termostatos (eléctricos)', 'Descalcificación de tankless, kits de válvulas de aislamiento, servicio de válvula T&P y tanque de expansión'],
    },
    signs: {
      en: ['Rumbling or popping from the tank (sediment)', 'Rusty or rotten-egg-smelling hot water', 'Hot water runs out faster than it used to', 'Any water around the base of the tank'],
      es: ['Ruidos o chasquidos en el tanque (sedimento)', 'Agua caliente oxidada o con olor a huevo podrido', 'El agua caliente se acaba más rápido que antes', 'Cualquier agua alrededor de la base del tanque'],
    },
    faq: [
      { q: { en: 'How often should a tank be flushed?', es: '¿Cada cuánto se debe lavar el tanque?' }, a: { en: 'Once a year for most homes; more often on well water. Tankless units need descaling on a similar schedule.', es: 'Una vez al año en la mayoría de las casas; más seguido con agua de pozo. Los tankless necesitan descalcificación con frecuencia similar.' } },
      { q: { en: 'Is a heat pump water heater worth it here?', es: '¿Vale la pena un calentador con bomba de calor aquí?' }, a: { en: 'In a garage in our climate, often yes: it uses far less electricity than a standard electric tank and dehumidifies the space as a side effect.', es: 'En un garaje y con nuestro clima, a menudo sí: usa mucha menos electricidad que un tanque eléctrico estándar y además deshumidifica el espacio.' } },
    ],
  },
  {
    slug: 'small-business-hvac', group: 'commercial', image: 'bh-svc-small-business', from: 'smallBusinessDiagnostic',
    title: { en: 'Small Business HVAC: Diagnostics & Repair', es: 'Climatización para pequeños negocios: diagnóstico y reparación' },
    short: { en: 'Shops, offices and restaurants: we find the fault and fix it.', es: 'Tiendas, oficinas y restaurantes: encontramos la falla y la reparamos.' },
    intro: {
      en: 'We focus on homes, but we also keep small businesses comfortable. For shops, offices, salons and restaurants we diagnose and repair split systems, mini-splits and light-commercial units, with a written price before any work.',
      es: 'Nos enfocamos en hogares, pero también mantenemos cómodos a los pequeños negocios. Para tiendas, oficinas, salones y restaurantes diagnosticamos y reparamos sistemas divididos, mini-splits y unidades comerciales ligeras, con un precio por escrito antes de empezar.',
    },
    work: {
      en: ['Diagnostic visits with written findings', 'Split-system and mini-split repair', 'Capacitor, contactor, motor and control repairs', 'Refrigerant leak search and recharge', 'Condensate and drain-line clearing'],
      es: ['Visitas de diagnóstico con hallazgos por escrito', 'Reparación de sistemas divididos y mini-splits', 'Reparación de capacitores, contactores, motores y controles', 'Búsqueda de fugas y recarga de refrigerante', 'Destape de líneas de condensado y drenaje'],
    },
    signs: {
      en: ['Customers or staff complaining it is too hot', 'Unit short cycling or tripping breakers', 'Water dripping from an indoor unit', 'Loud or new noises from the outdoor unit'],
      es: ['Clientes o empleados se quejan del calor', 'La unidad hace ciclos cortos o dispara breakers', 'Gotea agua de una unidad interior', 'Ruidos fuertes o nuevos en la unidad exterior'],
    },
    faq: [
      { q: { en: 'Do you offer commercial maintenance contracts?', es: '¿Ofrecen contratos de mantenimiento comercial?' }, a: { en: 'Our focus is residential maintenance. For small businesses we provide diagnostics and repairs on request.', es: 'Nuestro enfoque es el mantenimiento residencial. Para pequeños negocios ofrecemos diagnóstico y reparación cuando lo necesite.' } },
      { q: { en: 'Can you come before we open?', es: '¿Pueden venir antes de abrir?' }, a: { en: 'Yes, early-morning visits can be scheduled, and emergency service is available 24/7.', es: 'Sí, se pueden agendar visitas temprano y el servicio de emergencia funciona 24/7.' } },
    ],
  },
  {
    slug: 'maintenance-plans', from: 'plan', group: 'care', image: 'bh-svc-maintenance-plans',
    title: { en: 'Maintenance Plans', es: 'Planes de mantenimiento' },
    short: { en: 'Two visits a year, before the season, not during it.', es: 'Dos visitas al año, antes de la temporada, no durante.' },
    intro: {
      en: 'Preventive maintenance is the quiet part of the job. Spring visits prepare cooling, fall visits prepare heating, and every visit ends with readings written down, so you can see a part weakening before it fails in August.',
      es: 'El mantenimiento preventivo es la parte silenciosa del trabajo. La visita de primavera prepara el enfriamiento, la de otoño la calefacción, y cada visita termina con lecturas por escrito para que vea una pieza debilitándose antes de que falle en agosto.',
    },
    work: {
      en: ['Coil rinse and condenser cleaning', 'Capacitor µF and contactor checks', 'Refrigerant pressures, superheat and subcooling', 'Condensate line flush and float switch test', 'Water heater flush and anode check (Plus plan)'],
      es: ['Enjuague de serpentín y limpieza del condensador', 'Medición de capacitor (µF) y revisión de contactor', 'Presiones de refrigerante, sobrecalentamiento y subenfriamiento', 'Limpieza de línea de condensado y prueba del flotador', 'Lavado del calentador y revisión de ánodo (plan Plus)'],
    },
    signs: {
      en: ['No service in the last 12 months', 'Equipment over 5 years old', 'Coastal home with salt exposure', 'Rental or second home that needs records'],
      es: ['Sin servicio en los últimos 12 meses', 'Equipo con más de 5 años', 'Casa costera expuesta a la sal', 'Alquiler o segunda vivienda que necesita registros'],
    },
    faq: [
      { q: { en: 'What does a plan cost?', es: '¿Cuánto cuesta un plan?' }, a: { en: 'Harbor Care is {plan}/month for one system ({planYr} if you pay yearly); Harbor Care Plus, which adds your water heater, is {plus}/month. Each additional system is +{extra}/month.', es: 'Harbor Care cuesta {plan}/mes por un sistema ({planYr} si paga el año); Harbor Care Plus, que agrega su calentador, cuesta {plus}/mes. Cada sistema adicional suma {extra}/mes.' } },
      { q: { en: 'What else do members get?', es: '¿Qué más reciben los miembros?' }, a: { en: 'No diagnostic fee, {r}% off repairs, {n}% off every emergency and after-hours call, and priority scheduling, on top of their two yearly tune-ups.', es: 'Diagnóstico sin costo, {r}% de descuento en reparaciones, {n}% en cada emergencia y servicio fuera de horario, y prioridad en la agenda, además de sus dos revisiones anuales.' } },
    ],
  },
  {
    slug: 'emergency-hvac', from: 'emergency', group: 'care', image: 'bh-svc-emergency',
    title: { en: '24/7 Emergency Service', es: 'Servicio de emergencia 24/7' },
    short: { en: 'Nights, weekends, storms.', es: 'Noches, fines de semana, tormentas.' },
    intro: {
      en: 'When cooling fails in an August heat wave, or a water heater starts leaking at midnight, our on-call team answers around the clock, every day of the year.',
      es: 'Cuando el aire falla en una ola de calor de agosto o un calentador empieza a gotear a medianoche, nuestro equipo de guardia responde a toda hora, todos los días del año.',
    },
    work: {
      en: ['No-cool and no-heat calls', 'Leaking water heaters', 'Electrical failures at the condenser or air handler', 'Overflowing condensate pans', 'Storm-damaged outdoor equipment'],
      es: ['Llamadas por falta de frío o calor', 'Calentadores con fugas', 'Fallas eléctricas en el condensador o la manejadora', 'Bandejas de condensado desbordadas', 'Equipos exteriores dañados por tormenta'],
    },
    signs: {
      en: ['Indoor temperature climbing with elderly, infants or pets at home', 'Burning smell from vents or equipment', 'Water spreading from the air handler or water heater', 'Breaker trips again after reset'],
      es: ['Temperatura subiendo con adultos mayores, bebés o mascotas en casa', 'Olor a quemado en rejillas o equipos', 'Agua extendiéndose desde la manejadora o el calentador', 'El breaker se vuelve a disparar tras reiniciarlo'],
    },
    faq: [
      { q: { en: 'What should I do while I wait?', es: '¿Qué hago mientras espero?' }, a: { en: 'If you smell burning or see ice, turn the system off at the thermostat. If a water heater is leaking, close the cold-water valve on top and switch off its breaker; for a gas tankless unit, close its gas valve too.', es: 'Si huele a quemado o ve hielo, apague el sistema en el termostato. Si un calentador gotea, cierre la válvula de agua fría de arriba y apague su breaker; si es tankless a gas, cierre también su válvula de gas.' } },
      { q: { en: 'Is after-hours service priced differently?', es: '¿El servicio fuera de horario tiene otro precio?' }, a: { en: 'After-hours and holiday visits start at {emerg}. Maintenance plan members save {n}%.', es: 'Las visitas fuera de horario y en feriados empiezan en {emerg}. Los miembros de un plan ahorran {n}%.' } },
    ],
  },
];

/** Price placeholders ({diag}, {plan}, …) are filled from src/config/business.ts. */
const vars = priceVars('en');
const deep = <T,>(v: T): T => (typeof v === 'string' ? (fill(v, vars) as T) : Array.isArray(v) ? (v.map(deep) as T) : v && typeof v === 'object' ? (Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) as T) : v);
export const services: Service[] = raw.map(deep);

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug)!;
