// Tiny chiptune sound effects generated with the Web Audio API.
// No audio files are needed; everything is synthesised on the fly.

export type SfxName =
  | 'jump'
  | 'wallJump'
  | 'dash'
  | 'spring'
  | 'stomp'
  | 'pop'
  | 'death'
  | 'collect'
  | 'crystal'
  | 'checkpoint'
  | 'flower'
  | 'break'
  | 'crush'
  | 'seek'
  | 'clear'
  | 'thorn';

export class Sfx {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensure(): AudioContext | null {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  unlock() {
    this.ensure();
  }

  setMuted(m: boolean) {
    this.muted = m;
  }

  isMuted() {
    return this.muted;
  }

  private tone(
    freq: number,
    dur: number,
    type: OscillatorType = 'square',
    vol = 0.07,
    slideTo?: number,
    delay = 0
  ) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    }
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  play(name: SfxName) {
    switch (name) {
      case 'jump':
        this.tone(330, 0.12, 'square', 0.05, 660);
        break;
      case 'wallJump':
        this.tone(260, 0.14, 'triangle', 0.08, 780);
        break;
      case 'dash':
        this.tone(880, 0.16, 'sawtooth', 0.04, 180);
        break;
      case 'spring':
        this.tone(220, 0.25, 'triangle', 0.09, 990);
        break;
      case 'stomp':
        this.tone(520, 0.08, 'square', 0.06, 260);
        break;
      case 'pop':
        this.tone(700, 0.1, 'sine', 0.08, 1400);
        break;
      case 'death':
        this.tone(480, 0.5, 'sawtooth', 0.06, 60);
        break;
      case 'collect':
        this.tone(988, 0.08, 'square', 0.05);
        this.tone(1319, 0.12, 'square', 0.05, undefined, 0.07);
        break;
      case 'crystal':
        this.tone(1175, 0.1, 'sine', 0.07);
        this.tone(1568, 0.16, 'sine', 0.06, undefined, 0.05);
        break;
      case 'checkpoint':
        this.tone(660, 0.12, 'triangle', 0.07);
        this.tone(880, 0.18, 'triangle', 0.07, undefined, 0.09);
        break;
      case 'flower':
        this.tone(523, 0.14, 'triangle', 0.08);
        this.tone(659, 0.14, 'triangle', 0.08, undefined, 0.1);
        this.tone(784, 0.22, 'triangle', 0.08, undefined, 0.2);
        break;
      case 'break':
        this.tone(160, 0.2, 'square', 0.08, 60);
        break;
      case 'crush':
        this.tone(90, 0.3, 'triangle', 0.14, 40);
        break;
      case 'seek':
        this.tone(200, 0.2, 'sawtooth', 0.04, 500);
        break;
      case 'clear':
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.08, undefined, i * 0.12));
        break;
      case 'thorn':
        this.tone(640, 0.06, 'square', 0.03, 300);
        break;
    }
  }
}
