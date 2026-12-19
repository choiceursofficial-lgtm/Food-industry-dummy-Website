// Subtle procedural Web Audio ambient soundscape for the conveyor & washdown journey
export class IndustrialAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private noiseGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private running = false;

  public start(): boolean {
    if (this.running) return true;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.0;
      master.connect(ctx.destination);

      // Gentle low industrial motor hum
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = 54;
      const oscGain = ctx.createGain();
      oscGain.gain.value = 0.14;
      osc.connect(oscGain);
      oscGain.connect(master);
      osc.start();

      // Filtered white noise for air/washdown mist shimmer
      const bufSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.9;

      const nGain = ctx.createGain();
      nGain.gain.value = 0.025;

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(master);
      noise.start();

      this.ctx = ctx;
      this.masterGain = master;
      this.droneOsc = osc;
      this.droneGain = oscGain;
      this.noiseGain = nGain;
      this.filter = filter;
      this.running = true;
      master.gain.setTargetAtTime(0.28, ctx.currentTime, 0.35);
      return true;
    } catch {
      return false;
    }
  }

  public updateProgress(progress: number): void {
    if (!this.running || !this.ctx || !this.droneOsc || !this.noiseGain || !this.filter || !this.droneGain) return;
    const t = this.ctx.currentTime;
    // Slightly brighten washdown noise during scene 4 (0.50-0.66)
    const wash = Math.max(0, 1 - Math.abs(progress - 0.58) / 0.14);
    // Slightly deeper conveyor hum during scenes 3-6
    const motion = Math.max(0, Math.min(1, (progress - 0.25) / 0.15));
    this.droneOsc.frequency.setTargetAtTime(48 + motion * 16, t, 0.2);
    this.droneGain.gain.setTargetAtTime(0.08 + motion * 0.12, t, 0.2);
    this.filter.frequency.setTargetAtTime(320 + wash * 950, t, 0.2);
    this.noiseGain.gain.setTargetAtTime(0.015 + wash * 0.075, t, 0.2);
  }

  public stop(): void {
    if (!this.running) return;
    try {
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
      }
      const oldCtx = this.ctx;
      window.setTimeout(() => {
        oldCtx?.close().catch(() => {});
      }, 250);
    } catch {
      // ignore close errors
    }
    this.ctx = null;
    this.masterGain = null;
    this.droneOsc = null;
    this.droneGain = null;
    this.noiseGain = null;
    this.filter = null;
    this.running = false;
  }
}
