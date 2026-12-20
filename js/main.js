'use strict';

/* ===================== Efek tekan tombol ===================== */
function pressFX(el, ev) {
  if (!el || el.disabled || rm()) return;
  el.classList.remove('press');
  void el.offsetWidth;
  el.classList.add('press');
  el.addEventListener('animationend', () => el.classList.remove('press'), { once: true });
  if (getComputedStyle(el).position === 'static') return;
  const r = el.getBoundingClientRect();
  const size = Math.max(r.width, r.height);
  const x = ev && ev.clientX ? ev.clientX - r.left : r.width / 2;
  const y = ev && ev.clientY ? ev.clientY - r.top : r.height / 2;
  const sp = document.createElement('span');
  sp.className = 'ripple';
  sp.style.width = sp.style.height = size + 'px';
  sp.style.left = (x - size / 2) + 'px';
  sp.style.top = (y - size / 2) + 'px';
  el.appendChild(sp);
  setTimeout(() => sp.remove(), 580);
}

/* ===================== Init ===================== */
function init() {
  localizeData();
  $$('[data-ic]').forEach(el => { el.insertAdjacentHTML('afterbegin', ic(el.dataset.ic)); });
  buildFloaters();
  applySettings();
  buildLegend();
  buildTileTable();
  buildTokenPick();
  syncExtraPlayers();
  fillProfileForm();
  checkResume();
  syncDevice();
  $('#stage').hidden = true;

  /* --- bahasa --- */
  window.relocalize = function () {
    localizeData();
    buildLegend(); buildTileTable(); buildTokenPick(); checkResume();
    $('#swatches').innerHTML = swatchHTML();
    applySettings();
    if (S.started && S.players.length) {
      relabelBoard();   // nama petak + nama bawaan pemain ikut bahasa baru
      setStage(boardSpaces[cur().pos]);
      renderPlayers(); renderControls();
      const hint = $('#stageHint');
      if (hint && !S.busy && !S.moving && !S.over && !cur().ai) hint.textContent = t('Tekan Lempar dadu untuk jalan.');
    }
    if (typeof renderProgress === 'function') renderProgress();
    syncExtraPlayers();
    i18nApply(document.body);
  };

  /* --- navigasi --- */
  $('#nav').addEventListener('click', e => {
    const b = e.target.closest('.nav__btn'); if (!b) return;
    Audio2.init(); Audio2.play('click');
    showView(b.dataset.view);
  });
  $('#brandLink').addEventListener('click', e => { e.preventDefault(); showView('play'); });

  /* --- tema & pengaturan --- */
  $('#btnLang').addEventListener('click', () => { Audio2.init(); setLang(I18N.lang === 'en' ? 'id' : 'en'); Audio2.play('click'); });
  $('#btnTheme').addEventListener('click', () => {
    Settings.theme = Settings.theme === 'dark' ? 'light' : 'dark';
    saveSettings(); applySettings(); Audio2.init(); Audio2.play('click');
  });
  $('#btnSfx').addEventListener('click', () => {
    Audio2.init(); Audio2.resume(); Audio2.setMuted(!Settings.muted);   // bisu / nyala semua suara
  });
  const btnSet = $('#btnSettings'), panel = $('#settings');
    /* Di layar kecil panel pengaturan dipindah ke <body> supaya "fixed" selalu menempel ke layar. */
  const panelHome = panel.parentNode, narrow = window.matchMedia('(max-width: 920px)');
  const placePanel = () => {
    if (narrow.matches) { if (panel.parentNode !== document.body) document.body.appendChild(panel); }
    else if (panel.parentNode !== panelHome) panelHome.appendChild(panel);
  };
  placePanel();
  if (narrow.addEventListener) narrow.addEventListener('change', placePanel); else narrow.addListener(placePanel);
  const toggleSettings = open => { panel.hidden = !open; btnSet.setAttribute('aria-expanded', open ? 'true' : 'false'); };
  btnSet.addEventListener('click', () => { Audio2.init(); toggleSettings(panel.hidden); });
  document.addEventListener('click', e => {
    if (!panel.hidden && !panel.contains(e.target) && !btnSet.contains(e.target)) toggleSettings(false);
  });
  function swatchHTML() {
    return ACCENTS.map(a =>
      '<button type="button" class="sw" data-accent="' + a.id + '" style="--c:' + a.c + '" aria-pressed="false" title="' + esc(tr(a.name)) + '" aria-label="' + esc(tr('Warna {name}', { name: tr(a.name) })) + '"><i></i></button>'
    ).join('');
  }
  $('#swatches').innerHTML = swatchHTML();
  panel.addEventListener('click', e => {
    const sw = e.target.closest('.sw');
    if (sw) { Settings.accent = sw.dataset.accent; saveSettings(); applySettings(); Audio2.play('click'); return; }
    const th = e.target.closest('button[data-theme]');
    if (th) { Settings.theme = th.dataset.theme; saveSettings(); applySettings(); Audio2.play('click'); return; }
    const lg = e.target.closest('button[data-lang]');
    if (lg) { setLang(lg.dataset.lang); Audio2.play('click'); return; }
    const bg = e.target.closest('button[data-bg]');
    if (bg) { Settings.bg = bg.dataset.bg; saveSettings(); applySettings(); Audio2.play('click'); return; }
    const vi = e.target.closest('.vol__ic');
    if (vi) {
      const ch = vi.closest('.vol').dataset.ch; Audio2.init(); Audio2.resume();
      if (ch === 'sfx') Audio2.setSfx(Audio2.vol('sfx') === 0); else Audio2.setBgm(Audio2.vol('bgm') === 0);
      if (Audio2.vol(ch) > 0 && Settings.muted) Audio2.setMuted(false);
      if (ch === 'sfx' && Audio2.audible('sfx')) Audio2.play('coin');
      return;
    }
  });

  /* --- formulir --- */
  $$('input[name="mode"]').forEach(r => r.addEventListener('change', syncExtraPlayers));
  $('#setupForm').addEventListener('submit', e => {
    e.preventDefault();
    Audio2.init();
    const name = $('#fName').value.trim();
    const ageRaw = $('#fAge').value.trim();
    const age = parseInt(ageRaw, 10);
    const hint = ($('#idHint') || document.createElement('p'));
    const bad = m => {
      hint.textContent = m; hint.className = 'hint err';
      toast(m, 'bad');
    };
    $('#fName').setAttribute('aria-invalid', 'false');
    $('#fAge').setAttribute('aria-invalid', 'false');
    if (name.length < 2) { $('#fName').setAttribute('aria-invalid', 'true'); $('#fName').focus(); return bad(t('Nama pemain minimal 2 huruf.')); }
    if (!ageRaw || isNaN(age) || age < 5 || age > 99) { $('#fAge').setAttribute('aria-invalid', 'true'); $('#fAge').focus(); return bad(t('Umur harus berupa angka 5 sampai 99.')); }
    hint.textContent = t('Isi nama dan umur dulu. Umur 5 sampai 99 tahun.');
    hint.className = 'hint';

    const shape = (($('input[name="token"]:checked') || {}).value) || 'pion';
    const code = '';
    Profile = { name: name, age: age, code: code, token: shape, updatedAt: new Date().toISOString() };
    saveProfile();

    const names = [name];
    $$('#extraPlayersBox input[data-extra]').forEach(i => names.push(i.value.trim()));
    const opt = {
      mode: ($('input[name="mode"]:checked') || {}).value || '1p_3ai',
      bo: ($('input[name="bo"]:checked') || {}).value || '24',
      laps: parseInt((($('input[name="laps"]:checked') || {}).value) || '3', 10),
      code: code, shape: shape, names: names
    };
    Audio2.play('click');
    runLoader(() => startGame(opt));
  });

  $('#btnResume').addEventListener('click', () => {
    const snap = Store.get(KEY.save, null);
    if (!snap) { checkResume(); return; }
    Audio2.init(); Audio2.play('click');
    showView('play');   // tombol Lanjutkan sekarang ada di tab Data
    runLoader(() => { if (!resumeGame(snap)) { Store.del(KEY.save); goHome(); } });
  });
  $('#btnDiscard').addEventListener('click', () => {
    Store.del(KEY.save); checkResume(); toast(t('Permainan tersimpan sudah dihapus'), 'ok', 'trash');
  });

  /* --- HUD --- */
  $('#btnSaveNow').addEventListener('click', () => { autosave(); toast(t('Permainan sudah disimpan'), 'ok', 'save'); });
  $('#btnQuit').addEventListener('click', () => {
    autosave();
    goHome();
    toast(t('Permainan disimpan. Kamu bisa melanjutkannya nanti.'), 'ok', 'save');
  });

  /* --- panel info (HP) --- */
  $('#btnInfo').addEventListener('click', () => { Audio2.init(); Audio2.play('click'); $('#sheet').classList.contains('is-open') ? closeSheet() : openSheet(); });
  $('#btnSheetClose').addEventListener('click', closeSheet);
  $('#sheetBackdrop').addEventListener('click', closeSheet);
  $('#sheet').addEventListener('click', e => {
    const b = e.target.closest('[data-go]'); if (!b) return;
    const go = b.dataset.go; Audio2.init(); Audio2.play('click');
    if (go === 'save') { $('#btnSaveNow').click(); return; }
    if (go === 'quit') { closeSheet(); $('#btnQuit').click(); return; }
    showView(go);
  });

  /* --- papan: lempar, toko, inspeksi --- */
  $('#btnRoll').addEventListener('click', () => { Audio2.init(); rollDice(); });
  $('#btnStore').addEventListener('click', () => { Audio2.init(); Audio2.play('click'); openStore(false); });
  $('#board').addEventListener('click', e => {
    const t = e.target.closest('.tile'); if (!t) return;
    if (S.modalOpen || S.busy || S.moving) return;
    Audio2.init(); Audio2.play('click');
    inspectTile(parseInt(t.dataset.tile, 10));
  });

  /* --- panel lipat --- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-collapse]'); if (!b) return;
    const open = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', open ? 'false' : 'true');
    const body = b.closest('.panel').querySelector('.log, .legend');
    if (body) body.hidden = open;
  });

  /* --- modal --- */
  $('#modalRoot').addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    Audio2.init();
    const a = b.dataset.act;
    if (a === 'ans') answer(parseInt(b.dataset.i, 10));
    else if (a === 'card-next') { hideModal(); finishTurn(); }
    else if (a === 'event-ok') { hideModal(); finishTurn(); }
    else if (a === 'buy') buy(b.dataset.id);
    else if (a === 'store-close') { const from = S.storeFromTile; hideModal(); S.storePlayer = null; S.storeFromTile = false; if (from) finishTurn(); }
    else if (a === 'community') pickCommunity(parseInt(b.dataset.i, 10));
    else if (a === 'close') hideModal();
    else if (a === 'home') { hideModal(); goHome(); }
    else if (a === 'again') {
      hideModal();
      runLoader(() => startGame({ mode: S.mode, bo: S.bo, laps: S.targetLaps, code: S.code, shape: S.shape, names: S.players.map(p => p.name) }));
    } else if (a === 'copy') {
      const ta = $('#recap'); if (!ta) return;
      const fallback = () => { ta.focus(); ta.select(); b.textContent = t('Tekan Ctrl+C'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(() => { b.textContent = t('Sudah disalin'); toast(t('Rekap sudah disalin'), 'ok'); }, fallback);
      else fallback();
    }
  });

  /* --- tab Data --- */
  $('#btnExport').addEventListener('click', exportBackup);
  $('#fileImport').addEventListener('change', e => {
    const f = e.target.files && e.target.files[0];
    if (f) importBackup(f);
    e.target.value = '';
  });
  $('#btnWipe').addEventListener('click', () => {
    showModal('<div class="modal__head"><span class="eyebrow">' + ic('alert') + t('Konfirmasi') + '</span></div>' +
      '<h2>' + t('Hapus semua data?') + '</h2><p class="hint">' + t('Profil, pengaturan, riwayat skor, dan permainan tersimpan akan dihapus dari perangkat ini. Data yang sudah dihapus tidak bisa dikembalikan.') + '</p>' +
      '<div class="modal__foot"><button type="button" class="btn" data-act="close" data-focus>' + t('Batal') + '</button>' +
      '<button type="button" class="btn btn--danger" id="wipeYes">' + t('Ya, hapus') + '</button></div>', { label: 'Konfirmasi hapus data' });
    $('#wipeYes').addEventListener('click', () => {
      Object.keys(KEY).forEach(k => Store.del(KEY[k]));
      setCookie('gg_uid', '', -1);
      Profile = null;
      Progress = { games: [], totals: { plays: 0, bestScore: 0, totalMs: 0, correct: 0, answered: 0 } };
      Settings = Object.assign({}, DEFAULT_SETTINGS, { lang: I18N.lang });
      saveSettings(); applySettings();
      $('#fName').value = ''; $('#fAge').value = ''; $('#fAge').value = '';
      buildTokenPick(); renderProgress();
      hideModal();
      goHome();   // tutup permainan yang sedang berjalan, tampilkan layar awal, pindah ke tab Main
      toast(t('Semua data sudah dihapus'), 'ok', 'trash');
    });
  });

  /* --- keyboard --- */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!panel.hidden) { toggleSettings(false); btnSet.focus(); return; }
      if ($('#sheet').classList.contains('is-open')) { closeSheet(); $('#btnInfo').focus(); return; }
      if (S.modalOpen && ($('[data-act="close"]') || $('[data-act="store-close"]'))) {
        const closeBtn = $('[data-act="close"]') || $('[data-act="store-close"]');
        closeBtn.click();
      }
      return;
    }
    if (e.key === 'Tab' && S.modalOpen) {
      const f = $$('button:not([disabled]), [href], input, textarea, select', $('#modalRoot')).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if ((e.key === 'r' || e.key === 'R') && S.started && !S.modalOpen && !S.over) {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      Audio2.init(); rollDice();
    }
  });

  /* --- efek tekan --- */
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest('.btn, .opt, .iconbtn, .nav__btn, .sw');
    if (el) pressFX(el, e);
  });
  document.addEventListener('keyup', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = document.activeElement;
    if (el && el.matches && el.matches('.btn, .opt, .iconbtn, .nav__btn, .sw')) pressFX(el, null);
  });

  /* --- audio unlock pada interaksi pertama --- */
  const unlock = () => { Audio2.init(); Audio2.resume(); if (Settings.bgm) Audio2.syncBgm(); };
  document.addEventListener('pointerdown', unlock, { once: true });
  document.addEventListener('keydown', unlock, { once: true });

  /* --- responsif --- */
  let rz = 0;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(syncDevice, 150); });
  window.addEventListener('orientationchange', () => setTimeout(syncDevice, 250));
  window.addEventListener('beforeunload', autosave);
  document.addEventListener('visibilitychange', () => { if (document.hidden) autosave(); });

  relocalize();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
