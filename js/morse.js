'use strict';
/* =====================================================================
   Tantangan Senter SOS (petak baru)
   - Mengganti 1 petak "Kartu Situasi" menjadi petak "Senter SOS".
   - Pemain mengedipkan kode Morse SOS ( ... --- ... ) lewat senter.
     Tekan singkat = titik (senter berkedip), tekan lama = garis (nyala terus).
   - Benar: +WIN skor. Salah sebanyak TRIES kali: -LOSE skor.
   - Keyboard: tahan Spasi untuk menyalakan senter.
   Muat SETELAH sfx-scope.js (sebelum enter-anim.js).
   ===================================================================== */
const MORSE = {
  TILE: 20,            // nomor petak yang diganti (0 = START). 20 = Kartu Situasi di baris bawah
  CODE: '...---...',   // S O S
  DOT_MAX: 300,        // tekan lebih singkat dari ini (ms) = titik, lebih lama = garis
  MIN_FLASH: 150,      // kedipan paling singkat yang terlihat (ms)
  WIN: 15,             // skor kalau benar
  LOSE: 5,             // skor dikurangi kalau semua kesempatan habis
  TRIES: 3             // jumlah kesempatan (ubah angka ini; semua teks ikut berubah)
};

(function () {
  /* ---------- Data petak, ikon, dan terjemahan ---------- */
  ICONS.torch = '<path d="M8 3h8l-1.5 5h-5zM9.5 8h5v12a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1zM12 12v3"/>';
  TYPE.morse = {
    c: '#FF9F43', i: 'torch', label: 'Tantangan senter',
    about: 'Kedipkan kode SOS dengan senter. Kalau benar, kamu dapat +' + MORSE.WIN + ' Skor Siaga. Kalau salah ' + MORSE.TRIES + ' kali, skormu berkurang ' + MORSE.LOSE + '.'
  };
  const sp = boardSpaces[MORSE.TILE];
  sp.type = 'morse'; delete sp.ic;
  sp.short = 'Senter SOS';
  sp.name = 'Tantangan Senter SOS';
  sp.desc = 'Kedipkan sinyal SOS dengan senter. Kode Morse ini dipakai di seluruh dunia untuk minta tolong.';

  if (typeof BOARD_EN !== 'undefined') BOARD_EN[MORSE.TILE] = ['SOS Light', 'SOS Flashlight Challenge', 'Flash an SOS signal with a flashlight. People all over the world use this Morse code to ask for help.'];
  if (typeof TYPE_EN !== 'undefined') TYPE_EN.morse = ['Flashlight Challenge', 'Flash the SOS code with a flashlight. If you get it right, you get +' + MORSE.WIN + ' Readiness Score. If you get it wrong ' + MORSE.TRIES + ' times, you lose ' + MORSE.LOSE + ' points.'];

  if (typeof EN !== 'undefined') Object.assign(EN, {
    'Tantangan senter': 'Flashlight Challenge',
    'Kedipkan sinyal SOS dengan senter!': 'Flash an SOS signal with the flashlight!',
    'Tekan singkat': 'Short press',
    'Tekan lama': 'Long press',
    'titik, senter berkedip': 'dot, the light blinks',
    'garis, senter nyala terus': 'dash, the light stays on',
    'Di laptop, tahan tombol Spasi.': 'On a laptop, hold the Space key.',
    'Tombol senter': 'Flashlight button',
    'Lihat contoh': 'Show me how',
    'Kesempatan {n}/{max}': 'Try {n}/{max}',
    'Siap. Tekan tombol senter.': 'Ready. Press the flashlight button.',
    'Titik': 'Dot',
    'Garis': 'Dash',
    'Lepas sekarang untuk titik…': 'Let go now for a dot…',
    'Masih ditahan: ini garis': 'Still holding: this is a dash',
    'Perhatikan contohnya…': 'Watch the example…',
    'Sekarang giliranmu!': 'Now it is your turn!',
    'Belum tepat': 'Not quite',
    'Seharusnya {want}, tapi kamu mengirim {got}. Coba sekali lagi!': 'It should be a {want}, but you sent a {got}. Try once more!',
    'titik': 'dot',
    'garis': 'dash',
    'Sinyal terkirim!': 'Signal sent!',
    'SOS artinya minta tolong. Saat listrik padam dan sinyal HP hilang, senter bisa dipakai memberi tanda ke tim penolong.': 'SOS means "please help". When the power is out and there is no phone signal, a flashlight can send a sign to rescuers.',
    'Sinyal gagal': 'Signal failed',
    ['Kamu sudah salah ' + MORSE.TRIES + ' kali. Ingat polanya: 3 kedip singkat, 3 nyala lama, 3 kedip singkat.']: 'You got it wrong ' + MORSE.TRIES + ' times. Remember the pattern: 3 short blinks, 3 long lights, 3 short blinks.',
    '{name} berhasil mengirim SOS (+{n}).': '{name} sent the SOS signal (+{n}).',
    '{name} gagal mengirim SOS (−{n}).': '{name} could not send the SOS signal (−{n}).'
  });

  /* ---------- Suara senter (pakai mesin suara game, ikut tombol SFX) ---------- */
  let hum = null, humDog = 0;

  /* Matikan nada senter SEKARANG (tanpa syarat). Dipakai sebagai pengaman. */
  function killHum() {
    clearInterval(humDog); humDog = 0;
    const h = hum; hum = null;
    if (!h) return;
    try {
      const t0 = Audio2.ctx.currentTime;
      h.g.gain.cancelScheduledValues(t0);
      h.g.gain.setValueAtTime(0, t0);
      h.o.stop(t0 + 0.02);
    } catch (e) {}
    try { h.o.disconnect(); h.g.disconnect(); } catch (e) {}
  }

  function sfxOn() {
    killHum();                                   // jangan pernah ada dua nada sekaligus
    if (!Settings.sfx) return;
    Audio2.init(); Audio2.resume();
    const A = Audio2; if (!A.ctx || !A.master) return;
    const t0 = A.now();
    A.noise(t0, 0.03, 0.25, 3200, 1.5);                         // bunyi "klik" saklar
    const o = A.ctx.createOscillator(), g = A.ctx.createGain();  // nada selama senter menyala
    o.type = 'sine'; o.frequency.value = 700;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.09, t0 + 0.015);
    o.connect(g); g.connect(A.master); o.start(t0);
    hum = { o: o, g: g };
    /* Penjaga: kalau kartu senter sudah hilang / tab disembunyikan / terlalu lama, matikan paksa */
    const born = performance.now();
    humDog = setInterval(() => {
      const pv = document.getElementById('view-play');
      if (!hum) { clearInterval(humDog); humDog = 0; return; }
      if (!M || !$('#mTorch') || document.hidden || (pv && pv.hidden) || performance.now() - born > 8000) killHum();
    }, 150);
  }
  function sfxOff() {
    if (!hum) return;
    clearInterval(humDog); humDog = 0;
    const A = Audio2, h = hum; hum = null;
    try {
      const t0 = A.ctx.currentTime;
      h.g.gain.cancelScheduledValues(t0);
      h.g.gain.setValueAtTime(h.g.gain.value, t0);
      h.g.gain.linearRampToValueAtTime(0, t0 + 0.03);
      h.o.stop(t0 + 0.05);
      A.noise(t0 + 0.01, 0.025, 0.12, 2400, 1.5);
    } catch (e) {}
  }
  /* Kartu senter dihapus dari layar (lanjut, ke beranda, game berakhir): nada harus mati */
  (function () {
    const root = document.getElementById('modalRoot');
    if (root) new MutationObserver(() => { if (hum && !$('#mTorch')) killHum(); }).observe(root, { childList: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) killHum(); });
  })();

  /* ---------- Tampilan ---------- */
  const TORCH_SVG =
    '<svg class="torch__svg" viewBox="0 0 220 90" aria-hidden="true">' +
      '<defs><linearGradient id="tBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b6b8c"/><stop offset=".5" stop-color="#34405c"/><stop offset="1" stop-color="#1f2740"/></linearGradient>' +
      '<linearGradient id="tHead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa0c4"/><stop offset=".5" stop-color="#55648a"/><stop offset="1" stop-color="#2b3452"/></linearGradient></defs>' +
      '<rect x="6" y="27" width="138" height="36" rx="10" fill="url(#tBody)"/>' +
      '<path d="M22 27v36M34 27v36M46 27v36" stroke="rgba(255,255,255,.08)" stroke-width="4"/>' +
      '<path d="M144 25 L186 8 H204 V82 H186 L144 65 Z" fill="url(#tHead)"/>' +
      '<rect class="torch__lens" x="200" y="8" width="12" height="74" rx="4"/>' +
    '</svg>';

  function marksHTML() {
    const groups = [MORSE.CODE.slice(0, 3), MORSE.CODE.slice(3, 6), MORSE.CODE.slice(6, 9)];
    const letters = ['S', 'O', 'S'];
    let k = 0;
    return groups.map((g, gi) => '<div class="mcode__grp"><b>' + letters[gi] + '</b><span>' +
      g.split('').map(c => '<i class="mk ' + (c === '.' ? 'mk--dot' : 'mk--dash') + '" data-k="' + (k++) + '"></i>').join('') +
      '</span></div>').join('');
  }

  let M = null;   // keadaan tantangan yang sedang berjalan

  function openMorse(p) {
    if (p.ai) return botMorse(p);
    M = { p: p, seq: '', tries: 0, done: false, lock: false, down: 0, minT: 0, timer: 0 };
    showModal(
      '<div class="modal__head"><span class="eyebrow">' + ic('torch') + esc(t('Tantangan senter')) + '</span>' +
      '<span class="mini">' + esc(boardSpaces[MORSE.TILE].name) + '</span>' +
      '<span class="who">' + esc(p.name) + '</span></div>' +
      '<p class="modal__q">' + esc(t('Kedipkan sinyal SOS dengan senter!')) + '</p>' +
      '<div class="mcode" id="mCode">' + marksHTML() + '</div>' +
      '<ul class="mguide">' +
        '<li><i class="mk mk--dot is-on"></i><span><b>' + esc(t('Tekan singkat')) + '</b> = ' + esc(t('titik, senter berkedip')) + '</span></li>' +
        '<li><i class="mk mk--dash is-on"></i><span><b>' + esc(t('Tekan lama')) + '</b> = ' + esc(t('garis, senter nyala terus')) + '</span></li>' +
      '</ul>' +
      '<div class="torch" id="mTorch">' +
        '<div class="torch__beam" aria-hidden="true"></div>' + TORCH_SVG +
        '<button type="button" class="torch__btn" id="mBtn" data-focus aria-label="' + esc(t('Tombol senter')) + '"><span></span></button>' +
      '</div>' +
      '<div class="mstat"><span id="mState" aria-live="polite">' + esc(t('Siap. Tekan tombol senter.')) + '</span>' +
      '<span class="mstat__try" id="mTry"></span></div>' +
      '<p class="hint mkey">' + esc(t('Di laptop, tahan tombol Spasi.')) + '</p>' +
      '<div id="fb"></div>' +
      '<div class="modal__foot">' +
        '<button type="button" class="btn" id="mDemo">' + ic('info') + esc(t('Lihat contoh')) + '</button>' +
        '<button type="button" class="btn btn--primary" id="mNext" hidden>' + t('Lanjut') + '</button>' +
      '</div>',
      { label: 'Tantangan senter' }
    );
    updTry();
    const btn = $('#mBtn');
    btn.addEventListener('pointerdown', e => { e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (x) {} press(); });
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('lostpointercapture', release);
    btn.addEventListener('contextmenu', e => e.preventDefault());
    $('#mDemo').addEventListener('click', demo);
    $('#mNext').addEventListener('click', () => { killHum(); M = null; hideModal(); finishTurn(); });
  }

  function light(on) {
    const tr = $('#mTorch'); if (tr) tr.classList.toggle('is-on', on);
  }
  function setState(txt) { const s = $('#mState'); if (s) s.textContent = txt; }
  function updTry() { const el = $('#mTry'); if (el && M) el.textContent = t('Kesempatan {n}/{max}', { n: Math.min(M.tries + 1, MORSE.TRIES), max: MORSE.TRIES }); }
  function paint() {
    if (!M) return;
    $$('#mCode .mk').forEach((el, i) => {
      el.classList.toggle('is-on', i < M.seq.length);
      el.classList.toggle('is-next', i === M.seq.length && !M.done && !M.lock);
      el.classList.remove('is-bad');
    });
  }

  function press() {
    if (!M || M.done || M.lock || M.down) return;
    M.down = performance.now();
    light(true); sfxOn();
    const tr = $('#mTorch'); if (tr) tr.classList.remove('is-long');
    setState(t('Lepas sekarang untuk titik…'));
    clearTimeout(M.timer);
    M.timer = setTimeout(() => {
      if (M && M.down) { const x = $('#mTorch'); if (x) x.classList.add('is-long'); setState(t('Masih ditahan: ini garis')); }
    }, MORSE.DOT_MAX);
  }
  function release() {
    if (!M || !M.down) return;
    const held = performance.now() - M.down;
    M.down = 0; clearTimeout(M.timer);
    const sym = held < MORSE.DOT_MAX ? '.' : '-';
    const off = () => { light(false); sfxOff(); const tr = $('#mTorch'); if (tr) tr.classList.remove('is-long'); };
    if (held < MORSE.MIN_FLASH) setTimeout(off, MORSE.MIN_FLASH - held); else off();
    addSym(sym);
  }

  function addSym(sym) {
    const i = M.seq.length, want = MORSE.CODE[i];
    if (sym !== want) return wrong(i, want, sym);
    M.seq += sym;
    paint();
    setState(sym === '.' ? t('Titik') : t('Garis'));
    if (M.seq === MORSE.CODE) win();
  }

  function wrong(i, want, got) {
    M.tries++;
    const mk = $$('#mCode .mk')[i];
    if (mk) { mk.classList.add('is-bad'); }
    const code = $('#mCode'); if (code) { code.classList.remove('is-shake'); void code.offsetWidth; code.classList.add('is-shake'); }
    const name = s => s === '.' ? t('titik') : t('garis');
    if (M.tries >= MORSE.TRIES) return lose();
    Audio2.play('wrong');
    $('#fb').innerHTML = '<div class="fb bad"><b>' + ic('x') + esc(t('Belum tepat')) + '</b><p>' +
      esc(t('Seharusnya {want}, tapi kamu mengirim {got}. Coba sekali lagi!', { want: name(want), got: name(got) })) + '</p></div>';
    M.lock = true; paint();
    setTimeout(() => {
      if (!M) return;
      M.seq = ''; M.lock = false; updTry(); paint();
      setState(t('Siap. Tekan tombol senter.'));
    }, 1100);
  }

  function finish() {
    M.done = true; paint();
    const d = $('#mDemo'); if (d) d.hidden = true;
    const b = $('#mBtn'); if (b) b.disabled = true;
    const n = $('#mNext'); if (n) { n.hidden = false; n.focus(); }
  }
  function win() {
    const p = M.p;
    addScore(p, MORSE.WIN);
    log(p.name + ' berhasil mengirim sinyal SOS dengan senter (+' + MORSE.WIN + ' Skor Siaga).', 'ok');
    Audio2.play('correct');
    $('#fb').innerHTML = '<div class="fb ok"><b>' + ic('check') + esc(t('Sinyal terkirim!')) + ' +' + MORSE.WIN + ' ' + t('Skor Siaga') + '</b><p>' +
      esc(t('SOS artinya minta tolong. Saat listrik padam dan sinyal HP hilang, senter bisa dipakai memberi tanda ke tim penolong.')) + '</p></div>';
    const tr = $('#mTorch'); if (tr) tr.classList.add('is-win');
    setState(t('Sinyal terkirim!'));
    finish(); refresh();
  }
  function lose() {
    const p = M.p;
    addScore(p, -MORSE.LOSE);
    log(p.name + ' gagal mengirim sinyal SOS (−' + MORSE.LOSE + ' Skor Siaga).', 'warn');
    Audio2.play('wrong');
    $('#fb').innerHTML = '<div class="fb bad"><b>' + ic('x') + esc(t('Sinyal gagal')) + ' −' + MORSE.LOSE + ' ' + t('Skor Siaga') + '</b><p>' +
      esc(t('Kamu sudah salah ' + MORSE.TRIES + ' kali. Ingat polanya: 3 kedip singkat, 3 nyala lama, 3 kedip singkat.')) + '</p>' +
      '<p>' + esc(t('SOS artinya minta tolong. Saat listrik padam dan sinyal HP hilang, senter bisa dipakai memberi tanda ke tim penolong.')) + '</p></div>';
    setState(t('Sinyal gagal'));
    finish(); refresh();
  }

  /* Contoh: senter memutar pola SOS sendiri */
  function demo() {
    if (!M || M.done || M.lock || M.down) return;
    M.lock = true; M.seq = ''; paint();
    const d = $('#mDemo'); if (d) d.disabled = true;
    setState(t('Perhatikan contohnya…'));
    const U = 200, steps = [];
    let at = 300;
    MORSE.CODE.split('').forEach((c, i) => {
      const len = c === '.' ? U : U * 3;
      steps.push([at, true, i], [at + len, false, i]);
      at += len + ((i === 2 || i === 5) ? U * 3 : U);
    });
    steps.forEach(([ms, on, i]) => setTimeout(() => {
      if (!M || !$('#mTorch')) { killHum(); return; }
      light(on); on ? sfxOn() : sfxOff();
      const mk = $$('#mCode .mk')[i]; if (mk) mk.classList.toggle('is-demo', on);
    }, ms));
    setTimeout(() => {
      if (!M) return;
      M.lock = false; paint();
      if (d) d.disabled = false;
      setState(t('Sekarang giliranmu!'));
      const b = $('#mBtn'); if (b) b.focus();
    }, at + 200);
  }

  /* Robot: peluang berhasil sama dengan peluang menjawab benar */
  function botMorse(p) {
    const ok = Math.random() < CONFIG.AI_ACCURACY;
    if (ok) { addScore(p, MORSE.WIN); log(p.name + ' berhasil mengirim sinyal SOS dengan senter (+' + MORSE.WIN + ' Skor Siaga).', 'ok'); }
    else { addScore(p, -MORSE.LOSE); log(p.name + ' gagal mengirim sinyal SOS (−' + MORSE.LOSE + ' Skor Siaga).', 'warn'); }
    toast(t(ok ? '{name} berhasil mengirim SOS (+{n}).' : '{name} gagal mengirim SOS (−{n}).', { name: p.name, n: ok ? MORSE.WIN : MORSE.LOSE }), ok ? 'ok' : 'bad', 'torch');
    refresh();
    later(finishTurn, rm() ? 200 : 900);
  }

  /* Petak baru masuk ke alur permainan */
  const baseHandle = handleSpace;
  handleSpace = function (p, sp) {
    if (sp.type === 'morse') return openMorse(p);
    return baseHandle(p, sp);
  };

  /* Spasi: tahan = senter menyala (dipakai juga oleh keyboard.js) */
  window.Morse = {
    isOpen: () => !!(M && $('#mTorch')),
    keyDown: e => { if (!e.repeat) press(); },
    keyUp: () => release()
  };
  document.addEventListener('keydown', e => {
    if ((e.key === ' ' || e.code === 'Space') && Morse.isOpen()) { e.preventDefault(); e.stopPropagation(); Morse.keyDown(e); }
  }, true);
  document.addEventListener('keyup', e => {
    if ((e.key === ' ' || e.code === 'Space') && Morse.isOpen()) { e.preventDefault(); e.stopPropagation(); Morse.keyUp(); }
  }, true);
  window.addEventListener('blur', () => { if (M && M.down) release(); });
})();