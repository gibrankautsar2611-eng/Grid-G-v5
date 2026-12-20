'use strict';
/* =====================================================================
   TUTORIAL PEMAIN BARU
   Muncul sekali per perangkat, setelah layar loading selesai dan papan tampil
   pada permainan pertama. Layar menggelap seperti saat kartu pertanyaan, hanya
   bagian yang disorot yang bisa disentuh.

   Urutan:
   1. Tab Cara Main          (ketuk tab)
   2. Empat kotak dasar      (tombol Lanjut)
   3. Kotak Jenis petak      (tombol Lanjut)
   4. Kotak Arti setiap petak(tombol Lanjut)
   5. Tab Main               (ketuk tab)
   6. Tombol Toko Siaga      (ketuk tombol)
   7. Satu produk di toko    (beli produk)
   8. Tombol Selesai di toko (tutup toko)
   9. Tombol Lempar dadu     (ketuk tombol, tutorial selesai)

   - Tombol "Lewati tutorial" ada di setiap langkah.
   - Ulangi dari Console: Tutorial.reset() lalu mulai permainan baru,
     atau Tutorial.start() saat papan sedang tampil.
   - Lepas fitur: hapus <script src="js/tutorial.js"> dan <link href="css/tutorial.css">.
   ===================================================================== */
const Tutorial = (function () {
  const DONE_KEY = 'gg.tutorial.v1';
  const $q = s => document.querySelector(s);
  const reduce = () => (typeof rm === 'function' && rm()) ||
    (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- Teks Inggris (i18n.js tidak perlu diubah) ---------- */
  if (typeof EN !== 'undefined') Object.assign(EN, {
    'Lewati tutorial': 'Skip tutorial',
    'Lanjut': 'Next',
    'Langkah {n} dari {total}': 'Step {n} of {total}',
    'Selamat datang, {name}!': 'Welcome, {name}!',
    'Sebelum bermain, kenali dulu aturannya. Ketuk tab Cara Main.': 'Before you play, learn the rules first. Tap the How to Play tab.',
    'Dasar permainan': 'Game basics',
    'Di sini ada tujuan permainan, langkah dalam satu giliran, dua hal penting (KL dan Skor Siaga), dan kebutuhan setiap keluarga.': 'Here you can find the goal, the steps in one turn, two things to know (KL and Readiness Score), and what each family needs.',
    'Jenis petak': 'Types of spaces',
    'Tabel ini menjelaskan apa yang terjadi saat bidakmu berhenti di setiap jenis petak.': 'This table explains what happens when your token stops on each type of space.',
    'Arti warna petak': 'Space colors',
    'Setiap warna di papan menandai satu jenis petak. Ingat warnanya supaya kamu tahu apa yang akan terjadi.': 'Each color on the board marks one type of space. Remember the colors so you know what will happen.',
    'Siap bermain!': 'Ready to play!',
    'Sekarang kembali ke papan. Ketuk tab Main.': 'Now go back to the board. Tap the Play tab.',
    'Belanja dulu di Toko Siaga': 'Shop at the Readiness Store first',
    'Sebelum melempar dadu, kamu boleh membeli perlengkapan darurat. Ketuk Toko Siaga.': 'Before you roll, you can buy emergency supplies. Tap Readiness Store.',
    'Coba beli {item}': 'Try buying {item}',
    'Harganya {price} KL. Keluargamu membutuhkannya. Saat Kartu Peristiwa muncul, barang yang dibutuhkan dan sudah kamu punya memberi +3 Skor Siaga. Kalau belum punya, skormu berkurang 2.': 'It costs {price} KL. Your family needs it. When an Event Card appears, each needed item you already own gives +3 Readiness Score. If you do not have it, you lose 2 points.',
    'Harganya {price} KL. Barang ini membantu keluargamu saat listrik padam. Ketuk tombol harganya untuk membeli.': 'It costs {price} KL. This item helps your family during a blackout. Tap the price button to buy it.',
    'Ketuk tombol harganya untuk membeli.': 'Tap the price button to buy it.',
    'Mantap!': 'Great job!',
    '{item} sudah jadi milikmu. Ketuk Selesai untuk menutup toko.': '{item} is yours now. Tap Done to close the store.',
    'Saatnya bermain!': 'Time to play!',
    'Ketuk Lempar dadu. Bidakmu maju sesuai jumlah kedua dadu. Selamat bermain!': 'Tap Roll the dice. Your token moves by the total of both dice. Have fun!',
    'Tutorial selesai. Selamat bermain!': 'Tutorial done. Have fun!',
    'Sebelum bermain, kenali dulu aturannya. Ketuk tombol info (i) untuk membuka menu.': 'Before you play, learn the rules first. Tap the info button (i) to open the menu.',
    'Buka Cara Main': 'Open How to Play',
    'Ketuk Cara Main untuk membaca aturan permainan.': 'Tap How to Play to read the game rules.',
    'Geser layar untuk membaca semuanya.': 'Scroll to read everything.'
  });

  /* ---------- Pilih satu produk untuk dibeli ---------- */
  function pickAsset() {
    const p = cur(); if (!p) return null;
    const free = preparednessAssets.filter(a => p.assets.indexOf(a.id) < 0 && a.price <= p.kl)
      .sort((a, b) => a.price - b.price);
    const need = free.filter(a => p.profile.needs.indexOf(a.id) >= 0);
    const a = need[0] || free[0];
    return a ? { a: a, need: need.length > 0 } : null;
  }

  /* ---------- Daftar langkah ---------- */
  let item = null;   // produk pilihan untuk langkah toko
  let sheetMode = false;   // true di HP: tab dibuka lewat panel info, bukan menu tab
  // HP saat bermain: menu tab disembunyikan, tombol info (i) terlihat
  function viaSheet() {
    const b = $q('#btnInfo'), nav = $q('#nav');
    return !!(b && b.getClientRects().length && (!nav || getComputedStyle(nav).display === 'none'));
  }
  const sheetOpen = () => { const sh = $q('#sheet'); return !!(sh && sh.classList.contains('is-open')); };
  const storeOpen = () => !!$q('#modalRoot .modal[data-label="Toko Siaga"]');
  const STEPS = [
    /* HP: menu tab tersembunyi saat papan tampil; Cara Main dibuka lewat panel tombol info (i) */
    { id: 'info', mode: 'tap', scroll: true, only: viaSheet, target: () => $q('#btnInfo'),
      title: () => t('Selamat datang, {name}!', { name: (cur() && cur().name) || '' }),
      text: () => t('Sebelum bermain, kenali dulu aturannya. Ketuk tombol info (i) untuk membuka menu.'),
      done: () => sheetOpen() || !$q('#view-howto').hidden },
    { id: 'howtoTab', mode: 'tap', scroll: true,
      target: () => sheetMode ? $q('#sheet [data-go="howto"]') : $q('#nav [data-view="howto"]'),
      title: () => sheetMode ? t('Buka Cara Main') : t('Selamat datang, {name}!', { name: (cur() && cur().name) || '' }),
      text: () => sheetMode ? t('Ketuk Cara Main untuk membaca aturan permainan.') : t('Sebelum bermain, kenali dulu aturannya. Ketuk tab Cara Main.'),
      done: () => !$q('#view-howto').hidden,
      lost: () => sheetMode && !sheetOpen() && $q('#view-howto').hidden ? 'info' : null },
    { id: 'basics', mode: 'next', scroll: true, target: () => $q('#view-howto .grid2'),
      title: () => t('Dasar permainan'),
      text: () => t('Di sini ada tujuan permainan, langkah dalam satu giliran, dua hal penting (KL dan Skor Siaga), dan kebutuhan setiap keluarga.') },
    { id: 'spaces', mode: 'next', scroll: true, target: () => { const b = $q('#tileTable'); return b && b.closest('.card'); },
      title: () => t('Jenis petak'),
      text: () => t('Tabel ini menjelaskan apa yang terjadi saat bidakmu berhenti di setiap jenis petak.') },
    { id: 'legend', mode: 'next', scroll: true, target: () => $q('#view-howto .legend-card'),
      title: () => t('Arti warna petak'),
      text: () => t('Setiap warna di papan menandai satu jenis petak. Ingat warnanya supaya kamu tahu apa yang akan terjadi.') },
    { id: 'playTab', mode: 'tap', target: () => $q('#nav [data-view="play"]'),
      title: () => t('Siap bermain!'),
      text: () => t('Sekarang kembali ke papan. Ketuk tab Main.'),
      done: () => !$q('#view-play').hidden && !$q('#game').hidden },
    { id: 'store', mode: 'tap', scroll: true, target: () => $q('#btnStore'),
      enter: () => { if (!pickAsset()) return 'roll'; },   // tidak ada produk yang terbeli: langsung ke dadu
      title: () => t('Belanja dulu di Toko Siaga'),
      text: () => t('Sebelum melempar dadu, kamu boleh membeli perlengkapan darurat. Ketuk Toko Siaga.'),
      done: () => storeOpen() },
    { id: 'buy', mode: 'tap', scroll: true, target: () => { if (!item) return null; const b = $q('#modalRoot [data-act="buy"][data-id="' + item.a.id + '"]'); return b && b.closest('.srow'); },
      enter: () => { item = pickAsset(); if (!item) return 'storeClose'; },
      title: () => t('Coba beli {item}', { item: item.a.name }),
      text: () => item.need
        ? t('Harganya {price} KL. Keluargamu membutuhkannya. Saat Kartu Peristiwa muncul, barang yang dibutuhkan dan sudah kamu punya memberi +3 Skor Siaga. Kalau belum punya, skormu berkurang 2.', { price: item.a.price }) + ' ' + t('Ketuk tombol harganya untuk membeli.')
        : t('Harganya {price} KL. Barang ini membantu keluargamu saat listrik padam. Ketuk tombol harganya untuk membeli.', { price: item.a.price }),
      done: () => item && cur().assets.indexOf(item.a.id) >= 0,
      lost: () => !storeOpen() ? 'roll' : null },
    { id: 'storeClose', mode: 'tap', scroll: true, target: () => $q('#modalRoot [data-act="store-close"]'),
      title: () => t('Mantap!'),
      text: () => t('{item} sudah jadi milikmu. Ketuk Selesai untuk menutup toko.', { item: item ? item.a.name : '' }),
      done: () => !storeOpen() },
    { id: 'roll', mode: 'tap', scroll: true, target: () => $q('#btnRoll'),
      title: () => t('Saatnya bermain!'),
      text: () => t('Ketuk Lempar dadu. Bidakmu maju sesuai jumlah kedua dadu. Selamat bermain!'),
      done: () => false }   // selesai saat tombol diketuk (lihat onClick)
  ];

  /* ---------- Elemen layar ---------- */
  let root, spot, bubble, blockers = [], idx = -1, raf = 0, timer = 0, session = 0, lastTarget = null;

  function build() {
    root = document.createElement('div');
    root.className = 'tut';
    root.innerHTML = '<div class="tut__spot"></div>' +
      '<div class="tut__block"></div><div class="tut__block"></div><div class="tut__block"></div><div class="tut__block"></div>' +
      '<div class="tut__bubble" role="dialog" aria-live="polite"></div>';
    document.body.appendChild(root);
    spot = root.querySelector('.tut__spot');
    bubble = root.querySelector('.tut__bubble');
    blockers = Array.from(root.querySelectorAll('.tut__block'));
    blockers.forEach(b => b.addEventListener('click', nudge));
    bubble.addEventListener('click', e => {
      const b = e.target.closest('[data-tut]'); if (!b) return;
      if (b.dataset.tut === 'skip') finish(true);
      if (b.dataset.tut === 'next') {
        b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop');   // animasi membal
        setTimeout(() => go(idx + 1), reduce() ? 0 : 230);
      }
    });
  }
  function nudge() {   // ketukan di luar sorotan: gelembung bergoyang kecil
    bubble.classList.remove('is-nudge'); void bubble.offsetWidth; bubble.classList.add('is-nudge');
  }

  function render() {
    const s = STEPS[idx];
    const list = STEPS.filter(x => !x.only || sheetMode);
    const total = list.length, n = list.indexOf(s) + 1;
    bubble.innerHTML =
      '<div class="tut__top"><span class="tut__step">' + esc(t('Langkah {n} dari {total}', { n: n, total: total })) + '</span>' +
      '<button type="button" class="tut__skip" data-tut="skip">' + esc(t('Lewati tutorial')) + '</button></div>' +
      '<h4 class="tut__title">' + esc(s.title()) + '</h4>' +
      '<p class="tut__text">' + esc(s.text()) + '</p>' +
      '<p class="tut__hint">' + ic('chevron') + esc(t('Geser layar untuk membaca semuanya.')) + '</p>' +
      (s.mode === 'next' ? '<div class="tut__foot"><button type="button" class="tut__next" data-tut="next">' + esc(t('Lanjut')) + ic('chevron') + '</button></div>' : '');
    root.dataset.mode = s.mode;
  }

  /* Gulir seperlunya: hanya bila sorotan belum terlihat utuh */
  function ensureVisible(el) {
    // Di dalam modal (daftar toko punya gulir sendiri): gulir modalnya, bukan halaman
    if (el.closest('#modalRoot')) { el.scrollIntoView({ block: 'center', behavior: reduce() ? 'auto' : 'smooth' }); return; }
    const bar = $q('.appbar');
    if (bar && bar.contains(el)) return;             // tombol di bar atas selalu terlihat
    const r = el.getBoundingClientRect(), vh = window.innerHeight;
    const top = (bar ? bar.getBoundingClientRect().bottom : 0) + 14;
    const room = vh - top - 190;                     // sisakan ruang untuk gelembung
    if (r.top >= top && r.bottom <= vh - 16 && (r.height > room || r.bottom <= vh - 190 || r.top >= top + 190)) return;
    let y = window.scrollY + r.top - top;
    if (r.height < room) y -= Math.max(0, (room - r.height) / 2);
    window.scrollTo({ top: Math.max(0, y), behavior: reduce() ? 'auto' : 'smooth' });
  }

  function go(n) {
    if (n >= STEPS.length) return finish(false);
    idx = n;
    const s = STEPS[idx];
    if (s.only && !sheetMode) return go(n + 1);   // langkah khusus HP
    if (s.enter) {
      const jump = s.enter();
      if (jump) return go(STEPS.findIndex(x => x.id === jump));
    }
    lastTarget = null;
    render();
    // animasi pindah sorotan hanya sesaat setelah ganti langkah; setelah itu sorotan menempel
    // langsung ke target (tidak tertinggal saat halaman digulir)
    root.classList.add('is-moving'); clearTimeout(go.t);
    go.t = setTimeout(() => root && root.classList.remove('is-moving'), 420);
    const el = s.target();
    if (el && s.scroll) ensureVisible(el);
    if (el) setTimeout(() => {
      const f = s.mode === 'next' ? bubble.querySelector('.tut__next') : el.matches('button') ? el : el.querySelector('button');
      if (f) try { f.focus({ preventScroll: true }); } catch (e) {}
    }, 60);
  }

  /* Posisi sorotan, penghalang, dan gelembung: diperbarui tiap frame */
  function layout() {
    raf = requestAnimationFrame(layout);
    const s = STEPS[idx]; if (!s) return;
    const el = s.target();
    const vw = window.innerWidth, vh = window.innerHeight;
    let r;
    if (el && el.getClientRects().length) {
      const b = el.getBoundingClientRect(), pad = s.mode === 'next' ? 8 : 6;
      r = { x: b.left - pad, y: b.top - pad, w: b.width + pad * 2, h: b.height + pad * 2 };
    } else r = { x: vw / 2, y: vh / 2, w: 0, h: 0 };
    if (el !== lastTarget) { lastTarget = el; root.classList.toggle('has-target', !!el); }
    // Sorotan lebih tinggi dari layar (HP): potong ke tepi layar supaya garis kuningnya tetap terlihat,
    // dan tampilkan petunjuk "geser layar"
    const tall = r.h > vh - 140;
    root.classList.toggle('is-tall', tall);
    if (r.h > 0) {
      const top0 = Math.max(r.y, 4), bot0 = Math.min(r.y + r.h, vh - 4);
      if (bot0 > top0) { r.y = top0; r.h = bot0 - top0; }
      const x0 = Math.max(r.x, 4), x1 = Math.min(r.x + r.w, vw - 4);
      if (x1 > x0) { r.x = x0; r.w = x1 - x0; }
    }
    spot.style.transform = 'translate(' + r.x + 'px,' + r.y + 'px)';
    spot.style.width = r.w + 'px'; spot.style.height = r.h + 'px';
    // penghalang di empat sisi lubang
    const x2 = r.x + r.w, y2 = r.y + r.h;
    const set = (b, x, y, w, h) => { b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.width = Math.max(0, w) + 'px'; b.style.height = Math.max(0, h) + 'px'; };
    set(blockers[0], 0, 0, vw, r.y);
    set(blockers[1], 0, y2, vw, vh - y2);
    set(blockers[2], 0, r.y, r.x, r.h);
    set(blockers[3], x2, r.y, vw - x2, r.h);
    // gelembung: di bawah, di atas, atau menempel di bawah layar
    // HP (<= 600px): gelembung selebar layar, menempel ke tepi dengan jarak 10px
    const small = vw <= 600, edge = small ? 10 : 12;
    const bw = small ? vw - edge * 2 : Math.min(340, vw - 24), bh = bubble.offsetHeight, gap = small ? 10 : 14;
    const safeB = vh - edge;
    let top;
    if (y2 + gap + bh <= safeB) top = y2 + gap;                  // di bawah sorotan
    else if (r.y - gap - bh >= edge) top = r.y - gap - bh;       // di atas sorotan
    else if (tall || s.mode === 'next') top = safeB - bh;        // sorotan besar: menempel di bawah layar
    else {
      // tombol yang harus diketuk tidak boleh tertutup: pilih sisi yang paling sedikit menutupi
      const coverBottom = Math.max(0, y2 - (safeB - bh)), coverTop = Math.max(0, (edge + bh) - r.y);
      top = coverBottom <= coverTop ? safeB - bh : edge;
    }
    const left = small ? edge : Math.min(Math.max(12, r.x + r.w / 2 - bw / 2), vw - bw - 12);
    bubble.style.width = bw + 'px';
    bubble.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)';
  }

  /* Cek kemajuan langkah (tab dibuka, toko dibuka, produk dibeli, ...) */
  function poll() {
    if (S.session !== session || !S.started || S.over) return finish(false, true);
    const s = STEPS[idx]; if (!s) return;
    const lostTo = s.lost && s.lost();
    if (lostTo) return go(STEPS.findIndex(x => x.id === lostTo));
    if (s.done && s.done()) return go(idx + 1);
    // Tombol yang harus diketuk tertutup elemen lain (mis. bar atas yang menempel): gulir lagi
    if (s.mode === 'tap' && !root.classList.contains('is-moving')) {
      const el = s.target();
      if (el && el.getClientRects().length && !covered.has(el)) {
        const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
        root.style.visibility = 'hidden';
        const hit = document.elementFromPoint(x, y);
        root.style.visibility = '';
        if (hit && !el.contains(hit) && !hit.contains(el)) { covered.add(el); ensureVisible(el); setTimeout(() => covered.delete(el), 800); }
      }
    }
  }
  const covered = new Set();

  function onClick(e) {   // langkah terakhir: selesai saat Lempar dadu diketuk
    const s = STEPS[idx];
    if (s && s.id === 'roll') { const el = s.target(); if (el && el.contains(e.target)) setTimeout(() => finish(true), 0); }
  }

  /* Tombol keyboard di luar sorotan diblokir (Spasi tidak melempar dadu, Esc tidak menutup toko) */
  function onKey(e) {
    if (!root) return;
    const s = STEPS[idx], el = s && s.target();
    const a = document.activeElement;
    const inside = a && ((el && el.contains(a)) || bubble.contains(a));
    if (e.key === 'Tab') return;
    // Pintasan global (Spasi = lempar dadu, R, panah, Esc) tidak boleh jalan selama tutorial.
    // Tombol yang disorot tetap bisa diaktifkan langsung dengan Enter/Spasi (aksi bawaan browser).
    e.stopImmediatePropagation();
    if (e.key === 'Escape' || !inside) e.preventDefault();
  }

  // keyboard.js mencegah Spasi "menekan" tombol saat bermain; selama tutorial Spasi boleh menekan tombol yang disorot
  function onKeyUp(e) { if (root && e.key !== 'Tab') e.stopImmediatePropagation(); }

  function start() {
    if (root) return;
    if (!S.started || S.over || !cur() || cur().ai) return;
    session = S.session;
    sheetMode = viaSheet();
    build();
    document.documentElement.dataset.tutorial = '1';
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('keyup', onKeyUp, true);
    document.addEventListener('click', onClick, true);
    requestAnimationFrame(() => root.classList.add('is-in'));
    go(0);
    layout();
    timer = setInterval(poll, 120);
  }

  function finish(markDone, silent) {
    if (!root) return;
    if (markDone || !silent) Store.set(DONE_KEY, true);
    cancelAnimationFrame(raf); clearInterval(timer);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('keyup', onKeyUp, true);
    document.removeEventListener('click', onClick, true);
    delete document.documentElement.dataset.tutorial;
    const r = root; root = null; idx = -1;
    r.classList.remove('is-in');
    setTimeout(() => r.remove(), reduce() ? 0 : 260);
    if (!silent && markDone && STEPS && typeof toast === 'function') toast(t('Tutorial selesai. Selamat bermain!'), 'ok', 'check');
  }

  /* Mulai otomatis: permainan baru pertama, setelah loading dan pemberitahuan giliran hilang */
  const baseStart = startGame;
  startGame = function () {
    const out = baseStart.apply(this, arguments);
    if (!Store.get(DONE_KEY, false)) {
      const sid = S.session, t0 = Date.now();
      const wait = setInterval(() => {
        if (S.session !== sid) return clearInterval(wait);
        if ($q('.turnbar') && Date.now() - t0 < 4000) return;
        clearInterval(wait);
        start();
      }, 150);
    }
    return out;
  };

  /* Ganti bahasa saat tutorial: teks gelembung ikut berubah */
  const baseLang = setLang;
  setLang = function () { const o = baseLang.apply(this, arguments); if (root && idx >= 0) render(); return o; };

  return {
    start: start,
    stop: () => finish(false, true),
    reset: () => Store.del(DONE_KEY),
    get active() { return !!root; }
  };
})();
