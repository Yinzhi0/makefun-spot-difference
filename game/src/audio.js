// Synthesized sound only — no audio files, no network. A tiny WebAudio
// instrument: soft marimba-ish tones for finds, a low buzz for mistakes,
// and a little postcard-fanfare when a picture is solved.
export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, { dur = 0.22, type = 'sine', gain = 0.16, delay = 0, slide = 0 } = {}) {
    if (this.muted) return;
    this.wake();
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() { this.tone(660, { dur: 0.07, type: 'triangle', gain: 0.08 }); }

  found(streak = 0) {
    const base = 523.25 * Math.pow(2, Math.min(streak, 7) / 12);
    this.tone(base, { dur: 0.28, type: 'triangle', gain: 0.18 });
    this.tone(base * 1.5, { dur: 0.34, type: 'triangle', gain: 0.14, delay: 0.07 });
    this.tone(base * 2, { dur: 0.4, gain: 0.08, delay: 0.14 });
  }

  wrong() {
    this.tone(158, { dur: 0.26, type: 'sawtooth', gain: 0.07, slide: -52 });
    this.tone(112, { dur: 0.3, type: 'square', gain: 0.045, delay: 0.03 });
  }

  hint() {
    this.tone(880, { dur: 0.3, gain: 0.1 });
    this.tone(1318.5, { dur: 0.42, gain: 0.09, delay: 0.11 });
  }

  tick() { this.tone(1046.5, { dur: 0.06, type: 'square', gain: 0.035 }); }

  fanfare() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
      this.tone(f, { dur: 0.42, type: 'triangle', gain: 0.16, delay: i * 0.13 }));
    this.tone(1318.5, { dur: 0.8, gain: 0.12, delay: 0.82 });
  }

  timeout() {
    [392, 329.63, 261.63].forEach((f, i) =>
      this.tone(f, { dur: 0.4, type: 'triangle', gain: 0.13, delay: i * 0.18 }));
  }
}
