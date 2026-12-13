'use strict';

/* ===================== JUICE: suara berlapis, efek benar/salah, transisi tema =====================
   File ini dimuat PALING AKHIR dan "membungkus" fungsi yang sudah ada (Audio2.play, answer, applySettings,
   renderTokens) tanpa mengubah file lain. Hapus <script src="js/juice.js"> untuk kembali ke perilaku lama. */

/* ---------- 1. Suara: nada yang lebih hidup (berkas di AUDIO_SRC tetap diprioritaskan) ---------- */
(function () {
  const basePlay = Audio2.play;
  Audio2.play = function (k) {
    if (!Settings.sfx) return;
    this.resume();
    if (this.playFile(k)) return;
    if (!this.ctx) return;
    const t = this.now();
    switch (k) {
      case 'click':
        this.tone('sine', 740, 480, t, 0.06, 0.11); this.noise(t, 0.02, 0.04, 3200, 1); break;
      case 'pop':
        this.tone('sine', 420, 880, t, 0.09, 0.1); break;
      case 'move': {                                   // nada naik tiap langkah berurutan
        const n = performance.now();
        this._st = (n - (this._lt || 0) > 700) ? 0 : (this._st || 0) + 1; this._lt = n;
        const f = 330 * Math.pow(2, Math.min(this._st, 12) / 15);
        this.tone('triangle', f, f * 1.2, t, 0.07, 0.09); break;
      }
      case 'land':
        this.tone('sine', 170, 55, t, 0.2, 0.26); this.noise(t, 0.05, 0.1, 900, 1.2); break;
      case 'dice': {                                   // gemeretak + benturan sesuai pantulan dadu
        for (let i = 0; i < 6; i++) this.noise(t + i * 0.07, 0.05, 0.08, 1800 + Math.random() * 1800, 3);
        let at = 0;
        ((typeof DICE_CFG !== 'undefined' && DICE_CFG.BOUNCES) || []).forEach((b, i) => {
          at += b[0];
          this.tone('sine', 210 - i * 30, 90, t + at, 0.12, 0.2 - i * 0.04);
          this.noise(t + at, 0.045, 0.12 - i * 0.02, 1400, 2);
        });
        break;
      }
      case 'correct':
        [523, 659, 784, 1047].forEach((f, i) => { this.tone('triangle', f, f, t + i * 0.07, 0.22, 0.1); this.tone('sine', f * 2, f * 2, t + i * 0.07, 0.14, 0.035); });
        this.noise(t + 0.22, 0.2, 0.03, 6500, 2); break;
      case 'wrong':
        this.tone('sawtooth', 196, 150, t, 0.18, 0.08); this.tone('sawtooth', 147, 104, t + 0.14, 0.3, 0.08); break;
      case 'coin':
        this.tone('sine', 1319, 1319, t, 0.28, 0.1); this.tone('sine', 1976, 1976, t + 0.05, 0.4, 0.07); break;
      case 'win':
        [[523, 659, 784], [587, 740, 880], [659, 831, 988], [784, 988, 1175, 1568]].forEach((ch, i) =>
          ch.forEach(f => this.tone('triangle', f, f, t + i * 0.16, i === 3 ? 0.7 : 0.24, 0.07)));
        break;
      default: return basePlay.call(this, k);
    }
  };

  /* bunyi "buk" saat bidak mendarat */
  const baseTokens = renderTokens;
  renderTokens = function (hopId, landId) {
    baseTokens(hopId, landId);
    if (landId != null) Audio2.play('land');
  };
})();

/* ---------- 2. Efek jawaban: percikan saat benar, goyang saat salah ---------- */
function juiceBurst(el, n) {
  if (!el || (typeof rm === 'function' && rm())) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width * 0.5, cy = r.top + r.height * 0.5;
  const colors = ['var(--accent)', 'var(--ok)', 'var(--info)', '#fff', '#FF7468'];
  for (let i = 0; i < (n || 18); i++) {
    const s = document.createElement('span'), a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 90;
    s.className = 'juice-particle';
    s.style.left = Math.round(cx) + 'px'; s.style.top = Math.round(cy) + 'px';
    s.style.setProperty('--dx', Math.round(Math.cos(a) * d) + 'px');
    s.style.setProperty('--dy', Math.round(Math.sin(a) * d - 30) + 'px');
    s.style.setProperty('--rot', Math.round(Math.random() * 540 - 270) + 'deg');
    s.style.setProperty('--c', colors[i % colors.length]);
    s.style.animationDelay = (Math.random() * 0.06).toFixed(2) + 's';
    s.setAttribute('aria-hidden', 'true');
    document.body.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
    setTimeout(() => s.remove(), 1600);
  }
}
(function () {
  const baseAnswer = answer;
  answer = function (choice) {
    const wasAnswered = S.answered, card = S.card;
    baseAnswer(choice);
    if (wasAnswered || !card) return;
    const opts = $$('#opts .opt');
    if (choice === card.correct) {
      const right = opts[card.correct];
      if (right) { right.classList.add('juice-pop'); juiceBurst(right, 20); }
    } else {
      const wrong = opts[choice];
      if (wrong) wrong.classList.add('juice-shake');
    }
  };
})();

/* ---------- 3. Pergantian tema: warna meluas dari tombol dengan tepi memudar (feather) ----------
   Atur sendiri di sini:
   MODE     : 'feather' = lingkaran bertepi lembut | 'fade' = memudar halus tanpa lingkaran
   DURATION : lama transisi (ms). Lebih besar = lebih lambat dan halus
   FEATHER  : kelembutan tepi, 0 = tegas ... 1 = sangat lembut (pita pudar selebar radius)
   EASING   : kurva kecepatan */
const THEME_FX = { MODE: 'feather', DURATION: 1000, FEATHER: 0.55, EASING: 'cubic-bezier(.45, .05, .25, 1)' };

(function () {
  let pt = { x: window.innerWidth - 60, y: 40 };
  document.addEventListener('pointerdown', e => { pt = { x: e.clientX, y: e.clientY }; }, true);
  const baseApply = applySettings;
  applySettings = function () {
    const r = document.documentElement;
    const changing = r.dataset.theme && r.dataset.theme !== Settings.theme;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!changing || reduce || !document.startViewTransition) return baseApply();
    const x = pt.x, y = pt.y;
    const R = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const feather = Math.round(R * Math.max(0, Math.min(1, THEME_FX.FEATHER)));
    const fade = THEME_FX.MODE === 'fade';
    r.style.setProperty('--vt-x', Math.round(x) + 'px');
    r.style.setProperty('--vt-y', Math.round(y) + 'px');
    r.style.setProperty('--vt-f', feather + 'px');
    r.classList.toggle('vt-fade', fade);
    try {
      const vt = document.startViewTransition(() => { baseApply(); });
      vt.ready.then(() => {
        if (fade) r.animate({ opacity: [0, 1] }, { duration: THEME_FX.DURATION * 0.7, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' });
        else r.animate({ '--vt-r': ['0px', (R + feather) + 'px'] }, { duration: THEME_FX.DURATION, easing: THEME_FX.EASING, pseudoElement: '::view-transition-new(root)' });
      }).catch(() => {});
      vt.finished.finally(() => r.classList.remove('vt-fade'));
    } catch (e) { baseApply(); }
  };
})();
