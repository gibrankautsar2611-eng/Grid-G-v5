'use strict';

/* ===================== ANIMASI MASUK & PINDAH TAB =====================
   1) Saat web dibuka: bar navigasi, tombol menu, dan semua elemen di tab aktif muncul bergantian
      (slide up + fade in).
   2) Saat pindah tab: elemen tab lama slide up + fade out, lalu elemen tab tujuan muncul seperti (1).
   3) Saat mulai main / kembali ke beranda: elemen yang baru tampil ikut muncul seperti (1).
   Teks di DALAM kotak tidak dianimasikan sendiri; ia ikut kotaknya, supaya tidak berlebihan.
   Pasangan file: css/enter-anim.css. Dimuat PALING AKHIR. */
(function () {
  const EA = {
    STEP_MS: 55,     // jeda antar elemen saat muncul
    MAX_DELAY: 650,  // jeda maksimum (elemen ke-sekian dan seterusnya muncul bersamaan)
    OUT_STEP_MS: 18, // jeda antar elemen saat hilang
    OUT_MS: 220      // harus sama dengan --ea-out di CSS
  };

  /* Elemen yang dianimasikan, urut dari atas. Satu baris = satu "kotak" (teks di dalamnya ikut). */
  const HEADER = ['.appbar .brand', '.appbar .nav', '.appbar .tools > *'];
  const VIEW = [
    /* beranda */
    '#home .hero > .eyebrow', '#home .hero > h1', '#home .hero > .hero__p',
    '#home .stats > *', '#home .pills > *', '#home .hero__art',
    '#setupForm > header', '#setupForm .row2 > .field',
    '#setupForm fieldset > legend',
    '#setupForm .tokens-pick > .choice', '#setupForm .seg-pick',
    '#setupForm #extraPlayersBox > *',
    '#setupForm > .btn',
    /* permainan */
    '#game > .hud', '#game .board', '#game .side-col > *',
    /* tab Cara Main, Progres, Tentang */
    '.page__head > *',
    '.page > .card', '.page > article', '.page > section', '.grid2 > *', '#resumeBox > .card'
  ];

  const reduce = () => typeof rm === 'function' && rm();
  const visible = el => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) && !el.closest('[hidden]');

  function collect(root, sels) {
    const out = [];
    sels.forEach(sel => root.querySelectorAll(sel).forEach(el => { if (out.indexOf(el) < 0 && visible(el)) out.push(el); }));
    // jangan animasikan elemen yang berada di dalam elemen lain yang juga dianimasikan (hindari dobel)
    return out.filter(el => !out.some(o => o !== el && o.contains(el)))
              .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
  }

  function clear(el) {
    el.classList.remove('ea-in', 'ea-out', 'ea-pre');
    el.style.removeProperty('--ea-d');
  }

  function animateIn(list, startDelay) {
    if (reduce()) return;
    list.forEach((el, i) => {
      clear(el);
      el.style.setProperty('--ea-d', Math.min((startDelay || 0) + i * EA.STEP_MS, EA.MAX_DELAY) + 'ms');
      void el.offsetWidth;
      el.classList.add('ea-in');
      el.addEventListener('animationend', function done(e) {
        if (e.target !== el) return;
        el.removeEventListener('animationend', done); clear(el);
      });
    });
  }

  function animateOut(list) {
    list.forEach((el, i) => {
      clear(el);
      el.style.setProperty('--ea-d', Math.min(i * EA.OUT_STEP_MS, 120) + 'ms');
      void el.offsetWidth;
      el.classList.add('ea-out');
    });
    return Math.min(list.length * EA.OUT_STEP_MS, 120) + EA.OUT_MS;
  }

  function currentView() {
    const v = ['play', 'howto', 'data', 'about'].find(k => { const el = document.getElementById('view-' + k); return el && !el.hidden; });
    return v || 'play';
  }
  const viewEl = v => document.getElementById('view-' + v);

  document.documentElement.classList.add('ea-on');

  /* ---------- 1) saat web dibuka ---------- */
  function intro() {
    const head = collect(document, HEADER);
    const body = collect(viewEl(currentView()), VIEW);
    animateIn(head, 0);
    animateIn(body, head.length * EA.STEP_MS);
  }
  intro();

  /* ---------- 2) pindah tab ---------- */
  const baseShow = showView;
  let token = 0;
  showView = function (v) {
    const from = currentView();
    if (reduce() || v === from) return baseShow.apply(this, arguments);
    const my = ++token, args = arguments, self = this;
    // tab langsung terlihat aktif di menu
    document.querySelectorAll('#nav .nav__btn').forEach(b => b.setAttribute('aria-selected', b.dataset.view === v ? 'true' : 'false'));
    const wait = animateOut(collect(viewEl(from), VIEW));
    setTimeout(() => {
      if (my !== token) return;                         // pengguna sudah pindah tab lagi
      collect(viewEl(from), VIEW).forEach(clear);
      viewEl(from).querySelectorAll('.ea-out').forEach(clear);
      baseShow.apply(self, args);
      requestAnimationFrame(() => animateIn(collect(viewEl(v), VIEW), 0));
    }, wait);
  };

  /* ---------- 3) mulai main / kembali ke beranda ---------- */
  ['home', 'game'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    new MutationObserver(() => {
      if (!el.hidden && !viewEl('play').hidden) requestAnimationFrame(() => animateIn(collect(el, VIEW), 0));
    }).observe(el, { attributes: true, attributeFilter: ['hidden'] });
  });
})();
