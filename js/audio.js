'use strict';

/* ===================== Audio ===================== */
const Audio2 = {
  ctx: null, master: null, files: {}, bgmEl: null, started: false,
  init() {
    if (this.started) return;
    this.started = true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = Settings.sfx ? AUDIO_VOLUME.sfx : 0;
        this.master.connect(this.ctx.destination);
      } catch (e) { this.ctx = null; }
    }
    Object.keys(AUDIO_SRC).forEach(k => {
      if (k === 'bgm' || !AUDIO_SRC[k]) return;
      try { const a = new Audio(AUDIO_SRC[k]); a.preload = 'auto'; this.files[k] = a; } catch (e) {}
    });
    if (AUDIO_SRC.bgm) {
      try {
        this.bgmEl = new Audio(AUDIO_SRC.bgm);
        this.bgmEl.loop = true;
        this.bgmEl.volume = AUDIO_VOLUME.bgm;
      } catch (e) {}
    }
    this.syncBgm();
  },
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); },
  setSfx(on) {
    Settings.sfx = on; saveSettings();
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(on ? AUDIO_VOLUME.sfx : 0, this.ctx.currentTime, 0.02);
  },
  setBgm(on) { Settings.bgm = on; saveSettings(); this.syncBgm(); },
  syncBgm() {
    if (Settings.bgm) {
      if (this.bgmEl) { this.bgmEl.play().catch(() => {}); }
      else this.synthBgmStart();
    } else {
      if (this.bgmEl) { try { this.bgmEl.pause(); } catch (e) {} }
      this.synthBgmStop();
    }
  },
  /* Musik latar sintetis: arpeggio pelan, dipakai bila AUDIO_SRC.bgm kosong */
  bgmTimer: null, bgmStep: 0,
  synthBgmStart() {
    if (!this.ctx || this.bgmTimer) return;
    const notes = [196.00, 233.08, 293.66, 349.23, 293.66, 233.08];
    const tick = () => {
      if (!Settings.bgm || !this.ctx) return;
      const f = notes[this.bgmStep % notes.length]; this.bgmStep++;
      const t = this.ctx.currentTime + 0.02;
      [f, f * 2].forEach((freq, i) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = i ? 'sine' : 'triangle'; o.frequency.value = freq;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime((i ? 0.022 : 0.05) * AUDIO_VOLUME.bgm / 0.32, t + 0.25);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
        o.connect(g); g.connect(this.ctx.destination);
        o.start(t); o.stop(t + 2);
      });
    };
    tick();
    this.bgmTimer = setInterval(tick, 1500);
  },
  synthBgmStop() { if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; } },
  playFile(k) {
    const a = this.files[k]; if (!a) return false;
    try { const c = a.cloneNode(); c.volume = Settings.sfx ? AUDIO_VOLUME.sfx : 0; c.play().catch(() => {}); } catch (e) {}
    return true;
  },
  tone(type, f0, f1, t, dur, vol) {
    if (!this.ctx || !this.master) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  },
  noise(t, dur, vol, freq, q) {
    if (!this.ctx || !this.master) return;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q || 2;
    const g = this.ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t);
  },
  now() { return this.ctx ? this.ctx.currentTime + 0.02 : 0; },
  play(k) {
    if (!Settings.sfx) return;
    this.resume();
    if (this.playFile(k)) return;
    if (!this.ctx) return;
    const t = this.now();
    switch (k) {
      case 'click':   this.tone('sine', 560, 400, t, 0.07, 0.1); break;
      case 'move':    this.tone('triangle', 340, 470, t, 0.06, 0.07); break;
      case 'dice':    for (let i = 0; i < 8; i++) this.noise(t + i * 0.1, 0.055, 0.11, 1700 + Math.random() * 1600, 3); break;
      case 'correct': this.tone('sine', 660, 660, t, 0.13, 0.11); this.tone('sine', 988, 988, t + 0.1, 0.22, 0.1); break;
      case 'wrong':   this.tone('sawtooth', 230, 140, t, 0.27, 0.07); break;
      case 'coin':    this.tone('square', 988, 988, t, 0.06, 0.045); this.tone('square', 1319, 1319, t + 0.06, 0.15, 0.04); break;
      case 'win':     [523, 659, 784, 1047].forEach((f, i) => this.tone('triangle', f, f, t + i * 0.13, 0.34, 0.11)); break;
      case 'victory':
        [523, 659, 784, 1047].forEach((f, i) => this.tone('triangle', f, f, t + i * 0.11, 0.3, 0.1));
        [523, 659, 784, 1047].forEach(f => this.tone('sine', f, f, t + 0.5, 0.95, 0.06));
        for (let i = 0; i < 6; i++) this.noise(t + 0.5 + i * 0.06, 0.05, 0.05, 3500 + Math.random() * 2500, 4);
        break;
      case 'confetti':
        this.tone('sine', 280, 900, t, 0.22, 0.05);
        for (let i = 0; i < 7; i++) this.noise(t + 0.05 + i * 0.05, 0.06, 0.08, 2200 + Math.random() * 2800, 4);
        break;
      case 'blackout':
        this.tone('sawtooth', 180, 40, t, 0.75, 0.09);
        for (let i = 0; i < 5; i++) this.noise(t + 0.05 + i * 0.09, 0.09, 0.07, 500 + Math.random() * 900, 1.5);
        break;
      default: this.tone('sine', 480, 480, t, 0.06, 0.07);
    }
  }
};
