'use strict';

/* ===================== Modal ===================== */
let lastFocus = null;
function showModal(html, opt) {
  const root = $('#modalRoot');
  lastFocus = document.activeElement;
  const label = (opt && opt.label) || 'Kartu permainan';
  root.innerHTML = '<div class="scrim"><div class="modal" role="dialog" aria-modal="true" data-label="' + esc(label) + '" aria-label="' + esc(t(label)) + '">' + html + '</div></div>';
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
    '<div class="modal__head"><span class="eyebrow">' + esc(t(title)) + '</span>' +
    '<span class="mini">' + esc(sp.name) + '</span>' +
    '<span class="who">' + esc(t('Padam {bo} jam · {name}', { bo: S.bo, name: p.name })) + '</span></div>' +
    '<p class="modal__q">' + esc(card.q) + '</p>' +
    (card.trap ? '<div class="trap">' + ic('alert') + '<span>' + t('Awas, ada jawaban jebakan! Baca semua pilihan dulu.') + '</span></div>' : '') +
    '<div class="opts" id="opts">' + card.options.map((o, i) =>
      '<button type="button" class="opt" data-act="ans" data-i="' + i + '"><span class="l">' + letters[i] + '</span><span>' + esc(o) + '</span></button>'
    ).join('') + '</div><div id="fb"></div>' +
    '<div class="modal__foot"><button type="button" class="btn btn--primary" id="nextBtn" data-act="card-next" hidden>' + t('Lanjut') + '</button></div>',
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
    t(ok ? 'Benar! +10 Skor Siaga' : 'Belum tepat. Skor Siaga tidak bertambah. Coba lagi di kartu berikutnya, ya!') + '</b>' +
    '<p>' + esc(card.explanation) + '</p>' +
    '<p class="src">' + t('Sumber (sedang dicek tim):') + ' ' + esc(card.source) + '</p></div>';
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
    '<div class="modal__head"><span class="eyebrow">' + t('Kartu peristiwa') + '</span><span class="who">' + esc(t('Giliran {name}', { name: p.name })) + '</span></div>' +
    '<h2>' + esc(ev.title) + '</h2><p class="modal__q">' + esc(ev.desc) + '</p>' +
    '<p class="hint">' + esc(t('{profile} butuh minimal {n} aset yang sesuai untuk melewati peristiwa ini. Kamu punya {own}.', { profile: p.profile.name, n: ev.requiredAssets, own: owned.length })) + '</p>' +
    '<div class="rows">' + p.profile.needs.map(id => {
      const has = p.assets.indexOf(id) >= 0, a = assetById(id);
      return '<div class="srow">' + ic(has ? 'check' : 'x') + '<div class="srow__txt"><b>' + esc(a.name) + '</b></div>' +
        '<span class="mini" style="color:' + (has ? 'var(--ok)' : 'var(--bad)') + '">' + t(has ? 'Siap' : 'Belum punya') + '</span></div>';
    }).join('') + '</div>' +
    '<div class="fb ' + (ok ? 'ok' : 'bad') + '"><b>' + ic(ok ? 'check' : 'x') + t(ok ? 'Siap! +3 Skor Siaga' : 'Belum siap. −2 Skor Siaga') + '</b>' +
    '<p>' + esc(ev.tip) + '</p><p class="src">' + t('Sumber (sedang dicek tim):') + ' ' + esc(ev.source) + '</p></div>' +
    '<div class="modal__foot"><button type="button" class="btn btn--primary" data-act="event-ok" data-focus>' + t('Lanjut') + '</button></div>',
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
    '<div class="modal__head"><span class="eyebrow">' + t('Toko Siaga') + '</span><span class="who">' + esc(p.name) + ' · <span class="num">' + p.kl + '</span> KL</span></div>' +
    '<p class="hint">' + t('Kartu Peristiwa akan mengecek aset bertanda <b>Dibutuhkan</b> untuk {name}.', { name: esc(p.profile.name) }) + '</p>' +
    '<div class="rows">' + preparednessAssets.map(a => {
      const own = p.assets.indexOf(a.id) >= 0, need = p.profile.needs.indexOf(a.id) >= 0, can = p.kl >= a.price;
      return '<div class="srow' + (need ? ' is-need' : '') + '">' + ic(ASSET_ICON[a.id]) +
        '<div class="srow__txt"><b>' + esc(a.name) + (need ? ' <span class="mini">' + t('Dibutuhkan') + '</span>' : '') + '</b><small>' + esc(a.desc) + '</small></div>' +
        (own ? '<span class="mini" style="color:var(--ok)">' + t('Sudah dibeli') + '</span>'
             : '<button type="button" class="btn btn--sm" data-act="buy" data-id="' + a.id + '"' + (can ? '' : ' disabled') + '>' + a.price + ' KL</button>') +
        '</div>';
    }).join('') + '</div>' +
    '<div class="modal__foot"><button type="button" class="btn btn--primary" data-act="store-close" data-focus>' + t('Selesai') + '</button></div>',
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
  const icFor = o => { const k = communityActions.indexOf(o); return k === 1 ? 'book' : k === 3 ? 'cards' : 'users'; };
  showModal(
    '<div class="modal__head"><span class="eyebrow">' + t('Aksi komunitas') + '</span><span class="who">' + esc(t('Giliran {name}', { name: p.name })) + '</span></div>' +
    '<p class="modal__q">' + t('Pilih satu aksi gratis. Semua aksi menambah Skor Siaga.') + '</p>' +
    '<div class="opts" id="opts">' + opts.map((o, i) =>
      '<button type="button" class="opt" data-act="community" data-i="' + i + '"><span class="l">' + ic(icFor(o)) + '</span>' +
      '<span>' + esc(o.label) + ' <span class="mini">+' + o.score + '</span></span></button>'
    ).join('') + '</div><div id="fb"></div>' +
    '<div class="modal__foot"><button type="button" class="btn btn--primary" id="nextBtn" data-act="event-ok" hidden>' + t('Lanjut') + '</button></div>',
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
  $('#fb').innerHTML = '<div class="fb ok"><b>' + ic('check') + '+' + o.score + ' ' + t('Skor Siaga') + '</b><p>' + esc(o.tip) + '</p>' +
    '<p class="src">' + t('Sumber (sedang dicek tim):') + ' ' + esc(o.source) + '</p></div>';
  const n = $('#nextBtn'); if (n) { n.hidden = false; n.focus(); }
}

/* ===================== Inspeksi petak ===================== */
function inspectTile(id) {
  const sp = boardSpaces[id]; if (!sp) return;
  const ty = TYPE[sp.type];
  const here = S.players.filter(p => p.pos === id);
  showModal(
    '<div class="modal__head"><span class="eyebrow">' + esc(ty.label) + '</span><span class="who">' + esc(t('Petak {n} dari {total}', { n: id + 1, total: N })) + '</span></div>' +
    '<h2>' + esc(sp.name) + '</h2><p class="modal__q" style="font-size:var(--fs-500);font-weight:500">' + esc(sp.desc) + '</p>' +
    '<div class="fb"><b>' + ic(ty.i) + t('Yang terjadi di sini') + '</b><p>' + esc(ty.about) + '</p></div>' +
    (here.length ? '<p class="hint">' + esc(t('Bidak yang ada di sini: {names}.', { names: here.map(p => p.name).join(', ') })) + '</p>' : '') +
    '<div class="modal__foot"><button type="button" class="btn btn--primary" data-act="close" data-focus>' + t('Tutup') + '</button></div>',
    { label: 'Arti setiap petak' }
  );
}

/* ===================== Efek blackout ===================== */
function playBlackout(kind, done) {
  const host = $('#fxRoot');
  const el = document.createElement('div');
  el.className = 'blackout';
  el.setAttribute('role', 'alert');
  el.dataset.kind = kind;
  el.innerHTML = '<div class="blackout__in"><div class="blackout__icon"><svg viewBox="0 0 24 24">' +
    (kind === 'cut' ? ICONS.cut : ICONS.bolt) + '</svg></div>' +
    '<b>' + t(kind === 'cut' ? 'Kabel putus!' : 'Zona blackout') + '</b>' +
    '<span>' + t(kind === 'cut'
      ? 'Bidakmu terjebak di petak Kabel Putus. Jangan dekati kabel putus, lalu lapor ke PLN 123.'
      : 'Listrik padam total. Di giliran berikutnya, kamu harus membayar biaya perbaikan.') + '</span></div>';
  host.appendChild(el);
  Audio2.play('blackout');
  const hold = rm() ? 400 : 2200;
  setTimeout(() => {
    el.classList.add('is-out');
    setTimeout(() => el.remove(), rm() ? 60 : 500);
    done();
  }, hold);
}
