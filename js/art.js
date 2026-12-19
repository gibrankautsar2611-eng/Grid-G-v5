'use strict';

/* ===================== ILUSTRASI SEMENTARA =====================
   Gambar placeholder (SVG buatan sendiri) ditaruh di assets/img/art/. Untuk menggantinya:
   1) Simpan gambar baru (PNG/WebP/SVG) di folder yang sama, atau di mana saja di proyek.
   2) Ubah alamat file di objek ART di bawah ini. Contoh: hero: 'assets/img/art/hero-baru.png'
   Ukuran yang disarankan: hero 480x300, lainnya 400x160 (perbandingan lebar:tinggi sama agar tidak terpotong).
   Mematikan satu gambar: isi alamatnya dengan '' (kosong). */
const ART = {
  hero:      'assets/img/art/hero.svg',        // beranda
  situation: 'assets/img/art/situation.svg',   // kartu pertanyaan / situasi
  event:     'assets/img/art/event.svg',       // kartu peristiwa
  store:     'assets/img/art/store.svg',       // Toko Siaga
  community: 'assets/img/art/community.svg',   // aksi komunitas
  blackout:  'assets/img/art/blackout.svg',    // layar blackout / kabel putus
  victory:   'assets/img/art/victory.svg'      // layar hasil permainan
};

(function () {
  const img = key => ART[key] ? '<img src="' + ART[key] + '" alt="" decoding="async" draggable="false">' : '';

  /* beranda */
  const hero = document.querySelector('.hero');
  if (hero && ART.hero && !hero.querySelector('.hero__art')) hero.insertAdjacentHTML('beforeend', '<div class="hero__art">' + img('hero') + '</div>');

  /* kartu / toko / hasil: dipasang di atas isi modal */
  const modalRoot = document.getElementById('modalRoot');
  const byLabel = { 'Kartu permainan': 'situation', 'Pertanyaan siaga': 'situation', 'Kartu situasi': 'situation', 'Kartu peristiwa': 'event', 'Toko Siaga': 'store', 'Aksi komunitas': 'community', 'Hasil permainan': 'victory' };
  if (modalRoot) {
    new MutationObserver(() => {
      const m = modalRoot.querySelector('.modal');
      if (!m || m.querySelector('.modal__art')) return;
      const key = byLabel[m.dataset.label || m.getAttribute('aria-label')];
      if (key && ART[key]) m.insertAdjacentHTML('afterbegin', '<div class="modal__art">' + img(key) + '</div>');
    }).observe(modalRoot, { childList: true });
  }

  /* layar blackout / kabel putus (teks disesuaikan dengan aturan angka 6) */
  const fx = document.getElementById('fxRoot');
  if (fx) {
    new MutationObserver(muts => muts.forEach(mu => mu.addedNodes.forEach(n => {
      if (n.nodeType !== 1 || !n.classList.contains('blackout')) return;
      const inner = n.querySelector('.blackout__in'); if (!inner || inner.querySelector('.blackout__art')) return;
      if (ART.blackout) inner.insertAdjacentHTML('afterbegin', '<div class="blackout__art">' + img('blackout') + '</div>');
      const title = inner.querySelector('b'), span = inner.querySelector('span');
      if (!title || !span || typeof RULES === 'undefined') return;
      const tail = RULES.TRAP_MAX_TURNS > 0 ? t(' (paling lama {max} giliran)', { max: RULES.TRAP_MAX_TURNS }) : '';
      span.textContent = n.dataset.kind === 'cut'
        ? t('Bidakmu terjebak di petak Kabel Putus. Kamu perlu jumlah dadu {need} atau lebih untuk keluar. Jangan dekati kabel putus, lalu lapor ke PLN 123.', { need: RULES.TRAP_NEEDED })
        : t('Listrik padam total. Kamu bisa keluar kalau jumlah kedua dadu {need} atau lebih{tail}.', { need: RULES.TRAP_NEEDED, tail: tail });
    }))).observe(fx, { childList: true });
  }
})();
