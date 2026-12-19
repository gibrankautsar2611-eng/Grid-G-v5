'use strict';

/* ===================== SFX KLIK HANYA SAAT BERMAIN =====================
   Bunyi klik ('click', 'pop') hanya keluar bila:
   1) permainan sedang berlangsung, dan
   2) tombol yang ditekan berada di area permainan (papan, panel giliran, kartu/modal, panel info HP).
   Tombol menu atas, tab, bahasa, tema, pengaturan, dan beranda tidak berbunyi.
   Suara lain (dadu, langkah, benar/salah, blackout, menang) tetap seperti biasa.
   Dimuat PALING AKHIR. Hapus <script src="js/sfx-scope.js"> untuk kembali seperti semula. */
(function () {
  const CLICK_SOUNDS = ['click', 'pop'];
  const GAME_AREA = '#game, #modalRoot, #sheet';        // area yang boleh berbunyi
  const NO_SOUND = '.appbar, #nav, #settings, .tools';  // selalu tanpa bunyi
  let lastTarget = null;

  const remember = e => { lastTarget = e.target; };
  document.addEventListener('pointerdown', remember, true);
  document.addEventListener('keydown', remember, true);

  function inGame() {
    const game = document.getElementById('game');
    return !!(S.started && !S.over && game && !game.hidden);
  }
  function allowed() {
    const el = lastTarget && lastTarget.closest ? lastTarget : document.activeElement;
    if (!inGame() || !el || !el.closest) return false;
    if (el.closest(NO_SOUND)) return false;
    return !!el.closest(GAME_AREA);
  }

  const basePlay = Audio2.play;
  Audio2.play = function (k) {
    if (CLICK_SOUNDS.indexOf(k) >= 0 && !allowed()) return;
    return basePlay.apply(this, arguments);
  };
})();
