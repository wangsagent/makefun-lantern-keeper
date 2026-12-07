/* Sounds: tiny synthesized chimes through WebAudio, no audio files.
   One job: make a soft sound for pickup, unlock, pour and ignition. */

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  /** One short tone: frequency, seconds, shape and loudness. */
  tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
    const ctx = this.ensure();
    if (!ctx || !this.enabled) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  pickup() { this.tone(660, 0.12, 'sine', 0.07); this.tone(990, 0.16, 'sine', 0.06, 0.08); }
  unlock() { this.tone(220, 0.1, 'square', 0.05); this.tone(330, 0.14, 'square', 0.05, 0.09); this.tone(440, 0.2, 'sine', 0.06, 0.18); }
  pour() { this.tone(300, 0.3, 'sine', 0.05); this.tone(240, 0.35, 'sine', 0.05, 0.12); }
  ignite() { this.tone(880, 0.1, 'triangle', 0.07); this.tone(660, 0.3, 'sine', 0.07, 0.08); this.tone(1320, 0.5, 'sine', 0.05, 0.16); }
  win() { this.tone(523, 0.25, 'sine', 0.07); this.tone(659, 0.25, 'sine', 0.07, 0.18); this.tone(784, 0.4, 'sine', 0.08, 0.36); this.tone(1047, 0.6, 'sine', 0.06, 0.54); }
}
