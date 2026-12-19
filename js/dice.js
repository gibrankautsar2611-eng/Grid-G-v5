'use strict';

/* ===================== Dadu 3D (canvas) =====================
   - Digambar vektor di <canvas> dengan devicePixelRatio, jadi tepi dan titik dadu selalu halus.
   - Gerak: lemparan dengan pantulan berkurang, putaran dua sumbu yang melambat, lalu berhenti
     tepat di sisi hasil lemparan. Bayangan mengecil saat dadu naik.
   - Pencahayaan dihitung ulang tiap frame dari arah normal tiap sisi (tanpa gradasi warna).
   Pengaturan yang boleh diubah ada di blok DICE_CFG. */
const DICE_CFG = {
  DURATION: 1400,       // lama animasi lempar (ms)
  BOUNCES: [[0.50, 1.1], [0.33, 0.58], [0.21, 0.24], [0.13, 0.08]], // [detik, tinggi relatif ukuran dadu]
  SPIN_TURNS: [2.2, 3.4], // jumlah putaran penuh (min, maks)
  BODY: [255, 255, 252],  // warna badan dadu (putih)
  PIP: '#15130f',         // warna titik (hitam)
  LIGHT: [-0.3, -0.55, 0.78],
  CAM_PITCH: 0.8,        // kemiringan kamera (radian). Besar = dilihat lebih dari atas, kecil = lebih dari depan
  PERSPECTIVE: 6.5       // makin kecil makin kuat efek perspektifnya
};

const Dice3D = (() => {
  const FACES = {
    1: { n: [0, 0, 1],  u: [1, 0, 0],  v: [0, 1, 0] },
    6: { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
    3: { n: [1, 0, 0],  u: [0, 0, -1], v: [0, 1, 0] },
    4: { n: [-1, 0, 0], u: [0, 0, 1],  v: [0, 1, 0] },
    2: { n: [0, -1, 0], u: [1, 0, 0],  v: [0, 0, 1] },
    5: { n: [0, 1, 0],  u: [1, 0, 0],  v: [0, 0, -1] }
  };
  const PIPMAP = {
    1: [[0, 0]],
    2: [[-1, -1], [1, 1]],
    3: [[-1, -1], [0, 0], [1, 1]],
    4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
    6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]
  };

  /* ---------- matematika kecil ---------- */
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const qmul = (a, b) => [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]
  ];
  const qaxis = (ax, ang) => { const s = Math.sin(ang / 2), n = norm(ax); return [Math.cos(ang / 2), n[0] * s, n[1] * s, n[2] * s]; };
  const qfromto = (a, b) => {
    const d = dot(a, b);
    if (d > 0.999999) return [1, 0, 0, 0];
    if (d < -0.999999) {                       // berlawanan arah (mis. sisi 5 -> atas): putar 180 derajat pada sumbu yang tegak lurus a
      const ax = Math.abs(a[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], c = norm(cross(a, ax));
      return [0, c[0], c[1], c[2]];
    }
    const c = cross(a, b), q = [1 + d, c[0], c[1], c[2]], l = Math.hypot(q[0], q[1], q[2], q[3]);
    return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
  };
  const qmat = q => {
    const [w, x, y, z] = q;
    return [
      [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
      [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
      [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]
    ];
  };
  const mv = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  /* ---------- keadaan ---------- */
  let cv = null, ctx = null, W = 0, H = 0, dpr = 1, raf = 0, ro = null, token = 0;
  let dice = [{ q: [1, 0, 0, 0], x: 0.29, h: 0, face: 1 }, { q: [1, 0, 0, 0], x: 0.71, h: 0, face: 1 }];
  let live = null;   // data animasi yang sedang berjalan

  /* Dunia: sumbu "atas" = (0,-1,0). Dadu tergeletak di lantai dengan sisi hasil menghadap ke atas,
     diputar acak pada sumbu vertikal, lalu seluruh adegan dilihat dari kamera yang miring. */
  const UP = [0, -1, 0];
  const camQ = () => qaxis([1, 0, 0], -DICE_CFG.CAM_PITCH);
  function worldRest(face, yaw) { return qmul(qaxis(UP, yaw), qfromto(FACES[face].n, UP)); }

  function fit() {
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    const w = Math.max(120, Math.round(r.width)), h = Math.max(70, Math.round(r.height));
    dpr = Math.min(3, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    W = w; H = h;
    ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ---------- gambar ---------- */
  function roundRectPts(half, rad, n) {           // titik tepi persegi bersudut membulat (u,v) searah jarum jam
    const pts = [], c = [[half - rad, -(half - rad)], [half - rad, half - rad], [-(half - rad), half - rad], [-(half - rad), -(half - rad)]];
    const start = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
    for (let k = 0; k < 4; k++) for (let i = 0; i <= n; i++) {
      const a = start[k] + (Math.PI / 2) * (i / n);
      pts.push([c[k][0] + Math.cos(a) * rad, c[k][1] + Math.sin(a) * rad]);
    }
    return pts;
  }
  const OUTER = roundRectPts(0.5, 0.15, 7);
  const INNER = roundRectPts(0.425, 0.115, 7);
  const CIRCLE = (() => { const p = []; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; p.push([Math.cos(a), Math.sin(a)]); } return p; })();

  function drawDie(cx, cy, e, q, lift) {
    const M = qmat(q), cam = e * DICE_CFG.PERSPECTIVE, L = norm(DICE_CFG.LIGHT);
    const scale = 1 + lift * 0.1;
    const proj = p => {                              // p = koordinat lokal (satuan sisi dadu)
      const r = mv(M, p), X = r[0] * e * scale, Y = r[1] * e * scale, Z = r[2] * e * scale, k = cam / (cam - Z);
      return [cx + X * k, cy + Y * k, Z];
    };
    const vis = [];
    for (let f = 1; f <= 6; f++) {
      const F = FACES[f], n = mv(M, F.n);
      const c = mv(M, [F.n[0] * 0.5, F.n[1] * 0.5, F.n[2] * 0.5]);
      const toCam = [-c[0] * e * scale, -c[1] * e * scale, cam - c[2] * e * scale];
      if (dot(n, toCam) > 0) vis.push({ f, F, n, z: c[2] });
    }
    vis.sort((a, b) => a.z - b.z);
    const body = DICE_CFG.BODY;
    vis.forEach(v => {
      const lit = Math.max(0, dot(v.n, L));
      const b = 0.82 + 0.18 * lit;                       // ambient + difus (dijaga terang agar tetap putih)
      const shade = k => 'rgb(' + Math.round(body[0] * b * k) + ',' + Math.round(body[1] * b * k) + ',' + Math.round(body[2] * b * k) + ')';
      const at = (u, w, d) => proj([v.F.n[0] * (0.5 + (d || 0)) + v.F.u[0] * u + v.F.v[0] * w,
                                    v.F.n[1] * (0.5 + (d || 0)) + v.F.u[1] * u + v.F.v[1] * w,
                                    v.F.n[2] * (0.5 + (d || 0)) + v.F.u[2] * u + v.F.v[2] * w]);
      const poly = (pts, d) => { ctx.beginPath(); pts.forEach((p, i) => { const s = at(p[0], p[1], d); i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); }); ctx.closePath(); };
      /* pita tepi (agak gelap) */
      poly(OUTER, 0); ctx.fillStyle = shade(0.88); ctx.fill();
      ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.stroke();
      /* permukaan sisi */
      poly(INNER, 0.004); ctx.fillStyle = shade(1); ctx.fill();
      /* kilau tipis di tepi atas-kiri permukaan */
      ctx.save(); poly(INNER, 0.004); ctx.clip();
      ctx.lineWidth = Math.max(1, e * 0.035); ctx.strokeStyle = 'rgba(255,255,255,' + (0.35 + 0.4 * lit).toFixed(2) + ')';
      const a = at(-0.4, -0.4, 0.004), c2 = at(0.4, -0.4, 0.004), d2 = at(-0.4, 0.4, 0.004);
      ctx.beginPath(); ctx.moveTo(d2[0], d2[1]); ctx.lineTo(a[0], a[1]); ctx.lineTo(c2[0], c2[1]); ctx.stroke();
      ctx.restore();
      /* titik */
      PIPMAP[v.f].forEach(pp => {
        const u0 = pp[0] * 0.245, w0 = pp[1] * 0.245, r = 0.082;
        ctx.beginPath();
        CIRCLE.forEach((cp, i) => { const s = at(u0 + cp[0] * r, w0 + cp[1] * r, 0.004); i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); });
        ctx.closePath(); ctx.fillStyle = DICE_CFG.PIP; ctx.fill();
        /* pantulan halus di dasar lubang */
        ctx.beginPath();
        CIRCLE.forEach((cp, i) => { const s = at(u0 + 0.012 + cp[0] * r * 0.55, w0 + 0.02 + cp[1] * r * 0.4, 0.004); i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); });
        ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill();
      });
    });
  }

  function drawShadow(cx, floorY, e, h, squash) {
    const k = Math.max(0.35, 1 - h * 0.26), a = 0.34 * (1 - Math.min(0.8, h * 0.4));
    ctx.save();
    ctx.translate(cx, floorY);
    ctx.scale(1, Math.max(0.3, squash * 0.62));
    for (let i = 0; i < 5; i++) {                    // lapisan tipis = tepi bayangan lembut tanpa filter blur
      const r = e * (0.5 + i * 0.075) * k * (1 + h * 0.12);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,' + (a * (0.2 + 0.1 * (4 - i)) ).toFixed(3) + ')';
      ctx.fill();
    }
    ctx.restore();
  }

  function render() {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    const e = Math.min(W * 0.2, H * 0.3);
    const cp = Math.cos(DICE_CFG.CAM_PITCH), sp = Math.sin(DICE_CFG.CAM_PITCH);
    const floorY = H - e * 0.76;
    dice.forEach(d => {
      const cx = W * d.x, restY = floorY - e * 0.5 * cp;
      drawShadow(cx, floorY, e, d.h, sp);
      drawDie(cx, restY - d.h * e * (cp + 0.2), e, d.q, d.h);
    });
  }

  /* ---------- animasi ---------- */
  function bounceHeight(t) {                         // t dalam detik
    let s = 0;
    for (const [dur, hh] of DICE_CFG.BOUNCES) {
      if (t < s + dur) { const u = (t - s) / dur; return hh * 4 * u * (1 - u); }
      s += dur;
    }
    return 0;
  }
  function step(now) {
    if (!live) return;
    const t = (now - live.t0) / 1000, D = DICE_CFG.DURATION / 1000;
    const p = Math.min(1, t / D), k = Math.pow(1 - p, 2.1);
    live.items.forEach((it, i) => {
      const d = dice[i];
      d.h = bounceHeight(t);
      d.x = it.restX + it.dx * (1 - easeOut(p));
      const s1 = qaxis(it.a1, it.th1 * k), s2 = qaxis(it.a2, it.th2 * k);
      d.q = qmul(camQ(), qmul(s1, qmul(s2, it.qWorld)));
    });
    render();
    if (p < 1) { raf = requestAnimationFrame(step); return; }
    dice.forEach((d, i) => { d.q = qmul(camQ(), live.items[i].qWorld); d.h = 0; d.x = live.items[i].restX; });
    render();
    const cb = live.done; live = null; raf = 0;
    if (cb) cb();
  }

  return {
    mount(sel) {
      cv = typeof sel === 'string' ? document.querySelector(sel) : sel;
      if (!cv) return;
      if (ro) ro.disconnect();
      fit();
      if (window.ResizeObserver) { ro = new ResizeObserver(() => { fit(); render(); }); ro.observe(cv); }
      window.addEventListener('resize', () => { fit(); render(); });
    },
    show(a, b) {                                      // tampilkan dadu diam
      cancelAnimationFrame(raf); live = null; raf = 0;
      [a, b].forEach((f, i) => { dice[i].face = f; dice[i].h = 0; dice[i].x = i ? 0.71 : 0.29; dice[i].q = qmul(camQ(), worldRest(f, i ? 0.55 : -0.4)); });
      if (cv) { fit(); render(); cv.setAttribute('aria-label', t('Hasil dadu: {a} dan {b}', { a: a, b: b })); }
    },
    roll(a, b, done) {                                // kembalikan lama animasi (ms)
      if (!cv) { if (done) done(); return 0; }
      cancelAnimationFrame(raf); live = null;
      fit();
      const reduce = typeof rm === 'function' && rm();
      if (reduce) { this.show(a, b); if (done) setTimeout(done, 0); return 0; }
      const items = [a, b].map((f, i) => {
        const seed = { yaw: rnd(-0.9, 0.9) };
        const restX = i ? 0.71 : 0.29;
        return {
          restX, dx: (i ? 1 : -1) * rnd(0.06, 0.16),
          qWorld: worldRest(f, seed.yaw),
          a1: norm([rnd(-1, 1), rnd(-1, 1), rnd(-0.4, 0.4)]), a2: norm([rnd(-0.5, 0.5), rnd(-1, 1), rnd(-1, 1)]),
          th1: Math.PI * 2 * rnd(DICE_CFG.SPIN_TURNS[0], DICE_CFG.SPIN_TURNS[1]) * (Math.random() < 0.5 ? -1 : 1),
          th2: Math.PI * 2 * rnd(1, 2) * (Math.random() < 0.5 ? -1 : 1)
        };
      });
      dice[0].face = a; dice[1].face = b;
      live = { t0: performance.now(), items, done };
      cv.setAttribute('aria-label', t('Dadu sedang dilempar'));
      raf = requestAnimationFrame(step);
      return DICE_CFG.DURATION;
    },
    finish() { cv && cv.setAttribute('aria-label', t('Hasil dadu: {a} dan {b}', { a: dice[0].face, b: dice[1].face })); },
    redraw() { fit(); render(); }
  };
})();