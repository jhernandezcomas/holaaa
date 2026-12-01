/**
 * Optional ambient sound, synthesised with Web Audio (no audio files to download).
 * Waves: filtered brown noise with a slow swell. Compressor: low 60/120 Hz hum.
 * Rain: high-passed white noise, only in the storm scene. Off by default.
 */
export class Ambience {
  private ctx?: AudioContext;
  private master?: GainNode;
  private waves?: GainNode; private hum?: GainNode; private rain?: GainNode;
  on = false;
  private scene = 0;
  private noise(ctx: AudioContext, brown: boolean) {
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true; src.start();
    return src;
  }
  private build() {
    const ctx = (this.ctx = new AudioContext());
    this.master = ctx.createGain(); this.master.gain.value = 0; this.master.connect(ctx.destination);
    // waves
    this.waves = ctx.createGain(); this.waves.gain.value = 0.5;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
    const swell = ctx.createGain(); swell.gain.value = 0.55;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoAmt = ctx.createGain(); lfoAmt.gain.value = 0.4;
    lfo.connect(lfoAmt).connect(swell.gain); lfo.start();
    this.noise(ctx, true).connect(lp).connect(swell).connect(this.waves).connect(this.master);
    // compressor hum
    this.hum = ctx.createGain(); this.hum.gain.value = 0;
    const hlp = ctx.createBiquadFilter(); hlp.type = 'lowpass'; hlp.frequency.value = 240;
    [60, 120, 180].forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = i ? 'sine' : 'sawtooth'; o.frequency.value = f;
      const g = ctx.createGain(); g.gain.value = [0.05, 0.035, 0.012][i];
      o.connect(g).connect(hlp); o.start();
    });
    hlp.connect(this.hum).connect(this.master);
    // rain
    this.rain = ctx.createGain(); this.rain.gain.value = 0;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1400;
    const rlp = ctx.createBiquadFilter(); rlp.type = 'lowpass'; rlp.frequency.value = 7000;
    this.noise(ctx, false).connect(hp).connect(rlp).connect(this.rain).connect(this.master);
  }
  toggle() {
    if (!this.ctx) this.build();
    this.on = !this.on;
    const t = this.ctx!.currentTime;
    if (this.on) this.ctx!.resume();
    this.master!.gain.cancelScheduledValues(t);
    this.master!.gain.setTargetAtTime(this.on ? 0.55 : 0, t, 0.6);
    this.mix(this.scene);
    return this.on;
  }
  mix(scene: number) {
    this.scene = scene;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const coast = [0, 8, 9].includes(scene);
    const machine = [1, 2, 4].includes(scene);
    this.waves!.gain.setTargetAtTime(coast ? 0.9 : scene === 5 ? 0.2 : 0.35, t, 1.2);
    this.hum!.gain.setTargetAtTime(machine ? 0.9 : scene === 3 ? 0.35 : 0.08, t, 1.2);
    this.rain!.gain.setTargetAtTime(scene === 5 ? 0.18 : 0, t, 0.8);
  }
}
