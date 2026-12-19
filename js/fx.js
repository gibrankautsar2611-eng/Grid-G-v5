'use strict';

/* ===================== FX: piala 3D + konfeti, efek terjebak, pilihan bergeser =====================
   Dimuat PALING AKHIR. Membungkus endGame() tanpa mengubah file lain.
   Hapus <script src="js/fx.js"> dan <link href="css/fx.css"> untuk kembali ke tampilan lama.
   Semua angka bisa diatur di FX_CFG. */
const FX_CFG = {
  CONFETTI_COUNT: 170,      // jumlah kertas konfeti (dibagi dua sisi)
  CONFETTI_MS: 5200,        // lama hujan konfeti
  TROPHY_MS: 4200,          // lama piala tampil sebelum memudar (klik untuk menutup lebih cepat)
  TROPHY_LAYERS: 10,        // ketebalan 3D piala (jumlah lapisan)
  TRAP_SFX: true,           // bunyi menegangkan saat terjebak
  COLORS: ['#F5C400', '#FFDC5F', '#FFFDF0', '#2B5BD7', '#5A8AF5', '#E8493F', '#2FBF71']
};

/* ---------------- 1) Piala 3D + konfeti saat pemain (manusia) menang ---------------- */
const TROPHY_SVG =
  '<svg viewBox="0 0 120 140" aria-hidden="true">' +
  '<defs><linearGradient id="fxGold" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" stop-color="#FFF3B0"/><stop offset=".35" stop-color="#FFDC5F"/><stop offset=".7" stop-color="#F5C400"/><stop offset="1" stop-color="#B88A00"/></linearGradient></defs>' +
  '<path d="M30 14h60v30c0 22-13 38-30 38S30 66 30 44z" fill="url(#fxGold)"/>' +
  '<path d="M30 22H14c0 20 8 30 22 32M90 22h16c0 20-8 30-22 32" fill="none" stroke="url(#fxGold)" stroke-width="8" stroke-linecap="round"/>' +
  '<rect x="53" y="80" width="14" height="22" fill="url(#fxGold)"/>' +
  '<rect x="36" y="100" width="48" height="12" rx="4" fill="url(#fxGold)"/>' +
  '<rect x="28" y="112" width="64" height="18" rx="5" fill="#102A71"/>' +
  '<path d="M64 30l-12 20h9l-4 16 13-21h-9z" fill="#102A71"/>' +
  '<path d="M40 20c0 16 2 28 8 38" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>' +
  '</svg>';

function fxConfetti(ms) {
  const cv = document.createElement('canvas');
  cv.className = 'fx-confetti';
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 0, H = 0;
  const size = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);

  const parts = [];
  const n = rm() ? 40 : FX_CFG.CONFETTI_COUNT;
  const burst = (side, count, delay) => {
    for (let i = 0; i < count; i++) {
      const left = side < 0;
      const ang = (left ? -1 : 1) * (Math.PI * (0.06 + Math.random() * 0.22)); // miring ke tengah
      const sp = (H * 0.019) + Math.random() * (H * 0.012);
      parts.push({
        x: left ? -10 : W + 10, y: H + 10,
        vx: (left ? 1 : -1) * Math.abs(Math.sin(ang)) * sp * (0.9 + Math.random() * 0.7),
        vy: -Math.cos(ang) * sp,
        w: 6 + Math.random() * 7, h: 9 + Math.random() * 9,
        r: Math.random() * 6.28, vr: (Math.random() - .5) * .35,
        flip: Math.random() * 6.28, vf: .08 + Math.random() * .16,
        c: FX_CFG.COLORS[(Math.random() * FX_CFG.COLORS.length) | 0],
        round: Math.random() < .25, born: delay
      });
    }
  };
  // dua gelombang dari kiri-bawah dan kanan-bawah
  burst(-1, n * .3, 0); burst(1, n * .3, 0);
  burst(-1, n * .2, 650); burst(1, n * .2, 650);

  const t0 = performance.now();
  let raf = 0;
  const step = now => {
    const el = now - t0;
    ctx.clearRect(0, 0, W, H);
    const fade = el > ms - 900 ? Math.max(0, (ms - el) / 900) : 1;
    ctx.globalAlpha = fade;
    parts.forEach(p => {
      if (el < p.born) return;
      p.vy += 0.32;               // gravitasi
      p.vx *= 0.985; p.vy *= 0.985; // hambatan udara
      if (p.vy > 2.2) { p.vy = 2.2 + (p.vy - 2.2) * .9; p.x += Math.sin(p.flip) * 1.2; } // melayang saat jatuh
      p.x += p.vx; p.y += p.vy; p.r += p.vr; p.flip += p.vf;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.scale(1, Math.cos(p.flip));  // efek kertas berputar 3D
      ctx.fillStyle = p.c;
      if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 6.283); ctx.fill(); }
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (el < ms) raf = requestAnimationFrame(step);
    else { removeEventListener('resize', size); cv.remove(); }
  };
  raf = requestAnimationFrame(step);
  return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); cv.remove(); };
}

function fxTrophy(name) {
  const old = document.querySelector('.fx-win'); if (old) old.remove();
  const layers = [];
  for (let i = 0; i < FX_CFG.TROPHY_LAYERS; i++) {
    const z = (i - (FX_CFG.TROPHY_LAYERS - 1) / 2) * 1.6;
    const shade = i === FX_CFG.TROPHY_LAYERS - 1 ? '' : ' is-side';
    layers.push('<div class="fx-trophy__layer' + shade + '" style="transform:translateZ(' + z.toFixed(1) + 'px)">' + TROPHY_SVG + '</div>');
  }
  const el = document.createElement('div');
  el.className = 'fx-win';
  el.setAttribute('role', 'status');
  el.innerHTML =
    '<div class="fx-win__glow"></div>' +
    '<div class="fx-win__rays"></div>' +
    '<div class="fx-win__stage">' +
      '<div class="fx-trophy"><div class="fx-trophy__spin">' + layers.join('') + '</div></div>' +
      '<div class="fx-trophy__shadow"></div>' +
    '</div>' +
    '<div class="fx-win__text"><b>' + esc(t('Selamat!')) + '</b><span>' + esc(t('{name} menang!', { name: name })) + '</span>' +
    '<small>' + esc(t('Ketuk untuk menutup')) + '</small></div>';
  document.body.appendChild(el);

  let gone = false;
  const close = () => {
    if (gone) return; gone = true;
    el.classList.add('is-out');
    setTimeout(() => el.remove(), 600);
  };
  el.addEventListener('click', close);
  setTimeout(close, FX_CFG.TROPHY_MS);
}

function fxCelebrate(winner) {
  if (!winner || winner.ai) return;          // bot menang (mode lawan bot) = tanpa perayaan
  if (typeof Victory !== 'undefined') return;                // victory.js sudah menampilkan piala: jangan dobel
  fxTrophy(winner.name);
  fxConfetti(FX_CFG.CONFETTI_MS);
}

(function () {
  const baseEnd = endGame;
  endGame = function () {
    fxTrapOff();
    baseEnd.apply(this, arguments);
    const ranked = S.players.slice().sort((a, b) => b.score - a.score || b.assets.length - a.assets.length || b.kl - a.kl);
    setTimeout(() => fxCelebrate(ranked[0]), rm() ? 50 : 350);
  };
})();

/* ---------------- 2) Efek dramatis saat pemain terjebak ---------------- */
let fxTrapKey = null;
function fxTrapEl() {
  let el = document.getElementById('fxTrap');
  if (!el) {
    el = document.createElement('div');
    el.id = 'fxTrap'; el.className = 'fx-trap'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="fx-trap__edge"></div><div class="fx-trap__label">' +
      '<b></b><span></span></div>';
    document.body.appendChild(el);
  }
  return el;
}
function fxTrapOff() {
  const el = document.getElementById('fxTrap');
  if (el) el.classList.remove('is-on');
  document.documentElement.classList.remove('is-trapfx');
  fxTrapKey = null;
}
function fxTrapCheck() {
  const game = document.getElementById('game');
  const p = S.started && !S.over && game && !game.hidden ? cur() : null;
  const on = !!(p && p.inJail && !p.ai);
  if (!on) { if (fxTrapKey !== null) fxTrapOff(); return; }
  // satu "kejadian" = pemain ini, pada giliran ini, dengan hitungan percobaan ini
  const key = p.id + ':' + S.cur + ':' + (p.trapTurns || 0) + ':' + S.session;
  if (key === fxTrapKey) return;
  fxTrapKey = key;
  const el = fxTrapEl();
  el.querySelector('b').textContent = t('TERJEBAK');
  el.querySelector('span').textContent = p.name + ' · ' + t('Kamu terjebak di {place}!', { place: typeof trapPlace === 'function' ? trapPlace(p) : t('Zona Blackout') });
  el.classList.remove('is-on'); void el.offsetWidth; el.classList.add('is-on');
  document.documentElement.classList.add('is-trapfx');
  if (FX_CFG.TRAP_SFX && typeof Audio2 !== 'undefined') Audio2.play('tension');
}
setInterval(fxTrapCheck, 200);
(function () {
  const baseFinish = finishTurn;
  finishTurn = function () { fxTrapOff(); return baseFinish.apply(this, arguments); };
})();

/* ---------------- 3) Pilihan beranda (mode, skenario): sorotan bergeser dengan pegas ---------------- */
function fxSegPick(box) {
  if (box.querySelector('.seg-pick__thumb')) return;
  const th = document.createElement('span');
  th.className = 'seg-pick__thumb no-anim'; th.setAttribute('aria-hidden', 'true');
  box.insertBefore(th, box.firstChild);
  let prev = null;
  const place = () => {
    const inp = box.querySelector('input:checked');
    const lab = inp && inp.closest('.choice');
    if (!lab || !lab.offsetWidth) return;
    th.style.setProperty('--x', lab.offsetLeft + 'px');
    th.style.setProperty('--y', lab.offsetTop + 'px');
    th.style.setProperty('--w', lab.offsetWidth + 'px');
    th.style.setProperty('--h', lab.offsetHeight + 'px');
    if (prev && prev !== lab) {                       // arah geser untuk efek "membal" sedikit
      th.classList.remove('is-squish'); void th.offsetWidth; th.classList.add('is-squish');
    }
    prev = lab;
  };
  box.addEventListener('change', place);
  const snap = () => { th.classList.add('no-anim'); place(); requestAnimationFrame(() => requestAnimationFrame(() => th.classList.remove('no-anim'))); };
  if (window.ResizeObserver) new ResizeObserver(snap).observe(box);
  addEventListener('resize', snap);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(snap);
  snap();
}
document.querySelectorAll('.seg-pick').forEach(fxSegPick);
