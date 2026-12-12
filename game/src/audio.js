// Synthesised sound with WebAudio: card snaps, hits that land, coins,
// relic chimes and a low tide drone under the title. No audio files.

export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx?.state === "suspended") this.ctx.resume();
  }
  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
  tone(freq, dur, type = "sine", gain = 0.12, slide = 0, delay = 0) {
    if (this.muted) return;
    this.ensure();
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
  noise(dur, gain = 0.1, delay = 0) {
    if (this.muted) return;
    this.ensure();
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const amp = this.ctx.createGain();
    amp.gain.value = gain;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1400;
    src.connect(filter).connect(amp).connect(this.ctx.destination);
    src.start(t0);
  }
  play(name) {
    switch (name) {
      case "card": this.noise(0.08, 0.08); this.tone(620, 0.07, "triangle", 0.05, 220); break;
      case "swing": this.noise(0.14, 0.12); this.tone(340, 0.12, "sawtooth", 0.04, -220); break;
      case "hit": this.tone(140, 0.16, "square", 0.1, -70); this.noise(0.1, 0.1); break;
      case "hurt": this.tone(110, 0.22, "sawtooth", 0.11, -50); break;
      case "block": this.tone(420, 0.12, "triangle", 0.09, 160); break;
      case "power": this.tone(392, 0.18, "sine", 0.09); this.tone(587, 0.24, "sine", 0.09, 0, 0.09); break;
      case "debuff": this.tone(300, 0.25, "sine", 0.09, -160); break;
      case "slay": this.tone(220, 0.3, "triangle", 0.11, -140); this.noise(0.2, 0.08); break;
      case "coin": this.tone(988, 0.09, "square", 0.05); this.tone(1319, 0.14, "square", 0.05, 0, 0.07); break;
      case "relic": [523, 659, 784].forEach((f, i) => this.tone(f, 0.22, "sine", 0.08, 0, i * 0.09)); break;
      case "heal": this.tone(494, 0.25, "sine", 0.08, 180); break;
      case "endturn": this.tone(262, 0.16, "triangle", 0.08, -60); break;
      case "deny": this.tone(160, 0.14, "square", 0.06, -40); break;
      case "victory": [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.3, "triangle", 0.09, 0, i * 0.12)); break;
      case "defeat": [330, 262, 196, 131].forEach((f, i) => this.tone(f, 0.4, "sine", 0.09, 0, i * 0.18)); break;
    }
  }
}
