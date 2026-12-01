// Exports dist/ as a self-contained, relative-path bundle (for hosting under any sub-path,
// e.g. a claude.ai Artifact). Usage: node scripts/export-artifact.mjs <outDir>
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, statSync, copyFileSync } from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const out = path.resolve(process.argv[2] || 'artifact-export');
const SKIP = new Set(['404.html', 'robots.txt', 'sitemap-index.xml', 'sitemap-0.xml']);
rmSync(out, { recursive: true, force: true });

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(path.join(d, f)).isDirectory() ? walk(path.join(d, f)) : [path.join(d, f)]));
const files = walk(dist).map((f) => path.relative(dist, f).split(path.sep).join('/')).filter((f) => !SKIP.has(f) && !f.endsWith('meta.json'));

const rel = (fromFile, abs) => {
  const [p, hash = ''] = abs.split('#');
  let target = p.replace(/^\//, '');
  if (target === '' || target.endsWith('/')) target += 'index.html';
  const r = path.posix.relative(path.posix.dirname(fromFile), target) || path.posix.basename(target);
  return r + (hash ? '#' + hash : '');
};
const isAbs = (u) => u.startsWith('/') && !u.startsWith('//');

for (const f of files) {
  // Hosts like claude.ai Artifacts reserve names starting with "_": publish _astro/ as assets/.
  const src = path.join(dist, f), dst = path.join(out, f.replace(/^_astro\//, 'assets/'));
  mkdirSync(path.dirname(dst), { recursive: true });
  if (!/\.(html|css|js)$/.test(f)) { copyFileSync(src, dst); continue; }
  let s = readFileSync(src, 'utf8');
  const cssUrls = (txt) => txt.replace(/url\((['"]?)(\/[^)'"]+)\1\)/g, (m, q, u) => (isAbs(u) ? `url(${q}${rel(f, u)}${q})` : m));
  if (f.endsWith('.html')) {
    s = s.replace(/\b(href|src|poster|action)="([^"]*)"/g, (m, a, u) => (isAbs(u) ? `${a}="${rel(f, u)}"` : m));
    s = s.replace(/\b(srcset|imagesrcset)="([^"]*)"/g, (m, a, v) =>
      `${a}="${v.split(',').map((part) => part.trim().replace(/^(\S+)/, (u) => (isAbs(u) ? rel(f, u) : u))).join(', ')}"`);
    s = s.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g, (m, a, css) => `<style${a}>${cssUrls(css)}</style>`);
    if (f === 'index.html') {
      // Main artifact page: the host supplies doctype/html/head/body, so keep only their contents
      // and restore the <html> attributes the scripts rely on.
      const attrs = s.match(/<html([^>]*)>/)?.[1] ?? '';
      const lang = attrs.match(/lang="([^"]+)"/)?.[1] ?? 'en';
      const home = /data-home/.test(attrs);
      s = s.replace(/<!doctype html>/i, '').replace(/<html[^>]*>/, '').replace(/<\/html>/, '')
        .replace(/<\/?head>/g, '').replace(/<body[^>]*>/, '').replace(/<\/body>/, '');
      s = s.replace(/<title>[^<]*<\/title>/, '<title>Blue Harbor Comfort</title>');
      const boot = `<script>(function(){var r=document.documentElement;r.lang=${JSON.stringify(lang)};r.classList.add('no-js');${home ? "r.setAttribute('data-home','true');" : ''}})();</script>`;
      s = boot + s;
    }
  } else if (f.endsWith('.css')) {
    s = cssUrls(s);
  } else {
    // Vite's modulepreload helper prefixes "/" — resolve against this module instead.
    s = s.replace(/return`\/`\+(\w)\}/g, 'return new URL(`../`+$1,import.meta.url).href}');
  }
  // only the directory segment (and its escaped form inside the module-root regex), never file names
  writeFileSync(dst, s.replaceAll('_astro/', 'assets/').replaceAll('_astro\\/', 'assets\\/'));
}
console.log(`exported ${files.length} files → ${out}`);
