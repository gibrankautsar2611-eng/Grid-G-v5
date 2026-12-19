'use strict';

/* ===================== EFEK KEMENANGAN =====================
   Piala naik dari bawah layar + konfeti ditembakkan dari pojok kiri-bawah dan kanan-bawah.
   Hanya tampil saat PEMAIN MANUSIA menang (bukan robot).
   Dipanggil dari endGame() di progress.js:  Victory.play(pemenang)
   Suara: kunci 'victory' (fanfare) dan 'confetti' (letupan) di AUDIO_SRC (config.js).
   Isi alamat file di config.js untuk memakai SFX sendiri; kosongkan untuk memakai suara bawaan. */
const VICTORY_FX = {
  enabled: true,
  respectReducedMotion: false,   // true = hormati pengaturan OS "kurangi gerakan" (tanpa konfeti, piala hanya memudar).
                                // Untuk menguji di Windows yang animasinya dimatikan, ubah sementara ke false.
  trophyMs: 3800,               // lama piala tampil
  confettiMs: 4200,             // lama maksimum konfeti
  perSide: 90,                  // jumlah keping konfeti per sisi (HP otomatis dikurangi)
  colors: ['#F5C400', '#FFDC5F', '#1FB58C', '#F0574A', '#4C90FF', '#FFFDF0']
};

const Victory = (function () {
  let root = null, cv = null, ctx = null, trophy = null, raf = 0, anim = null, timer = 0, running = false;

  const TROPHY_SVG =
    '<svg viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
    '<defs><linearGradient id="vtG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE98A"/><stop offset=".55" stop-color="#F5C400"/><stop offset="1" stop-color="#C99700"/></linearGradient></defs>' +
    '<path d="M30 28H14c-2 22 6 38 24 44" fill="none" stroke="#C99700" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M90 28h16c2 22-6 38-24 44" fill="none" stroke="#C99700" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M28 14h64v34c0 20-14 34-32 34S28 68 28 48z" fill="url(#vtG)" stroke="#001840" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M64 26L50 52h10l-4 20 18-28H64z" fill="#001840"/>' +
    '<rect x="53" y="80" width="14" height="22" rx="3" fill="url(#vtG)" stroke="#001840" stroke-width="3"/>' +
    '<path d="M36 112h48l-6-12H42z" fill="url(#vtG)" stroke="#001840" stroke-width="3" stroke-linejoin="round"/>' +
    '<rect x="30" y="112" width="60" height="24" rx="5" fill="#102A71" stroke="#001840" stroke-width="3"/>' +
    '<rect x="42" y="120" width="36" height="8" rx="3" fill="#F5C400"/>' +
    '</svg>';

  function build() {
    if (root) return;
    root = document.createElement('div');
    root.id = 'victoryFx'; root.hidden = true; root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '<canvas class="victory__cv"></canvas><div class="victory__trophy"><div class="victory__glow"></div>' + TROPHY_SVG + '</div>';
    document.body.appendChild(root);
    cv = root.querySelector('canvas'); ctx = cv.getContext('2d');
    trophy = root.querySelector('.victory__trophy');
  }

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function burst(parts, side, count) {
    const W = innerWidth, H = innerHeight, left = side === 'L';
    for (let i = 0; i < count; i++) {
      const ang = (left ? 62 : 118) + (Math.random() * 2 - 1) * 20;        // derajat dari sumbu x, mengarah ke atas
      const sp = (0.9 + Math.random() * 0.85) * H;                         // px/detik, menyesuaikan tinggi layar
      const a = ang * Math.PI / 180;
      parts.push({
        x: left ? -6 : W + 6, y: H + 6,
        vx: Math.cos(a) * sp, vy: -Math.sin(a) * sp,
        w: 6 + Math.random() * 6, h: 4 + Math.random() * 5,
        r: Math.random() * 6.28, vr: (Math.random() * 2 - 1) * 9,
        c: VICTORY_FX.colors[(Math.random() * VICTORY_FX.colors.length) | 0],
        round: Math.random() < 0.25, wob: Math.random() * 6.28
      });
    }
  }

  function runConfetti() {
    fit();
    const H = innerHeight, g = H * 1.5, drag = 0.55;
    const n = innerWidth < 600 ? Math.round(VICTORY_FX.perSide * 0.6) : VICTORY_FX.perSide;
    const parts = []; let last = performance.now(), t0 = last, second = false;
    burst(parts, 'L', n); burst(parts, 'R', n);
    (function frame(now) {
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      if (!second && now - t0 > 380) { second = true; burst(parts, 'L', Math.round(n * 0.7)); burst(parts, 'R', Math.round(n * 0.7)); Audio2.play('confetti'); }
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const k = Math.exp(-drag * dt);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.vx *= k; p.vy = p.vy * k + g * dt;
        p.x += p.vx * dt + Math.sin(p.wob += dt * 6) * 0.6; p.y += p.vy * dt; p.r += p.vr * dt;
        if (p.y > H + 30) { parts.splice(i, 1); continue; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 6.28); ctx.fill(); }
        else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (parts.length && now - t0 < VICTORY_FX.confettiMs && running) raf = requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, innerWidth, innerHeight); raf = 0; }
    })(last);
  }

  function runTrophy(still) {
    const H = innerHeight, rise = Math.round(H * 0.34), T = VICTORY_FX.trophyMs;
    const X = 'translateX(-50%) ';
    const kf = still
      ? [{ opacity: 0, transform: X + 'translateY(-' + rise + 'px)' }, { opacity: 1, offset: .15, transform: X + 'translateY(-' + rise + 'px)' }, { opacity: 1, offset: .8, transform: X + 'translateY(-' + rise + 'px)' }, { opacity: 0, transform: X + 'translateY(-' + rise + 'px)' }]
      : [{ opacity: 0, transform: X + 'translateY(120%) scale(.8)' },
         { opacity: 1, offset: .12, transform: X + 'translateY(40%) scale(.9)' },
         { opacity: 1, offset: .34, transform: X + 'translateY(-' + (rise + 26) + 'px) scale(1.08)', easing: 'cubic-bezier(.3,0,.3,1)' },
         { opacity: 1, offset: .46, transform: X + 'translateY(-' + rise + 'px) scale(1)' },
         { opacity: 1, offset: .62, transform: X + 'translateY(-' + (rise + 10) + 'px) scale(1.02) rotate(-2deg)' },
         { opacity: 1, offset: .78, transform: X + 'translateY(-' + rise + 'px) scale(1) rotate(2deg)' },
         { opacity: 0, transform: X + 'translateY(-' + (rise + 18) + 'px) scale(1)' }];
    anim = trophy.animate(kf, { duration: T, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' });
    anim.onfinish = stop;
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf); raf = 0;
    if (anim) { try { anim.cancel(); } catch (e) {} anim = null; }
    clearTimeout(timer);
    if (ctx) ctx.clearRect(0, 0, cv.width, cv.height);
    if (root) root.hidden = true;
  }

  function play(winner) {
    if (!VICTORY_FX.enabled) { Audio2.play('win'); return; }
    if (winner && winner.ai) { Audio2.play('win'); return; }   // robot menang: tanpa piala
    build(); stop();
    const calm = VICTORY_FX.respectReducedMotion && rm();
    root.hidden = false; running = true;
    Audio2.play('victory');
    runTrophy(calm);
    if (!calm) { Audio2.play('confetti'); runConfetti(); }
    timer = setTimeout(stop, Math.max(VICTORY_FX.trophyMs, VICTORY_FX.confettiMs) + 400);
  }

  window.addEventListener('resize', () => { if (running && cv) fit(); });
  return { play, stop };
})();
