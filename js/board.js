'use strict';

/* ===================== Papan ===================== */
function buildBoard() {
  const b = $('#board'); if (!b) return;
  let html = '';
  boardSpaces.forEach(s => {
    const p = gridPos(s.id), t = TYPE[s.type];
    html += '<button class="tile' + (CORNERS.indexOf(s.id) >= 0 ? ' is-corner' : '') + '" type="button" id="tile' + s.id +
      '" data-tile="' + s.id + '" style="grid-row:' + p[0] + ';grid-column:' + p[1] + ';--tc:' + t.c + '"' +
      ' title="' + esc(s.name + ': ' + t.label) + '" aria-label="' + esc(s.name + ', ' + t.label) + '">' +
      '<span class="tile__ic">' + ic(spaceIcon(s)) + '</span>' +
      '<span class="tile__name">' + esc(s.short) + '</span>' +
      '<span class="tile__tokens"></span></button>';
  });
  /* Selamatkan #stage sebelum papan ditimpa; kalau tidak, panel dadu ikut terhapus */
  const keep = $('#stage');
  if (keep) document.body.appendChild(keep);
  b.innerHTML = html;
  placeStage();
}
/* Ganti bahasa di tengah permainan: petak hanya digambar sekali saat mulai (buildBoard),
   jadi nama petak dan nama bawaan pemain diterjemahkan ulang di tempat, tanpa menggambar
   ulang papan (bidak dan panel dadu tetap di posisinya). Dipanggil dari relocalize (main.js). */
function relabelBoard() {
  boardSpaces.forEach(s => {
    const el = document.getElementById('tile' + s.id); if (!el) return;
    const t0 = TYPE[s.type] || {};
    const nm = el.querySelector('.tile__name');
    if (nm) { nm.textContent = s.short; delete nm.dataset.hy; }   // data-hy: penggalan suku kata (mobile-board.js) dihitung ulang
    el.title = s.name + ': ' + t0.label;
    el.setAttribute('aria-label', s.name + ', ' + t0.label);
  });
  // Nama bawaan (Kamu, Robot Sumatra, Pemain 2, ...) ikut bahasa; nama yang diketik pemain tidak diubah
  const defaults = ['Kamu', 'Robot Sumatra', 'Robot Kalimantan', 'Robot Sulawesi'].map(k => ({ k: k }))
    .concat([1, 2, 3, 4].map(n => ({ k: 'Pemain {n}', n: n })));
  const say = (d, lang) => {
    const base = lang === 'en' && EN[d.k] !== undefined ? EN[d.k] : d.k;
    return base.replace('{n}', d.n);
  };
  (S.players || []).forEach(p => {
    const d = defaults.filter(x => p.name === say(x, 'id') || p.name === say(x, 'en'))[0];
    if (d) p.name = say(d, I18N.lang);
  });
}
function buildLegend() {
  const el = $('#legend'); if (!el) return;
  el.innerHTML = Object.keys(TYPE).map(k => {
    const t = TYPE[k];
    return '<li style="--tc:' + t.c + '"><i></i><span><b>' + esc(t.label) + '</b>: ' + esc(t.about) + '</span></li>';
  }).join('');
}
function buildTileTable() {
  const el = $('#tileTable'); if (!el) return;
  el.innerHTML = Object.keys(TYPE).map(k => '<tr><td><b>' + esc(TYPE[k].label) + '</b></td><td>' + esc(TYPE[k].about) + '</td></tr>').join('');
}

/* ===================== Render ===================== */
function renderTokens(hopId, landId) {
  $$('.tile__tokens').forEach(t => { t.innerHTML = ''; });
  S.players.forEach(p => {
    const host = $('#tile' + p.pos + ' .tile__tokens'); if (!host) return;
    const cls = (p.id === hopId ? 'is-hop' : '') + (p.id === landId ? ' is-land' : '') + (cur() && p.id === cur().id && S.started && !S.over ? ' is-turn' : '');
    host.insertAdjacentHTML('beforeend', tokenHTML(S.shape, p.id, cls, p.name));
  });
  if (landId != null) {                                 // petak berdenyut saat bidak mendarat
    const lp = S.players.find(x => x.id === landId), lt = lp && $('#tile' + lp.pos);
    if (lt) { lt.classList.remove('is-pulse'); void lt.offsetWidth; lt.classList.add('is-pulse'); setTimeout(() => lt.classList.remove('is-pulse'), 800); }
  }
  $$('.tile').forEach(t => t.classList.remove('is-active'));
  const p = cur();
  if (p && S.started && !S.over) { const t = $('#tile' + p.pos); if (t) t.classList.add('is-active'); }
}
function setStage(space) {
  const t = TYPE[space.type];
  const ty = $('#stageType'), ti = $('#stageTitle'), de = $('#stageDesc');
  if (ty) { ty.textContent = t.label; ty.style.setProperty('--tc', t.c); }
  if (ti) ti.textContent = space.name;
  if (de) de.textContent = space.desc;
}
function renderHud() {
  const p = cur(); if (!p) return;
  const tk = $('#hudToken'); if (tk) tk.outerHTML = tokenHTML(S.shape, p.id, '', p.name).replace('class="tk ', 'id="hudToken" class="tk ');
  const nm = $('#hudName'); if (nm) nm.textContent = S.over ? t('Permainan selesai') : p.name;
  const lp = $('#hudLap'); if (lp) lp.textContent = Math.min(p.laps, S.targetLaps) + '/' + S.targetLaps;
  const bo = $('#hudBo'); if (bo) bo.textContent = t('{n} jam', { n: S.bo });
  const st = $('#stageTurn'); if (st) st.textContent = S.over ? t('Permainan selesai') : t('Giliran {name}', { name: p.name });
  const stk = $('#stageToken'); if (stk) stk.outerHTML = tokenHTML(S.shape, p.id, '', p.name).replace('class="tk ', 'id="stageToken" class="tk ');
}
function renderPlayers() {
  const el = $('#players'); if (!el) return;
  el.innerHTML = S.players.map((p, i) => {
    const needs = p.profile.needs.map(id => {
      const has = p.assets.indexOf(id) >= 0, a = assetById(id);
      return '<li class="' + (has ? 'has' : '') + '" title="' + t(has ? 'Sudah punya' : 'Belum punya') + '">' + ic(has ? 'check' : ASSET_ICON[id]) + esc(a.name) + '</li>';
    }).join('');
    return '<article class="pcard' + (i === S.cur && !S.over ? ' is-turn' : '') + '" style="--pc:var(--p' + p.id + ')">' +
      '<div class="pcard__head">' + tokenHTML(S.shape, p.id) +
      '<div class="pcard__id"><b>' + esc(p.name) + '</b><span>' + ic(PROFILE_ICON['p' + p.id]) + esc(p.profile.name) + '</span></div>' +
      (p.ai ? '<span class="chip">' + t('Robot') + '</span>' : '') + '</div>' +
      '<dl class="pcard__stats"><div><dt>KL</dt><dd class="num" data-k="kl">' + p.kl + '</dd></div>' +
      '<div><dt>' + t('Skor') + '</dt><dd class="num" data-k="score">' + p.score + '</dd></div>' +
      '<div><dt>' + t('Putaran') + '</dt><dd class="num">' + Math.min(p.laps, S.targetLaps) + '/' + S.targetLaps + '</dd></div></dl>' +
      '<ul class="needs" aria-label="' + esc(t('Aset yang dibutuhkan {name}', { name: p.profile.name })) + '">' + needs + '</ul></article>';
  }).join('');
    let n = 0;
  $$('.pcard', el).forEach((card, i) => {
    const p = S.players[i], prev = S.shown[p.id] || {};
    ['kl', 'score'].forEach(k => {
            if (prev[k] !== undefined && prev[k] !== p[k]) {
        const dd = $('[data-k="' + k + '"]', card); if (dd) dd.classList.add('bump');
        showDelta(p, p[k] - prev[k], k === 'kl' ? 'KL' : 'skor', n++);   // unit dipakai sebagai kunci; teksnya diterjemahkan di showDelta
      }
    });
    S.shown[p.id] = { kl: p.kl, score: p.score };
  });
  renderHud();
  renderStrip();
}
function renderStrip() {
  const el = $('#pstrip'); if (!el) return;
  el.style.setProperty('--n', S.players.length);
  el.innerHTML = S.players.map((p, i) =>
    '<div class="pchip' + (i === S.cur && !S.over ? ' is-turn' : '') + '" style="--pc:var(--p' + p.id + ')" title="' + esc(p.name) + '">' +
    tokenHTML(S.shape, p.id, '', p.name) +
    '<span class="pchip__kl"><b>' + p.kl + '</b> KL</span>' +
    '<span class="pchip__v"><b>' + p.score + '</b> ' + t('skor') + '</span></div>').join('');
}
function renderControls() {
  const p = cur(), human = p && !p.ai && !S.over;
  const roll = $('#btnRoll'), store = $('#btnStore'), hint = $('#stageHint');
  if (!roll || !store) return;
  roll.disabled = !human || S.busy || S.modalOpen;
  store.disabled = !human || S.moving || S.modalOpen || S.over || (S.busy && !S.storeFromTile);
  if (hint) hint.textContent = S.over ? t('Permainan selesai.') : !p ? '' : p.ai ? t('Robot sedang bermain…') : S.busy ? '' : t('Tekan Lempar dadu untuk jalan.');
}
function log(msg, type) {
  S.log.unshift({ msg: msg, type: type || '' });
  S.log = S.log.slice(0, 50);
  const el = $('#log'); if (el) el.innerHTML = S.log.map(l => '<li class="' + l.type + '">' + esc(l.msg) + '</li>').join('');
  const ll = $('#lastLog'); if (ll) ll.textContent = msg;
}
function refresh() { renderPlayers(); renderControls(); }

function showTurnNotice() {
  const p = cur(); if (!p || S.over) return;
  const host = $('#fxRoot');
  const old = $('.turnbar'); if (old) old.remove();
  const el = document.createElement('div');
  el.className = 'turnbar';
  el.innerHTML = '<div class="turnbar__card">' + tokenHTML(S.shape, p.id) + '<div><span>' + t('Giliran') + '</span><b>' + esc(p.name) + '</b></div></div>';
  host.appendChild(el);
  clearTimeout(S.noticeTimer);
  S.noticeTimer = setTimeout(() => el.remove(), rm() ? 500 : 1950);
}
/* ===================== Angka perubahan (+KL / -KL / +skor) ===================== */
function deltaSeen(el) { return !!(el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden'); }
function deltaTarget(p, unit) {
  const i = S.players.indexOf(p), k = unit === 'KL' ? 'kl' : 'score';
  const chip = $$('#pstrip .pchip')[i], card = $$('#players .pcard')[i];
  const cardVal = card && $('[data-k="' + k + '"]', card);
  const order = document.documentElement.dataset.device === 'mobile' ? [chip, cardVal] : [cardVal, chip];
  return order.find(deltaSeen) || null;
}
function showDelta(p, v, unit, n) {
  if (!v || !S.started) return;
  const target = deltaTarget(p, unit); if (!target) return;
  const r = target.getBoundingClientRect(), s = document.createElement('span');
  s.className = 'delta ' + (v > 0 ? 'delta--up' : 'delta--down');
  s.textContent = (v > 0 ? '+' : '\u2212') + Math.abs(v) + ' ' + t(unit);
  s.style.left = Math.round(r.left + r.width / 2) + 'px';
  s.style.top = Math.round(r.top - Math.min(n, 3) * 14) + 'px';
  s.style.animationDelay = (Math.min(n, 4) * 0.2) + 's';
  s.setAttribute('aria-hidden', 'true');
  document.body.appendChild(s);
  s.addEventListener('animationend', () => s.remove());
  setTimeout(() => s.remove(), 3200);
}