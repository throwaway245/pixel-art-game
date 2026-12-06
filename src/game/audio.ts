// Procedural chiptune sound effects generated with the Web Audio API.
// Expanded from Wonderpeak's Sfx engine for cave combat, mining, torches, and loot.

export type SfxName =
  | 'jump'
  | 'wallJump'
  | 'dash'
  | 'slash'
  | 'slashHeavy'
  | 'hit'
  | 'crit'
  | 'kill'
  | 'torchThrow'
  | 'torchStick'
  | 'mine'
  | 'oreBreak'
  | 'coin'
  | 'loot'
  | 'lootRare'
  | 'lootLegendary'
  | 'chest'
  | 'hurt'
  | 'heal'
  | 'levelUp'
  | 'skill'
  | 'stairs'
  | 'break'
  | 'crush'
  | 'spell'
  | 'death'
  | 'spring'
  | 'secret'
  | 'pot'
  | 'wallBreak'
  | 'shrine';

export class Sfx {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensure(): AudioContext | null {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
    vol = 0.06,
    slideTo?: number,
    delay = 0
  ) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    }
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private noise(dur: number, vol = 0.05, delay = 0, bandFreq = 900) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(bandFreq, t0);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  play(name: SfxName) {
    switch (name) {
      case 'jump':
        this.tone(290, 0.1, 'square', 0.045, 580);
        break;
      case 'wallJump':
        this.tone(250, 0.12, 'triangle', 0.07, 740);
        break;
      case 'dash':
        this.noise(0.11, 0.05, 0, 1400);
        this.tone(720, 0.13, 'sawtooth', 0.035, 170);
        break;
      case 'spring':
        this.tone(220, 0.22, 'triangle', 0.08, 920);
        break;
      case 'slash':
        this.noise(0.07, 0.055, 0, 1800);
        this.tone(460, 0.07, 'triangle', 0.045, 190);
        break;
      case 'slashHeavy':
        this.noise(0.11, 0.07, 0, 1200);
        this.tone(320, 0.12, 'sawtooth', 0.055, 120);
        break;
      case 'hit':
        this.tone(190, 0.07, 'square', 0.06, 95);
        this.noise(0.05, 0.05, 0, 700);
        break;
      case 'crit':
        this.tone(540, 0.06, 'square', 0.07, 980);
        this.tone(240, 0.12, 'sawtooth', 0.07, 80, 0.03);
        this.noise(0.08, 0.065, 0, 1600);
        break;
      case 'kill':
        this.tone(360, 0.08, 'square', 0.06, 680);
        this.tone(520, 0.11, 'triangle', 0.06, 980, 0.05);
        break;
      case 'torchThrow':
        this.noise(0.09, 0.045, 0, 1100);
        this.tone(380, 0.1, 'triangle', 0.045, 620);
        break;
      case 'torchStick':
        this.tone(210, 0.06, 'square', 0.04, 120);
        this.noise(0.06, 0.035, 0.02, 2200);
        break;
      case 'mine':
        this.tone(1180, 0.05, 'triangle', 0.055, 780);
        this.tone(1620, 0.04, 'sine', 0.04, 1200, 0.01);
        break;
      case 'oreBreak':
        this.tone(880, 0.08, 'triangle', 0.06, 1320);
        this.tone(1320, 0.12, 'sine', 0.06, 1760, 0.05);
        this.noise(0.1, 0.05, 0, 900);
        break;
      case 'coin':
        this.tone(1046, 0.06, 'square', 0.04);
        this.tone(1568, 0.09, 'square', 0.04, undefined, 0.05);
        break;
      case 'loot':
        this.tone(660, 0.07, 'triangle', 0.055, 990);
        break;
      case 'lootRare':
        [587, 880, 1175].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.065, undefined, i * 0.07));
        break;
      case 'lootLegendary':
        [523, 659, 784, 1046, 1318].forEach((f, i) =>
          this.tone(f, 0.22, 'triangle', 0.08, undefined, i * 0.08)
        );
        break;
      case 'chest':
        this.tone(240, 0.08, 'square', 0.06, 340);
        [523, 659, 784, 1046].forEach((f, i) =>
          this.tone(f, 0.16, 'triangle', 0.07, undefined, 0.08 + i * 0.07)
        );
        break;
      case 'hurt':
        this.tone(260, 0.16, 'sawtooth', 0.075, 85);
        this.noise(0.09, 0.06, 0, 500);
        break;
      case 'heal':
        [440, 554, 659, 880].forEach((f, i) =>
          this.tone(f, 0.14, 'sine', 0.065, undefined, i * 0.06)
        );
        break;
      case 'levelUp':
        [440, 554, 659, 880, 1109, 1318].forEach((f, i) =>
          this.tone(f, 0.2, 'triangle', 0.08, undefined, i * 0.075)
        );
        break;
      case 'skill':
        this.tone(587, 0.1, 'triangle', 0.07);
        this.tone(880, 0.18, 'triangle', 0.07, undefined, 0.08);
        break;
      case 'stairs':
        [440, 370, 330, 262].forEach((f, i) =>
          this.tone(f, 0.14, 'triangle', 0.065, undefined, i * 0.07)
        );
        break;
      case 'break':
        this.tone(160, 0.16, 'square', 0.065, 60);
        this.noise(0.08, 0.05, 0, 650);
        break;
      case 'crush':
        this.tone(95, 0.28, 'triangle', 0.12, 40);
        this.noise(0.14, 0.07, 0, 350);
        break;
      case 'spell':
        this.tone(620, 0.12, 'sine', 0.05, 280);
        break;
      case 'death':
        this.tone(420, 0.55, 'sawtooth', 0.075, 55);
        break;
      case 'secret':
        // Delicate mysterious ascending cavern chime
        [392, 494, 587, 784, 988].forEach((f, i) =>
          this.tone(f, 0.24, 'triangle', 0.055, undefined, i * 0.065)
        );
        this.tone(1175, 0.36, 'sine', 0.04, undefined, 0.32);
        break;
      case 'pot':
        // Crisp clay urn shatter
        this.noise(0.08, 0.055, 0, 2400);
        this.tone(680, 0.05, 'triangle', 0.04, 340);
        this.tone(920, 0.04, 'sine', 0.03, 520, 0.02);
        break;
      case 'wallBreak':
        // Low stone rumble + crumbling chips
        this.tone(115, 0.26, 'triangle', 0.095, 42);
        this.noise(0.22, 0.075, 0, 480);
        this.noise(0.14, 0.045, 0.06, 1300);
        break;
      case 'shrine':
        // Warm harmonic shrine blessing chord
        [330, 440, 554, 659, 880].forEach((f, i) =>
          this.tone(f, 0.38, 'sine', 0.05, undefined, i * 0.05)
        );
        break;
    }
  }
}
