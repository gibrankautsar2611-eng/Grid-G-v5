'use strict';

/* ===================== Audio =====================
   Jalur suara:  SFX (master) --+
                                +--> out (bisu global) --> limiter --> speaker
                 Musik (bgmGain)+
   - Settings.muted       : bisu global (tombol speaker di bar atas)
   - Settings.sfx / .bgm  : bisu per kanal (ikon di samping slider)
   - Settings.volSfx/.volBgm : volume 0-100 (slider di menu Personalisasi)
   Suara terlalu pelan? Naikkan angka di AUDIO_BOOST. Limiter mencegah suara pecah. */
const AUDIO_BOOST = {
  sfx: 3.2,    // penguat efek suara pada volume 100%
  bgm: 2.4,    // penguat musik latar pada volume 100%
  out: 1.5     // penguat akhir (sebelum limiter)
};
const VOL_DEFAULT = { sfx: 70, bgm: 30 };
ICONS.music = ICONS.music || '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>';

const Audio2 = {
  ctx: null, master: null, bgmGain: null, out: null, files: {}, bgmEl: null, started: false,
  vol(k) {   // volume kanal 0..1 (sudah memperhitungkan bisu kanal, belum bisu global)
    const on = k === 'sfx' ? Settings.sfx : Settings.bgm;
    const v = k === 'sfx' ? Settings.volSfx : Settings.volBgm;
    const n = typeof v === 'number' ? v : VOL_DEFAULT[k];
    return on ? Math.max(0, Math.min(100, n)) / 100 : 0;
  },
  audible(k) { return !Settings.muted && this.vol(k) > 0; },
  init() {
    if (this.started) return;
    this.started = true;
    // iPhone/iPad: Web Audio tetap berbunyi walau saklar senyap aktif (Safari 17+)
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      try {
        this.ctx = new AC({ latencyHint: 'interactive' });
        const c = this.ctx;
        const lim = c.createDynamicsCompressor();
        lim.threshold.value = -10; lim.knee.value = 6; lim.ratio.value = 12;
        lim.attack.value = 0.003; lim.release.value = 0.2;
        lim.connect(c.destination);
        this.out = c.createGain(); this.out.connect(lim);
        this.master = c.createGain(); this.master.connect(this.out);
        this.bgmGain = c.createGain(); this.bgmGain.connect(this.out);
      } catch (e) { this.ctx = null; }
    }
    Object.keys(AUDIO_SRC).forEach(k => {
      if (k === 'bgm' || !AUDIO_SRC[k]) return;
      try { const a = new Audio(AUDIO_SRC[k]); a.preload = 'auto'; this.files[k] = a; } catch (e) {}
    });
    if (AUDIO_SRC.bgm) {
      try { this.bgmEl = new Audio(AUDIO_SRC.bgm); this.bgmEl.loop = true; } catch (e) {}
    }
    // HP sering menangguhkan audio setelah aplikasi di latar belakang: bangunkan lagi
    const wake = () => this.resume();
    document.addEventListener('pointerdown', wake, true);
    document.addEventListener('keydown', wake, true);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
    this.applyVolume(true);
    this.syncBgm();
  },
  resume() { if (this.ctx && this.ctx.state !== 'running' && this.ctx.state !== 'closed') this.ctx.resume().catch(() => {}); },
  applyVolume(instant) {
    if (this.ctx) {
      const t = this.ctx.currentTime, set = (g, v) => instant ? g.gain.setValueAtTime(v, t) : g.gain.setTargetAtTime(v, t, 0.03);
      set(this.master, this.vol('sfx') * AUDIO_BOOST.sfx);
      set(this.bgmGain, this.vol('bgm') * AUDIO_BOOST.bgm);
      set(this.out, Settings.muted ? 0 : AUDIO_BOOST.out);
    }
    if (this.bgmEl) this.bgmEl.volume = Settings.muted ? 0 : this.vol('bgm');
  },
  /* ---- pengubah pengaturan (semua menyimpan dan menyegarkan tampilan) ---- */
  commit() { saveSettings(); this.applyVolume(); this.syncBgm(); this.syncUI(); },
  setMuted(on) { Settings.muted = !!on; this.commit(); },
  setSfx(on) { Settings.sfx = !!on; if (on && !Settings.volSfx) Settings.volSfx = VOL_DEFAULT.sfx; this.commit(); },
  setBgm(on) { Settings.bgm = !!on; if (on && !Settings.volBgm) Settings.volBgm = VOL_DEFAULT.bgm; this.commit(); },
  setVolume(k, v) {
    v = Math.max(0, Math.min(100, Math.round(v)));
    if (k === 'sfx') { Settings.volSfx = v; Settings.sfx = v > 0; } else { Settings.volBgm = v; Settings.bgm = v > 0; }
    if (v > 0) Settings.muted = false;   // menggeser slider = ingin mendengar
    this.commit();
  },
  syncBgm() {
    const want = Settings.bgm && this.vol('bgm') > 0 && !Settings.muted;
    if (want) {
      if (this.bgmEl) { this.bgmEl.play().catch(() => {}); }
      else this.synthBgmStart();
    } else {
      if (this.bgmEl) { try { this.bgmEl.pause(); } catch (e) {} }
      this.synthBgmStop();
    }
  },
  /* ---- tampilan: tombol bar atas + slider di Personalisasi ---- */
  syncUI() {
    const muted = !!Settings.muted;
    const bs = document.getElementById('btnSfx');
    if (bs) {
      bs.innerHTML = ic(muted ? 'mute' : 'vol');
      bs.setAttribute('aria-pressed', muted ? 'true' : 'false');
      bs.setAttribute('aria-label', t(muted ? 'Nyalakan semua suara' : 'Bisukan semua suara'));
      bs.title = bs.getAttribute('aria-label');
      bs.classList.toggle('on', !muted);
    }
    [['sfx', 'vol'], ['bgm', 'music']].forEach(([k, icon]) => {
      const box = document.querySelector('.vol[data-ch="' + k + '"]'); if (!box) return;
      const v = this.vol(k);
      const shown = v > 0 ? Math.round(v * 100) : 0;
      const r = box.querySelector('input'), o = box.querySelector('output'), b = box.querySelector('.vol__ic');
      if (r && document.activeElement !== r) r.value = shown;
      if (r) r.style.setProperty('--fill', shown + '%');
      if (o) o.textContent = shown + '%';
      const off = v === 0 || muted;
      if (b) {
        // kedua ikon dibuat sekali lalu ditukar lewat CSS (mengganti isi tombol saat diklik
        // membuat panel Personalisasi mengira klik terjadi di luar panel dan menutup sendiri)
        if (!b.firstChild) b.innerHTML = '<span class="vol__on">' + ic(icon) + '</span><span class="vol__off">' + ic('mute') + '</span>';
        b.setAttribute('aria-pressed', v === 0 ? 'true' : 'false');
        b.setAttribute('aria-label', t(k === 'sfx' ? (v === 0 ? 'Nyalakan efek suara' : 'Bisukan efek suara') : (v === 0 ? 'Nyalakan musik' : 'Bisukan musik')));
        b.title = b.getAttribute('aria-label');
      }
      box.classList.toggle('is-off', off);
    });
  },
  /* Musik latar sintetis: arpeggio pelan, dipakai bila AUDIO_SRC.bgm kosong */
  bgmTimer: null, bgmStep: 0,
  synthBgmStart() {
    if (!this.ctx || this.bgmTimer) return;
    const notes = [196.00, 233.08, 293.66, 349.23, 293.66, 233.08];
    const tick = () => {
      if (!this.ctx || !this.bgmGain) return;
      const f = notes[this.bgmStep % notes.length]; this.bgmStep++;
      const t = this.ctx.currentTime + 0.02;
      [f, f * 2].forEach((freq, i) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = i ? 'sine' : 'triangle'; o.frequency.value = freq;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(i ? 0.022 : 0.05, t + 0.25);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
        o.connect(g); g.connect(this.bgmGain);
        o.start(t); o.stop(t + 2);
      });
    };
    tick();
    this.bgmTimer = setInterval(tick, 1500);
  },
  synthBgmStop() { if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; } },
  playFile(k) {
    const a = this.files[k]; if (!a) return false;
    try { const c = a.cloneNode(); c.volume = Settings.muted ? 0 : this.vol('sfx'); c.play().catch(() => {}); } catch (e) {}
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
    if (!this.audible('sfx')) return;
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

/* ---- Slider volume di menu Personalisasi ---- */
(function () {
  function bind() {
    [['volSfx', 'sfx'], ['volBgm', 'bgm']].forEach(([id, k]) => {
      const r = document.getElementById(id); if (!r) return;
      r.addEventListener('input', () => { Audio2.init(); Audio2.resume(); Audio2.setVolume(k, +r.value); });
      // contoh bunyi saat slider SFX dilepas
      r.addEventListener('change', () => { if (k === 'sfx' && Audio2.audible('sfx')) Audio2.play('coin'); });
    });
    Audio2.syncUI();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
