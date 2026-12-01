/** Wind-driven rain for the storm scene. */
type D = { x: number; y: number; l: number; v: number };
export class Rain {
  private ctx: CanvasRenderingContext2D;
  private drops: D[] = [];
  private on = false; private raf = 0; private intensity = 0;
  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    const n = innerWidth < 720 ? 160 : 420;
    this.resize();
    for (let i = 0; i < n; i++) this.drops.push(this.drop(true));
    addEventListener('resize', () => this.resize());
  }
  private resize() {
    const r = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.max(1, r.width); this.canvas.height = Math.max(1, r.height);
  }
  private drop(any = false): D {
    return { x: Math.random() * this.canvas.width * 1.3, y: any ? Math.random() * this.canvas.height : -20, l: 10 + Math.random() * 22, v: 14 + Math.random() * 12 };
  }
  setIntensity(v: number) { this.intensity = Math.max(0, Math.min(1, v)); }
  play(on: boolean) { this.on = on; if (on && !this.raf) { this.resize(); this.raf = requestAnimationFrame(this.frame); } }
  private frame = () => {
    this.raf = 0;
    if (!this.on) return;
    const { ctx, canvas: c } = this;
    ctx.clearRect(0, 0, c.width, c.height);
    const n = Math.floor(this.drops.length * this.intensity);
    ctx.strokeStyle = 'rgba(200,220,235,0.32)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const d = this.drops[i];
      d.x -= d.v * 0.28; d.y += d.v;
      if (d.y > c.height || d.x < -40) Object.assign(d, this.drop());
      ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.28, d.y - d.l);
    }
    ctx.stroke();
    this.raf = requestAnimationFrame(this.frame);
  };
}
