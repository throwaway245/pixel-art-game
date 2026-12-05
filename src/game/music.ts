// Generative chiptune ambience: a tiny step sequencer that plays a mood per biome.
// Everything is synthesised with Web Audio, so there are no audio assets to load.

interface Mood {
  root: number; // MIDI note of the tonic
  bpm: number;
  chords: number[][]; // semitone offsets from root, one chord per bar
  scale: number[];
  lead: number; // 0..1 probability of a lead note per 8th
}

const MINOR = [0, 3, 5, 7, 10];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];

const MOODS: Record<string, Mood> = {
  camp: { root: 50, bpm: 78, chords: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [-5, -1, 2]], scale: DORIAN, lead: 0.42 },
  moss: { root: 50, bpm: 92, chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], scale: MINOR, lead: 0.3 },
  biolume: { root: 52, bpm: 84, chords: [[0, 3, 7], [5, 8, 12], [-4, 0, 3], [-2, 2, 5]], scale: MINOR, lead: 0.5 },
  catacombs: { root: 47, bpm: 80, chords: [[0, 3, 7], [-2, 2, 5], [-4, 0, 3], [-5, -1, 2]], scale: MINOR, lead: 0.26 },
  obsidian: { root: 45, bpm: 104, chords: [[0, 3, 7], [1, 5, 8], [-4, 0, 3], [-2, 2, 5]], scale: MINOR, lead: 0.36 },
};

function midiToHz(m: number) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

export class Music {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private nextTime = 0;
  private step = 0;
  private enabled = true;
  private volume = 0.6;
  private mood: Mood = MOODS.camp;
  private moodName = 'camp';
  private leadIdx = 2;
  private lastLeadStep = -99;

  private ensure(): AudioContext | null {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.enabled ? this.volume : 0;
        this.master.connect(this.ctx.destination);
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  /** Must be called from a user gesture. */
  unlock() {
    if (this.enabled) this.ensure();
  }

  start() {
    if (this.timer !== null) return;
    this.timer = window.setInterval(this.tick, 70);
  }

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  setEnabled(v: boolean) {
    this.enabled = v;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(v ? this.volume : 0, this.ctx.currentTime, 0.15);
    }
    if (v) this.ensure();
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master && this.ctx && this.enabled) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.1);
    }
  }

  setMood(name: string) {
    if (name === this.moodName) return;
    this.moodName = name;
    this.mood = MOODS[name] ?? MOODS.moss;
    this.step = 0;
  }

  private note(freq: number, dur: number, type: OscillatorType, vol: number, when: number, attack = 0.005) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(vol, when + attack);
    gain.gain.exponentialRampToValueAtTime(0.0006, when + dur);
    osc.connect(gain).connect(this.master);
    osc.start(when);
    osc.stop(when + dur + 0.03);
  }

  private tick = () => {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const stepDur = 60 / this.mood.bpm / 4;
    if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.06;
    while (this.nextTime < ctx.currentTime + 0.25) {
      this.scheduleStep(this.step, this.nextTime, stepDur);
      this.nextTime += stepDur;
      this.step = (this.step + 1) % 64;
    }
  };

  private scheduleStep(step: number, when: number, stepDur: number) {
    const m = this.mood;
    const bar = Math.floor(step / 16) % m.chords.length;
    const s = step % 16;
    const chord = m.chords[bar];

    // Bass: root on the downbeat and a pickup before the next bar
    if (s === 0 || s === 8 || s === 14) {
      const n = m.root - 12 + (s === 14 ? chord[2] - 12 : 0);
      this.note(midiToHz(n), stepDur * (s === 14 ? 1.6 : 3.4), 'triangle', 0.075, when);
    }

    // Arpeggio on 8th notes, rising and falling through the chord
    if (s % 2 === 0) {
      const order = [0, 1, 2, 1, 0, 2, 1, 2];
      const idx = order[(s / 2) % order.length];
      const oct = s >= 8 ? 12 : 0;
      this.note(midiToHz(m.root + chord[idx] + oct), stepDur * 1.7, 'square', 0.016, when);
    }

    // Sparse wandering lead
    if (s % 2 === 0 && step - this.lastLeadStep >= 4 && Math.random() < m.lead) {
      this.lastLeadStep = step;
      const sc = m.scale;
      this.leadIdx = Math.max(0, Math.min(sc.length * 2 - 1, this.leadIdx + Math.floor(Math.random() * 5) - 2));
      const n = m.root + 12 + sc[this.leadIdx % sc.length] + (this.leadIdx >= sc.length ? 12 : 0);
      this.note(midiToHz(n), stepDur * 4.5, 'sine', 0.05, when, 0.02);
      this.note(midiToHz(n + 12), stepDur * 2.5, 'sine', 0.012, when, 0.02);
    }
  }
}

export const MOOD_BY_BIOME: Record<string, string> = {
  outpost: 'camp',
  moss: 'moss',
  biolume: 'biolume',
  catacombs: 'catacombs',
  obsidian: 'obsidian',
};
