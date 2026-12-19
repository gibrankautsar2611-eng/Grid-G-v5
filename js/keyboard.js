'use strict';
/* =====================================================================
   Kontrol keyboard saat bermain
   - Spasi       : lempar dadu (saat giliranmu dan tidak ada kartu terbuka).
                   Di Tantangan Senter, tahan Spasi = senter menyala (diatur morse.js).
   - Panah       : pindah pilihan jawaban di kartu (atas/kiri = sebelumnya, bawah/kanan = berikutnya).
   - Enter       : pilih jawaban yang sedang disorot / tekan tombol Lanjut.
   Muat SETELAH morse.js.
   ===================================================================== */
(function () {
  const typing = el => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
  const isSpace = e => e.key === ' ' || e.code === 'Space';
  const shown = el => el && el.offsetParent !== null;

  function inGame() {
    const g = document.getElementById('game');
    const panel = document.getElementById('settings');
    const sheet = document.getElementById('sheet');
    return S.started && !S.over && g && !g.hidden &&
      !(panel && !panel.hidden) && !(sheet && sheet.classList.contains('is-open'));
  }
  const morseOpen = () => typeof Morse !== 'undefined' && Morse.isOpen();

  /* Tombol-tombol yang bisa dipilih pakai panah di dalam kartu */
  function choices() {
    const root = document.getElementById('modalRoot'); if (!root) return [];
    let list = $$('.opt:not([disabled])', root).filter(shown);
    if (!list.length) list = $$('.modal button:not([disabled]):not([hidden])', root).filter(shown);
    return list;
  }
  function mark(el) {
    $$('#modalRoot .kb-focus').forEach(x => x.classList.remove('kb-focus'));
    if (el) { el.classList.add('kb-focus'); el.focus(); el.scrollIntoView({ block: 'nearest' }); }
  }

  document.addEventListener('keydown', e => {
    if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;

    /* Spasi = lempar dadu */
    if (isSpace(e)) {
      if (morseOpen() || S.modalOpen || !inGame()) return;
      e.preventDefault();
      if (e.repeat) return;
      const roll = document.getElementById('btnRoll');
      if (roll && !roll.disabled) roll.click();
      return;
    }

    /* Panah = pindah pilihan di kartu */
    if (S.modalOpen && /^Arrow(Up|Down|Left|Right)$/.test(e.key)) {
      if (morseOpen()) return;
      const list = choices(); if (!list.length) return;
      e.preventDefault();
      const back = e.key === 'ArrowUp' || e.key === 'ArrowLeft';
      let i = list.indexOf(document.activeElement);
      i = i < 0 ? (back ? list.length - 1 : 0) : (i + (back ? -1 : 1) + list.length) % list.length;
      mark(list[i]);
      return;
    }

    /* Enter = pilih yang sedang disorot (tombol bawaan browser sudah menangani Enter;
       ini hanya untuk saat belum ada yang disorot) */
    if (e.key === 'Enter' && S.modalOpen && !morseOpen()) {
      const a = document.activeElement;
      if (a && a.tagName === 'BUTTON' && document.getElementById('modalRoot').contains(a)) return;
      const next = $$('#modalRoot .modal__foot .btn--primary:not([disabled]):not([hidden])').filter(shown)[0];
      if (next) { e.preventDefault(); next.click(); }
    }
  }, true);

  /* Cegah Spasi "menekan" tombol lain yang sedang fokus (mis. tombol Toko) saat dipakai untuk dadu */
  document.addEventListener('keyup', e => {
    if (!isSpace(e) || typing(e.target) || morseOpen()) return;
    if (!S.modalOpen && inGame()) e.preventDefault();
  }, true);

  /* Sorotan hilang kalau pakai mouse/sentuh */
  document.addEventListener('pointerdown', () => mark(null), true);

  /* Petunjuk kecil untuk pengguna laptop */
  if (typeof EN !== 'undefined') Object.assign(EN, {
    'Tekan Lempar dadu atau Spasi untuk jalan.': 'Press Roll dice or Space to move.'
  });
  const fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  const baseControls = renderControls;
  renderControls = function () {
    baseControls();
    const hint = document.getElementById('stageHint');
    if (fine && hint && hint.textContent === t('Tekan Lempar dadu untuk jalan.')) hint.textContent = t('Tekan Lempar dadu atau Spasi untuk jalan.');
  };
})();
