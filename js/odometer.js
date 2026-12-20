'use strict';
/* =====================================================================
   Odometer: angka di tab Data & Progres berputar seperti mesin kasino.
   - Bekerja otomatis pada setiap elemen .num di tab Data (cincin, kartu
     statistik, skor permainan terakhir, dan daftar #progressKv).
   - Diputar ulang setiap kali tab Data dibuka atau isinya diperbarui.
   - Hanya digit yang berputar; tanda lain (":" dan "%") tetap diam.
   - Mengikuti pengaturan "kurangi gerakan" (langsung tampil angka akhir).
   Atur kecepatan lewat ODO di bawah.
   ===================================================================== */
const ODO = {
  SPINS: 2,        // berapa putaran penuh 0-9 sebelum berhenti
  BASE: 900,       // lama putaran reel pertama (ms)
  STEP: 180        // tambahan waktu tiap reel berikutnya (ms), efek berhenti bergiliran
};

(function () {
  const reduce = () => (typeof rm === 'function' && rm()) ||
    (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  function build(dd) {
    const text = dd.textContent.trim();
    dd.setAttribute('aria-label', text);
    const wrap = document.createElement('span');
    wrap.className = 'odo';
    wrap.setAttribute('aria-hidden', 'true');
    let reel = 0;
    for (const ch of text) {
      if (/\d/.test(ch)) {
        const d = +ch, box = document.createElement('span'), strip = document.createElement('span');
        box.className = 'odo__d'; strip.className = 'odo__strip';
        let h = '';
        for (let i = 0; i < ODO.SPINS * 10 + d + 1; i++) h += '<span>' + (i % 10) + '</span>';
        strip.innerHTML = h;
        strip.dataset.end = ODO.SPINS * 10 + d;
        strip.dataset.reel = reel++;
        box.appendChild(strip); wrap.appendChild(box);
      } else {
        const s = document.createElement('span');
        s.className = 'odo__sep'; s.textContent = ch;
        wrap.appendChild(s);
      }
    }
    dd.textContent = '';
    dd.appendChild(wrap);
    dd.dataset.odo = text;
  }

  function spin(dd) {
    if (dd.dataset.odo == null) build(dd);
    const strips = dd.querySelectorAll('.odo__strip');
    const still = reduce();
    strips.forEach(s => { s.style.transition = 'none'; s.style.transform = 'translateY(' + (still ? -s.dataset.end : 0) + 'em)'; });
    if (still) return;
    void dd.offsetHeight; // paksa reflow agar posisi awal terpasang
    strips.forEach(s => {
      const dur = ODO.BASE + s.dataset.reel * ODO.STEP;
      s.style.transition = 'transform ' + dur + 'ms cubic-bezier(.17,.84,.32,1.08)';
      s.style.transform = 'translateY(' + (-s.dataset.end) + 'em)';
    });
  }

  // all=true: putar ulang semua (saat tab dibuka); false: hanya angka baru
  function run(all) {
    const view = document.getElementById('view-data');
    if (!view || view.hidden) return;
    view.querySelectorAll('.num').forEach(el => {
      if (!el.children.length && /\d/.test(el.textContent)) spin(el);
      else if (all && el.dataset.odo != null) spin(el);
    });
  }

  function init() {
    const view = document.getElementById('view-data');
    if (!view) return;
    let queued = 0;
    const later = all => {
      if (queued) { queued = Math.max(queued, all ? 2 : 1); return; }
      queued = all ? 2 : 1;
      requestAnimationFrame(() => { const a = queued === 2; queued = 0; run(a); });
    };
    new MutationObserver(() => later(false)).observe(view, { childList: true, subtree: true });
    new MutationObserver(() => later(true)).observe(view, { attributes: true, attributeFilter: ['hidden'] });
    later(true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
