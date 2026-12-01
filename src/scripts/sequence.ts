/**
 * Canvas image-sequence scrubber (Apple product-page technique).
 * Loads key frames first (every 10th) so the film is scrubbable almost immediately,
 * then streams the rest in the background. Draws the nearest loaded frame, cover-fit.
 */
export class Sequence {
  private imgs: (HTMLImageElement | null)[];
  private ctx: CanvasRenderingContext2D;
  private last = -1;
  private progress = 0;
  private base: string;
  constructor(private canvas: HTMLCanvasElement, name: string, private count: number) {
    const mobile = matchMedia('(max-width: 720px) and (orientation: portrait)').matches;
    // Resolve from this module's URL (…/_astro/x.js → site root) so the site works under any base path.
    const root = import.meta.url.replace(/_astro\/[^/]*$/, '');
    this.base = `${root}seq/${name}/${mobile ? 'mobile' : 'desktop'}/`;
    this.imgs = new Array(count).fill(null);
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.resize();
    addEventListener('resize', () => { this.resize(); this.draw(true); });
  }
  private url(i: number) { return `${this.base}${String(i).padStart(4, '0')}.webp`; }
  private load(i: number) {
    return new Promise<void>((res) => {
      if (this.imgs[i]) return res();
      const img = new Image();
      img.decoding = 'async';
      img.src = this.url(i);
      const done = () => { this.imgs[i] = img; res(); };
      img.decode().then(done, () => (img.complete && img.naturalWidth ? done() : res()));
    });
  }
  /** Key frames first; resolves when they are in. Reports 0..1 progress. */
  async preloadKeys(onProgress: (p: number) => void) {
    const keys = Array.from({ length: Math.ceil(this.count / 10) }, (_, k) => k * 10);
    if (keys[keys.length - 1] !== this.count - 1) keys.push(this.count - 1);
    let n = 0;
    await Promise.all(keys.map((i) => this.load(i).then(() => onProgress(++n / keys.length))));
    this.draw(true);
  }
  /** Remaining frames, a few at a time, without blocking the main thread. */
  async streamRest() {
    const rest = Array.from({ length: this.count }, (_, i) => i).filter((i) => !this.imgs[i]);
    const conn = (navigator as any).connection;
    const lanes = conn?.saveData ? 2 : 6;
    let cursor = 0;
    await Promise.all(Array.from({ length: lanes }, async () => {
      while (cursor < rest.length) { const i = rest[cursor++]; await this.load(i); }
    }));
  }
  resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(this.canvas.clientWidth * dpr), h = Math.round(this.canvas.clientHeight * dpr);
    if (w && h && (this.canvas.width !== w || this.canvas.height !== h)) { this.canvas.width = w; this.canvas.height = h; }
  }
  set(p: number) { this.progress = p; this.draw(); }
  private nearest(i: number) {
    if (this.imgs[i]) return this.imgs[i];
    for (let d = 1; d < this.count; d++) {
      if (this.imgs[i - d]) return this.imgs[i - d];
      if (this.imgs[i + d]) return this.imgs[i + d];
    }
    return null;
  }
  draw(force = false) {
    const i = Math.round(this.progress * (this.count - 1));
    const img = this.nearest(i);
    if (!img) return;
    const key = this.imgs[i] ? i : -2 - i;
    if (!force && key === this.last) return;
    this.last = key;
    const { width: cw, height: ch } = this.canvas;
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    this.ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  }
}
