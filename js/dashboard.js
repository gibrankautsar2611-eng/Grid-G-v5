'use strict';

/* ===== Dashboard progres (tab Data) =====
   Dimuat setelah rules.js. Membungkus renderProgress() dari progress.js. */
const DASH_ID = {
  title: 'Ringkasan progresmu',
  acc: 'Jawaban benar',
  accSub: 'jawaban benar',
  score: 'Skor terakhir',
  scoreSub: 'dari skor terbaik',
  time: 'Waktu bermain',
  total: 'Total',
  avg: 'Rata-rata per permainan',
  plays: 'Jumlah permainan',
  recent: 'Permainan terakhir',
  empty: 'Belum ada permainan. Selesaikan satu permainan, lalu lihat progresmu di sini.',
  win: 'Menang',
  done: 'Selesai'
};
const DASH_T = {};
Object.keys(DASH_ID).forEach(k => Object.defineProperty(DASH_T, k, { get() { return t(DASH_ID[k]); } }));
const DASH_C = 2 * Math.PI * 42;

function dashRing(cls, pct, big, label, sub) {
  const p = Math.max(0, Math.min(100, pct));
  return '<div class="dring ' + cls + '">' +
    '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    '<circle class="dring__bg" cx="50" cy="50" r="42"/>' +
    '<circle class="dring__fg" cx="50" cy="50" r="42" data-pct="' + p + '" style="stroke-dasharray:0 ' + DASH_C.toFixed(1) + '"/>' +
    '</svg>' +
    '<div class="dring__txt"><b class="num">' + big + '</b><small>' + sub + '</small></div>' +
    '<span class="dring__lbl">' + label + '</span></div>';
}

function dashHtml() {
  const t = Progress.totals || {};
  const g = Progress.games || [];
  const acc = t.answered ? Math.round((t.correct / t.answered) * 100) : 0;
  const last = g[0] ? g[0].score : 0;
  const best = t.bestScore || 0;
  const scorePct = best ? Math.round((last / best) * 100) : 0;
  const plays = t.plays || 0;
  const avgMs = plays ? Math.round((t.totalMs || 0) / plays) : 0;

  let h = '<h3>' + DASH_T.title + '</h3><div class="dash__rings">' +
    dashRing('dring--a', acc, acc + '%', DASH_T.acc, (t.correct || 0) + '/' + (t.answered || 0) + ' ' + DASH_T.accSub) +
    dashRing('dring--b', scorePct, last, DASH_T.score, best ? scorePct + '% ' + DASH_T.scoreSub + ' (' + best + ')' : '-') +
    '</div>' +
    '<div class="dash__stats">' +
    '<div class="dstat"><span>' + DASH_T.total + '</span><b class="num">' + fmtTime(t.totalMs || 0) + '</b></div>' +
    '<div class="dstat"><span>' + DASH_T.avg + '</span><b class="num">' + fmtTime(avgMs) + '</b></div>' +
    '<div class="dstat"><span>' + DASH_T.plays + '</span><b class="num">' + plays + '</b></div>' +
    '</div>' +
    '<h3 class="dash__sub">' + DASH_T.recent + '</h3>';

  if (!g.length) return h + '<p class="hint">' + DASH_T.empty + '</p>';

  const maxScore = Math.max.apply(null, g.slice(0, 5).map(x => x.score || 0).concat([1]));
  h += '<ul class="dlist">' + g.slice(0, 5).map(x => {
    const w = Math.round(((x.score || 0) / maxScore) * 100);
    return '<li><div class="dlist__top"><span>' + esc(new Date(x.at).toLocaleDateString(I18N.lang === 'en' ? 'en-GB' : 'id-ID')) + ' · ' + fmtTime(x.ms || 0) +
      '</span><b class="num">' + (x.score || 0) + '</b></div>' +
      '<div class="dbar"><i data-w="' + w + '" style="width:0"></i></div>' +
      '<small>' + (x.win ? DASH_T.win : DASH_T.done) + ' · ' + (x.correct || 0) + '/' + (x.answered || 0) + '</small></li>';
  }).join('') + '</ul>';
  return h;
}

function renderDashboard() {
  const art = document.querySelector('#view-data .card:not(.resume-card)');
  if (!art) return;
  let box = document.getElementById('dash');
  if (!box) {
    box = document.createElement('section');
    box.id = 'dash';
    box.className = 'card card--pad doc dash';
    art.parentNode.insertBefore(box, art);
  }
  box.innerHTML = dashHtml();
  // animasi isi bertahap
  requestAnimationFrame(() => requestAnimationFrame(() => {
    box.querySelectorAll('.dring__fg').forEach((c, i) => {
      const v = (parseFloat(c.dataset.pct) / 100) * DASH_C;
      c.style.transitionDelay = (i * 150) + 'ms';
      c.style.strokeDasharray = v.toFixed(1) + ' ' + DASH_C.toFixed(1);
    });
    box.querySelectorAll('.dbar i').forEach((b, i) => {
      b.style.transitionDelay = (i * 80) + 'ms';
      b.style.width = b.dataset.w + '%';
    });
  }));
}

(function () {
  const old = renderProgress;
  renderProgress = function () {
    old.apply(this, arguments);
    try { renderDashboard(); } catch (e) { console.warn('dashboard', e); }
  };
  document.addEventListener('click', function (e) {
    const b = e.target.closest('[data-view="data"], [data-go="data"]');
    if (b) setTimeout(renderDashboard, 60);
  });
  try { renderDashboard(); } catch (e) {}
})();