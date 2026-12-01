import chart from '../data/chart.json';
import { business } from '../config/business';
import { cities, type City } from '../data/cities';

const R = 3958.8;
const rad = (d: number) => (d * Math.PI) / 180;

/** Great-circle distance in statute miles. */
export function miles(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const dl = rad(b.lat - a.lat), dn = rad(b.lon - a.lon);
  return 2 * R * Math.asin(Math.sqrt(Math.sin(dl / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dn / 2) ** 2));
}

/** Project lon/lat into chart.json SVG units (same projection as scripts/build-chart.mjs). */
export function project(lon: number, lat: number): [number, number] {
  const { bounds: B, kx, scale } = chart;
  return [(lon - B.lonMin) * kx * scale, (B.latMax - lat) * scale];
}

export type CityWithDistance = City & { miles: number; x: number; y: number };

export const coveredCities: CityWithDistance[] = cities
  .map((c) => {
    const [x, y] = project(c.lon, c.lat);
    return { ...c, miles: Math.round(miles(business.geo, c)), x, y };
  })
  .filter((c) => c.miles <= business.serviceRadiusMiles)
  .sort((a, b) => a.miles - b.miles);

export const chartData = chart;
export const hq = (() => {
  const [x, y] = project(business.geo.lon, business.geo.lat);
  return { x, y, r100: business.serviceRadiusMiles / chart.milesPerUnit };
})();
