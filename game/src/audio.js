// Ember Clash — synthesized sound. No audio files: every effect is an oscillator
// shaped in code, so the game ships no assets and plays offline.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = 0;
    this.musicStep = 0;
  }

  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() { this.muted = !this.muted; return this.muted; }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  noise(dur, vol, lowpass) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t);
  }

  swing() { this.tone(320, 0.08, 'sine', 0.12, 180); }
  hit() { this.noise(0.12, 0.35, 900); this.tone(140, 0.12, 'square', 0.18, 60); }
  heavyHit() { this.noise(0.2, 0.5, 600); this.tone(90, 0.22, 'square', 0.25, 40); }
  block() { this.tone(500, 0.06, 'triangle', 0.15, 420); }
  jump() { this.tone(280, 0.12, 'sine', 0.1, 560); }
  bolt() { this.tone(700, 0.25, 'sawtooth', 0.12, 180); this.noise(0.2, 0.12, 2400); }
  ko() { this.noise(0.5, 0.5, 500); this.tone(70, 0.5, 'sawtooth', 0.25, 30); }
  round() { this.tone(523, 0.12, 'square', 0.15); setTimeout(() => this.tone(784, 0.18, 'square', 0.15), 120); }
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'square', 0.15), i * 140)); }
}

// A tiny bass pulse under the fight: two notes alternating every half second.
export function musicPulse(sound, dt) {
  if (!sound.ctx || sound.muted) return;
  sound.musicTimer += dt;
  if (sound.musicTimer < 0.5) return;
  sound.musicTimer = 0;
  sound.musicStep = (sound.musicStep + 1) % 4;
  sound.tone(sound.musicStep === 0 ? 110 : 82, 0.4, 'triangle', 0.05);
}
