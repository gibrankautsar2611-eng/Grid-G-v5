'use strict';

/* ===================== NAV: indikator tab yang meluncur =====================
   Membuat satu pil (.nav__spot) di dalam #nav yang berpindah ke tab dengan aria-selected="true".
   Dimuat paling akhir; hapus <script src="js/nav.js"> untuk kembali ke tampilan lama. */
(function () {
  const nav = document.getElementById('nav');
  if (!nav) return;
  const spot = document.createElement('span');
  spot.className = 'nav__spot no-anim';
  spot.setAttribute('aria-hidden', 'true');
  nav.insertBefore(spot, nav.firstChild);

  let first = true;
  function place() {
    const on = nav.querySelector('.nav__btn[aria-selected="true"]');
    if (!on || !on.offsetWidth) return;                 // nav sedang disembunyikan
    const w = Math.min(nav.clientWidth, on.offsetWidth + 10);
    const x = Math.max(0, Math.min(nav.clientWidth - w, on.offsetLeft + on.offsetWidth / 2 - w / 2));
    spot.style.setProperty('--x', x + 'px');
    spot.style.setProperty('--w', w + 'px');
    if (first) {                                        // posisi awal tanpa animasi
      first = false;
      requestAnimationFrame(() => { spot.classList.remove('no-anim'); spot.classList.add('is-ready'); });
    }
  }
  function tips() {                                     // nama tab untuk tooltip di layar kecil
    nav.querySelectorAll('.nav__btn').forEach(b => {
      const s = b.querySelector('span'); if (s) b.dataset.tooltip = s.textContent.trim();
    });
  }

  new MutationObserver(place).observe(nav, { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => { spot.classList.add('no-anim'); place(); requestAnimationFrame(() => spot.classList.remove('no-anim')); tips(); });
    ro.observe(nav);
    nav.querySelectorAll('.nav__btn').forEach(b => ro.observe(b));
  }
  window.addEventListener('resize', place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { place(); tips(); });

  const lang = document.getElementById('btnLang');
  if (lang) new MutationObserver(() => { lang.classList.remove('is-swap'); void lang.offsetWidth; lang.classList.add('is-swap'); }).observe(lang, { childList: true });

  document.querySelectorAll('.tools .iconbtn').forEach(b => {   // tooltip tombol menu dari aria-label (ikut bahasa)
    const set = () => { b.dataset.tooltip = b.getAttribute('aria-label') || ''; };
    b.addEventListener('pointerenter', set); b.addEventListener('focus', set); set();
  });

  tips(); place();
})();
