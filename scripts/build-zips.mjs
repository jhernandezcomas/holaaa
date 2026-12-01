// Builds public/data/zips.json: ZIP centroids within 170 mi of Charleston (for the coverage checker).
// Source: `zipcodes` npm package (US ZIP centroid dataset).
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const zipcodes = createRequire(import.meta.url)('zipcodes');
const C = [32.7765, -79.9311];
const hav = (a, b) => {
  const r = (d) => (d * Math.PI) / 180, R = 3958.8;
  const dl = r(b[0] - a[0]), dn = r(b[1] - a[1]);
  return 2 * R * Math.asin(Math.sqrt(Math.sin(dl / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dn / 2) ** 2));
};
const out = {};
for (const z of Object.values(zipcodes.codes)) {
  if (z.country !== 'US' || !z.latitude) continue;
  const d = hav(C, [z.latitude, z.longitude]);
  if (d <= 170) out[z.zip] = [Math.round(d * 10) / 10, z.city, z.state];
}
writeFileSync(new URL('../public/data/zips.json', import.meta.url), JSON.stringify(out));
const inside = Object.values(out).filter((v) => v[0] <= 100).length;
console.log('zips.json', Object.keys(out).length, 'zips,', inside, 'inside 100 mi');
