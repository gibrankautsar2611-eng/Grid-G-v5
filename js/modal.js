'use strict';

/* ===================== Modal ===================== */
let lastFocus = null;
function showModal(html, opt) {
  const root = $('#modalRoot');
  lastFocus = document.activeElement;
  root.innerHTML = '<div class="scrim"><div class="modal" role="dialog" aria-modal="true" aria-label="' + esc((opt && opt.label) || 'Kartu permainan') + '">' + html + '</div></div>';
  S.modalOpen = true;
  renderControls();
  const f = $('[data-focus]', root) || $('button, [href], input, textarea', root);
  if (f) f.focus();
}
function hideModal() {
  const root = $('#modalRoot');
  root.innerHTML = '';
  S.modalOpen = false;
  renderControls();
  if (lastFocus && document.contains(lastFocus)) { try { lastFocus.focus(); } catch (e) {} }
  lastFocus = null;
}
function askCard(p, title, sp) {
  const card = nextCard();
  S.card = card; S.cardPlayer = p; S.answered = false;
  if (p.ai) {
    const wrong = card.options.map((_, i) => i).filter(i => i !== card.correct);
    const ok = Math.random() < CONFIG.AI_ACCURACY;
    const choice = ok ? card.correct : wrong[Math.floor(Math.random() * wrong.length)];
    applyAnswer(p, card, choice);
    later(finishTurn, rm() ? 200 : 900);
    return;
  }
  const letters = ['A', 'B', 'C', 'D'];
  showModal(
    '<div class="modal__head"><span class="eyebrow">' + esc(title) + '</span>' +
    '<span class="mini">' + esc(sp.name) + '</span>' +
    '<span class="who">Blackout ' + esc(S.bo) + ' jam · ' + esc(p.name) + '</span></div>' +
    '<p class="modal__q">' + esc(card.q) + '</p>' +
    (card.trap ? '<div class="trap">' + ic('alert') + '<span>Hati-hati, ada jawaban jebakan. Baca semua pilihan.</span></div>' : '') +
    '<div class="opts" id="opts">' + card.options.map((o, i) =>
      '<button type="button" class="opt" data-act="ans" data-i="' + i + '"><span class="l">' + letters[i] + '</span><span>' + esc(o) + '</span></button>'
    ).join('') + '</div><div id="fb"></div>' +
    '<div class="modal__foot"><button type="button" class="btn btn--primary" id="nextBtn" data-act="card-next" hidden>Lanjut</button></div>',
    { label: title }
  );
}
function applyAnswer(p, card, choice) {
  const ok = choice === card.correct;
  if (ok) addScore(p, 10);
  if (!p.ai) {
    p.answered++; if (ok) p.correct++;
    S.records.push({ pid: p.id, id: card.id, ok: ok });
  }
  log(p.name + (ok ? ' menjawab tepat (+10 Skor Siaga).' : ' menjawab belum tepat.'), ok ? 'ok' : 'warn');
  refresh();
  return ok;
}
function answer(choice) {
  if (S.answered || !S.card) return;
  S.answered = true;
  const card = S.card, p = S.cardPlayer;
  const ok = applyAnswer(p, card, choice);
  $$('#opts .opt').forEach((b, i) => {
    b.disabled = true;
    if (i === card.correct) b.classList.add('is-right');
    else if (i === choice) b.classList.add('is-wrong');
    else b.classList.add('is-dim');
  });
  Audio2.play(ok ? 'correct' : 'wrong');
  $('#fb').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'bad') + '"><b>' + ic(ok ? 'check' : 'x') +
    (ok ? 'Tepat! +10 Skor Siaga' : 'Belum tepat. Skor Siaga tidak bertambah') + '</b>' +
    '<p>' + esc(card.explanation) + '</p>' +
    '<p class="src">Rujukan (sedang diperiksa tim): ' + esc(card.source) + '</p></div>';
  const n = $('#nextBtn'); if (n) { n.hidden = false; n.focus(); }
}
function drawEvent(p) {
  const ev = nextEvent();
  const owned = p.profile.needs.filter(id => p.assets.indexOf(id) >= 0);
  const ok = owned.length >= ev.requiredAssets;
  addScore(p, ok ? 3 : -2);
  log(p.name + ' menghadapi "' + ev.title + '" (' + (ok ? 'siap, +3' : 'belum siap, −2') + ' Skor Siaga).', ok ? 'ok' : 'bad');
  if (p.ai) { later(finishTurn, rm() ? 200 : 900); return; }
  Audio2.play(ok ? 'correct' : 'wrong');
  showModal(
    '<div class="modal__head"><span class="eyebrow">Kartu peristiwa</span><span class="who">Giliran ' + esc(p.name) + '</span></div>' +
    '<h2>' + esc(ev.title) + '</h2><p class="modal__q">' + esc(ev.desc) + '</p>' +
    '<p class="hint">' + esc(p.profile.name) + ' membutuhkan minimal ' + ev.requiredAssets + ' aset profil untuk melewati peristiwa ini. Dimiliki: ' + owned.length + '.</p>' +
    '<div class="rows">' + p.profile.needs.map(id => {
      const has = p.assets.indexOf(id) >= 0, a = assetById(id);
      return '<div class="srow">' + ic(has ? 'check' : 'x') + '<div class="srow__txt"><b>' + esc(a.name) + '</b></div>' +
        '<span class="mini" style="color:' + (has ? 'var(--ok)' : 'var(--bad)') + '">' + (has ? 'Siap' : 'Belum ada') + '</span></div>';
    }).join('') + '</div>' +
    '<div class="fb ' + (ok ? 'ok' : 'bad') + '"><b>' + ic(ok ? 'check' : 'x') + (ok ? 'Siap! +3 Skor Siaga' : 'Belum siap. −2 Skor Siaga') + '</b>' +
    '<p>' + esc(ev.tip) + '</p><p class="src">Rujukan (sedang diperiksa tim): ' + esc(ev.source) + '</p></div>' +
    '<div class="modal__foot"><button type="button" class="btn btn--primary" data-act="event-ok" data-focus>Lanjut</button></div>',
    { label: 'Kartu peristiwa' }
  );
}
function openStore(fromTile) {
  const p = cur();
  if (!p || p.ai || S.moving || S.over || S.modalOpen) return;
  S.storePlayer = p; S.storeFromTile = !!fromTile;
  renderStore();
}
function renderStore() {
  const p = S.storePlayer; if (!p) return;
  showModal(
    '<div class="modal__head"><span class="eyebrow">Toko Siaga</span><span class="who">' + esc(p.name) + ' · <span class="num">' + p.kl + '</span> KL</span></div>' +
    '<p class="hint">Aset bertanda <b>Dibutuhkan</b> diperiksa oleh Kartu Peristiwa untuk ' + esc(p.profile.name) + '.</p>' +
    '<div class="rows">' + preparednessAssets.map(a => {
      const own = p.assets.indexOf(a.id) >= 0, need = p.profile.needs.indexOf(a.id) >= 0, can = p.kl >= a.price;
      return '<div class="srow' + (need ? ' is-need' : '') + '">' + ic(ASSET_ICON[a.id]) +
        '<div class="srow__txt"><b>' + esc(a.name) + (need ? ' <span class="mini">Dibutuhkan</span>' : '') + '</b><small>' + esc(a.desc) + '</small></div>' +
        (own ? '<span class="mini" style="color:var(--ok)">Dimiliki</span>'
             : '<button type="button" class="btn btn--sm" data-act="buy" data-id="' + a.id + '"' + (can ? '' : ' disabled') + '>' + a.price + ' KL</button>') +
        '</div>';
    }).join('') + '</div>' +
    '<div class="modal__foot"><button type="button" class="btn btn--primary" data-act="store-close" data-focus>Selesai</button></div>',
    { label: 'Toko Siaga' }
  );
}
function buy(id) {
  const p = S.storePlayer, a = assetById(id);
  if (!p || !a || p.assets.indexOf(id) >= 0 || p.kl < a.price) return;
  p.kl -= a.price; p.assets.push(id);
  Audio2.play('coin');
  log(p.name + ' membeli ' + a.name + ' (' + a.price + ' KL).', 'ok');
  renderPlayers(); renderStore();
}
function aiStore(p) {
  let n = 0;
  p.profile.needs.filter(id => p.assets.indexOf(id) < 0).forEach(id => {
    const a = assetById(id);
    if (p.kl >= a.price) { p.kl -= a.price; p.assets.push(id); n++; log(p.name + ' membeli ' + a.name + '.', 'warn'); }
  });
  if (!n) log(p.name + ' mampir ke Toko Siaga tanpa membeli.');
  refresh();
  later(finishTurn, rm() ? 200 : 800);
}
function openCommunity(p) {
  S.answered = false;
  const opts = shuffle(communityActions.slice()).slice(0, 3);
  S.opts = opts;
  if (p.ai) {
    const o = opts[0];
    addScore(p, o.score);
    log(p.name + ' melakukan aksi komunitas: ' + o.label + ' (+' + o.score + ').', 'ok');
    later(finishTurn, rm() ? 200 : 900);
    return;
  }
  const icFor = l => l.indexOf('kontak') >= 0 ? 'book' : l.indexOf('grup') >= 0 ? 'cards' : 'users';
  showModal(
    '<div class="modal__head"><span class="eyebrow">Aksi komunitas</span><span class="who">Giliran ' + esc(p.name) + '</span></div>' +
    '<p class="modal__q">Pilih satu aksi gratis. Setiap aksi menambah Skor Siaga.</p>' +
    '<div class="opts" id="opts">' + opts.map((o, i) =>
      '<button type="button" class="opt" data-act="community" data-i="' + i + '"><span class="l">' + ic(icFor(o.label.toLowerCase())) + '</span>' +
      '<span>' + esc(o.label) + ' <span class="mini">+' + o.score + '</span></span></button>'
    ).join('') + '</div><div id="fb"></div>' +
    '<div class="modal__foot"><button type="button" class="btn btn--primary" id="nextBtn" data-act="event-ok" hidden>Lanjut</button></div>',
    { label: 'Aksi komunitas' }
  );
}
function pickCommunity(i) {
  const p = cur(), o = S.opts && S.opts[i];
  if (S.answered || !S.modalOpen || !p || p.ai || !o || S.over) return;
  S.answered = true;
  addScore(p, o.score);
  Audio2.play('correct');
  log(p.name + ' melakukan aksi komunitas: ' + o.label + ' (+' + o.score + ').', 'ok');
  $$('#opts .opt').forEach((b, k) => { b.disabled = true; b.classList.add(k === i ? 'is-right' : 'is-dim'); });
  $('#fb').innerHTML = '<div class="fb ok"><b>' + ic('check') + '+' + o.score + ' Skor Siaga</b><p>' + esc(o.tip) + '</p>' +
    '<p class="src">Rujukan (sedang diperiksa tim): ' + esc(o.source) + '</p></div>';
  const n = $('#nextBtn'); if (n) { n.hidden = false; n.focus(); }
}

/* ===================== Inspeksi petak ===================== */
function inspectTile(id) {
  const sp = boardSpaces[id]; if (!sp) return;
  const t = TYPE[sp.type];
  const here = S.players.filter(p => p.pos === id);
  showModal(
    '<div class="modal__head"><span class="eyebrow">' + esc(t.label) + '</span><span class="who">Petak ' + (id + 1) + ' dari ' + N + '</span></div>' +
    '<h2>' + esc(sp.name) + '</h2><p class="modal__q" style="font-size:var(--fs-500);font-weight:500">' + esc(sp.desc) + '</p>' +
    '<div class="fb"><b>' + ic(t.i) + 'Efek petak</b><p>' + esc(t.about) + '</p></div>' +
    (here.length ? '<p class="hint">Bidak di petak ini: ' + esc(here.map(p => p.name).join(', ')) + '.</p>' : '') +
    '<div class="modal__foot"><button type="button" class="btn btn--primary" data-act="close" data-focus>Tutup</button></div>',
    { label: 'Keterangan petak' }
  );
}

/* ===================== Efek blackout ===================== */
function playBlackout(kind, done) {
  const host = $('#fxRoot');
  const el = document.createElement('div');
  el.className = 'blackout';
  el.setAttribute('role', 'alert');
  el.innerHTML = '<div class="blackout__in"><div class="blackout__icon"><svg viewBox="0 0 24 24">' +
    (kind === 'cut' ? ICONS.cut : ICONS.bolt) + '</svg></div>' +
    '<b>' + (kind === 'cut' ? 'Kabel terputus!' : 'Zona blackout') + '</b>' +
    '<span>' + (kind === 'cut'
      ? 'Bidak dipindahkan ke Zona Blackout. Jauhi kabel putus dan laporkan ke PLN 123.'
      : 'Listrik padam total. Giliran berikutnya kamu membayar biaya perbaikan.') + '</span></div>';
  host.appendChild(el);
  Audio2.play('blackout');
  const hold = rm() ? 400 : 2200;
  setTimeout(() => {
    el.classList.add('is-out');
    setTimeout(() => el.remove(), rm() ? 60 : 500);
    done();
  }, hold);
}
