/**
 * "Air" layer: soft particle streams that drift across the film, like fog turning into moving air.
 * Intensity and warmth are set by the scenes; the canvas sleeps when intensity is ~0.
 */
type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; w: number };
export class Air {
  private ctx: CanvasRenderingContext2D;
  private ps: P[] = [];
  private t = 0;
  private raf = 0;
  private intensity = 0; private targetI = 0;
  private warmth = 0; private targetW = 0;
  private w = 0; private h = 0;
  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    const n = innerWidth < 720 ? 70 : 170;
    this.resize();
    for (let i = 0; i < n; i++) this.ps.push(this.spawn(true));
    addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.kick(); });
  }
  private resize() {
    this.w = this.canvas.width = innerWidth;
    this.h = this.canvas.height = innerHeight;
  }
  private spawn(anywhere = false): P {
    const max = 160 + Math.random() * 260;
    return { x: anywhere ? Math.random() * this.w : -40 - Math.random() * 200, y: this.h * (0.25 + Math.random() * 0.7), vx: 0, vy: 0, life: anywhere ? Math.random() * max : 0, max, w: 0.6 + Math.random() * 1.6 };
  }
  set(intensity: number, warmth = this.targetW) {
    this.targetI = Math.max(0, Math.min(1, intensity));
    this.targetW = Math.max(0, Math.min(1, warmth));
    this.kick();
  }
  private kick() { if (!this.raf && !document.hidden) this.raf = requestAnimationFrame(this.frame); }
  private frame = () => {
    this.raf = 0;
    this.intensity += (this.targetI - this.intensity) * 0.06;
    this.warmth += (this.targetW - this.warmth) * 0.05;
    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);
    if (this.intensity < 0.01 && this.targetI < 0.01) return;
    this.t += 0.004;
    const r = Math.round(150 + 80 * this.warmth), g = Math.round(200 - 30 * this.warmth), b = Math.round(225 - 120 * this.warmth);
    ctx.lineCap = 'round';
    for (const p of this.ps) {
      // gentle flow field: mostly inland (left → right), slow vertical meander
      const a = Math.sin(p.y * 0.004 + this.t * 3) * 0.6 + Math.cos(p.x * 0.003 - this.t * 2) * 0.4;
      p.vx += (1.4 + 1.6 * this.intensity - p.vx) * 0.05;
      p.vy += (a * 0.7 - p.vy) * 0.05;
      const ox = p.x, oy = p.y;
      p.x += p.vx; p.y += p.vy; p.life++;
      const k = Math.sin((p.life / p.max) * Math.PI);
      const alpha = k * 0.22 * this.intensity;
      if (alpha > 0.004) {
        ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.lineWidth = p.w;
        ctx.beginPath(); ctx.moveTo(ox - p.vx * 9, oy - p.vy * 9); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      if (p.life > p.max || p.x > w + 50) Object.assign(p, this.spawn());
    }
    this.kick();
  };
}
