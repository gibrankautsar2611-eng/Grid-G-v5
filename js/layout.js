'use strict';

/* ===================== LAYOUT: hapus Catatan permainan, pindahkan Keterangan petak =====================
   - Panel "Catatan permainan" dan baris catatan terakhir (HP) dihapus. Fungsi log() tetap aman karena
     semua pemakaiannya sudah memeriksa elemen ada/tidak.
   - Panel "Keterangan petak" dipindah ke tab "Cara Main" (elemen #legend tetap sama, jadi tidak ada kode lain yang berubah). */
(function () {
  const logEl = document.getElementById('log');
  const logPanel = logEl && logEl.closest('.panel');
  if (logPanel) logPanel.remove();
  const last = document.getElementById('lastLog');
  if (last) last.remove();

  const legend = document.getElementById('legend');
  const legendPanel = legend && legend.closest('.panel');
  const howto = document.getElementById('view-howto');
  if (legend && howto) {
    const card = document.createElement('section');
    card.className = 'card card--pad doc legend-card';
    const h = document.createElement('h2');
    h.textContent = t('Arti setiap petak');
    card.appendChild(h);
    card.appendChild(legend);
    howto.appendChild(card);
    if (legendPanel) legendPanel.remove();
  }
})();
