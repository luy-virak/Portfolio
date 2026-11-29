/**
 * Zero-dependency Web Audio API procedural sound synthesizer for Virak's World.
 * Generates warm, tactile miniature-diorama SFX:
 *  - Soft grass/earth footsteps (alternating pitch)
 *  - Springy jump & soft grass landing
 *  - Crisp wooden/parchment UI & world click
 *  - Playful puppy yip when interacting with the island dog
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastClickAt = 0;
  private lastStepAt = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.35);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.85;
      }
      this.noiseBuffer = buffer;
    }

    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  /**
   * Tactile wooden/parchment click sound for buttons, links, and 3D interactions.
   */
  public playClick(): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastClickAt < 45) return;
    this.lastClickAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;

    // Warm woody pop body
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, t);
    osc.frequency.exponentialRampToValueAtTime(230, t + 0.034);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.13, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.04);

    // Subtle crisp paper transient
    const snapOsc = ctx.createOscillator();
    const snapGain = ctx.createGain();
    snapOsc.type = 'sine';
    snapOsc.frequency.setValueAtTime(1420, t);
    snapOsc.frequency.exponentialRampToValueAtTime(580, t + 0.014);

    snapGain.gain.setValueAtTime(0.045, t);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.016);

    snapOsc.connect(snapGain);
    snapGain.connect(ctx.destination);
    snapOsc.start(t);
    snapOsc.stop(t + 0.018);
  }

  /**
   * Soft grass + earth footstep synced to the explorer's stride cycle.
   */
  public playFootstep(stepCount = 0): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastStepAt < 150) return;
    this.lastStepAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const t = ctx.currentTime;
    const stridePitch = (stepCount % 2 === 0 ? 0.95 : 1.06) + (Math.random() - 0.5) * 0.05;

    // Low earth step thud
    const osc = ctx.createOscillator();
    const thudGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(130 * stridePitch, t);
    osc.frequency.exponentialRampToValueAtTime(48 * stridePitch, t + 0.065);

    thudGain.gain.setValueAtTime(0.001, t);
    thudGain.gain.linearRampToValueAtTime(0.095, t + 0.006);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);

    osc.connect(thudGain);
    thudGain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.075);

    // Soft grass rustle
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1250 * stridePitch, t);
      filter.Q.setValueAtTime(1.5, t);

      const grassGain = ctx.createGain();
      grassGain.gain.setValueAtTime(0.001, t);
      grassGain.gain.linearRampToValueAtTime(0.05, t + 0.008);
      grassGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

      noise.connect(filter);
      filter.connect(grassGain);
      grassGain.connect(ctx.destination);
      noise.start(t, Math.random() * 0.15, 0.06);
    }
  }

  /**
   * Cheerful springy jump whoosh when the character leaps.
   */
  public playJump(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(185, t);
    osc.frequency.exponentialRampToValueAtTime(455, t + 0.14);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.13, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.155);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.16);

    if (this.noiseBuffer) {
      const puff = ctx.createBufferSource();
      puff.buffer = this.noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(850, t);
      bp.frequency.exponentialRampToValueAtTime(1650, t + 0.09);
      bp.Q.setValueAtTime(1.8, t);

      const puffGain = ctx.createGain();
      puffGain.gain.setValueAtTime(0.04, t);
      puffGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);

      puff.connect(bp);
      bp.connect(puffGain);
      puffGain.connect(ctx.destination);
      puff.start(t, 0, 0.1);
    }
  }

  /**
   * Gentle grass landing thump after a jump.
   */
  public playLand(): void {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(105, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.08);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  /**
   * Cute friendly puppy yip when the player pets/clicks the island dog.
   */
  public playPuppyYip(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(780, t + 0.045);
    osc.frequency.exponentialRampToValueAtTime(460, t + 0.11);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.115);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.12);
  }
}

export const soundService = new SoundEngine();
