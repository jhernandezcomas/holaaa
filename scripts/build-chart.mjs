// Builds src/data/chart.json: projected SVG paths for the nautical-chart service map.
// Source: us-atlas states-10m (US Census Bureau cartographic boundaries, public domain).
import { readFileSync, writeFileSync } from 'node:fs';
import { feature, mesh } from 'topojson-client';

const topo = JSON.parse(readFileSync(new URL('../node_modules/us-atlas/states-10m.json', import.meta.url)));
const KEEP = new Set(['13', '37', '45']); // GA, NC, SC
const B = { lonMin: -81.85, lonMax: -78.0, latMin: 31.2, latMax: 34.4 };
const lat0 = (B.latMin + B.latMax) / 2;
const kx = Math.cos((lat0 * Math.PI) / 180);
const W = 1000;
const scale = W / ((B.lonMax - B.lonMin) * kx);
const H = Math.round((B.latMax - B.latMin) * scale);
const P = ([lon, lat]) => [((lon - B.lonMin) * kx * scale), ((B.latMax - lat) * scale)];
const pad = 0.6;
const near = ([lon, lat]) => lon > B.lonMin - pad && lon < B.lonMax + pad && lat > B.latMin - pad && lat < B.latMax + pad;

function ringPath(ring) {
  if (!ring.some(near)) return '';
  let d = '', last = null;
  ring.forEach((pt, i) => {
    const [x, y] = P(pt).map((v) => Math.round(v * 10) / 10);
    if (last && last[0] === x && last[1] === y) return;
    d += (i === 0 ? 'M' : 'L') + x + ' ' + y;
    last = [x, y];
  });
  return d + 'Z';
}
const states = feature(topo, topo.objects.states).features.filter((f) => KEEP.has(f.id));
let land = '';
for (const f of states) {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poly of polys) for (const ring of poly) land += ringPath(ring);
}
const borders = mesh(topo, topo.objects.states, (a, b) => a !== b && (KEEP.has(a.id) || KEEP.has(b.id)));
let borderPath = '';
for (const line of borders.coordinates) {
  if (!line.some(near)) continue;
  borderPath += line.map((pt, i) => (i ? 'L' : 'M') + P(pt).map((v) => Math.round(v * 10) / 10).join(' ')).join('');
}
const out = {
  source: 'us-atlas states-10m (US Census Bureau)',
  width: W, height: H, bounds: B, lat0, kx, scale,
  milesPerUnit: 69.05 / scale,
  land, borders: borderPath,
};
writeFileSync(new URL('../src/data/chart.json', import.meta.url), JSON.stringify(out));
console.log('chart.json', W, H, (land.length / 1024).toFixed(1) + 'KB land');
