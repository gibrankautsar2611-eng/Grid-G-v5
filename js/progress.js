'use strict';

/* ===================== Akhir permainan ===================== */
function recapText() {
  const dt = new Date(), z = n => String(n).padStart(2, '0');
  const stamp = dt.getFullYear() + '-' + z(dt.getMonth() + 1) + '-' + z(dt.getDate()) + ' ' + z(dt.getHours()) + ':' + z(dt.getMinutes());
  const head = ['kode', 'nama', 'umur', 'mode', 'blackout_jam', 'putaran', 'skor_siaga', 'kl', 'aset', 'dijawab', 'benar', 'durasi', 'kartu(B/S)', 'waktu'].join('\t');
  const rows = S.players.filter(p => !p.ai).map(p => [
    S.code || '-', p.name, (Profile && Profile.age) || '-', MODE_LABEL[S.mode], S.bo, S.targetLaps,
    p.score, p.kl, p.assets.length, p.answered, p.correct, fmtTime(elapsedMs()),
    S.records.filter(r => r.pid === p.id).map(r => r.id + (r.ok ? ':B' : ':S')).join(' '), stamp
  ].join('\t'));
  return head + '\n' + rows.join('\n');
}
function endGame() {
  S.over = true; S.busy = false;
  stopTimer();
  const ms = elapsedMs();
  S.elapsed = ms; S.startedAt = 0;
  hideModal();
  const ranked = S.players.slice().sort((a, b) => b.score - a.score || b.assets.length - a.assets.length || b.kl - a.kl);
  const w = ranked[0];
  log('Permainan selesai dalam ' + fmtTime(ms) + '. Pemenang: ' + w.name + ' (Skor Siaga ' + w.score + ').', 'ok');
  refresh();
  Audio2.play('win');
  recordProgress(ms, ranked);
  Store.del(KEY.save);
  const link = (u, label) => u ? '<a class="btn" href="' + esc(u) + '" target="_blank" rel="noopener">' + label + '</a>' : '';
  showModal(
    '<div class="modal__head"><span class="eyebrow">' + ic('medal') + t('Permainan selesai') + '</span><span class="who">' + fmtTime(ms) + ' · ' + esc(S.code || t('tanpa kode')) + '</span></div>' +
    '<h2>' + esc(t('Pemenang: {name}', { name: w.name })) + '</h2>' +
    '<div class="standings">' + ranked.map((p, i) =>
      '<div class="stand' + (i === 0 ? ' is-first' : '') + '"><span class="rk">' + (i + 1) + '</span>' +
      '<div class="stand__id"><b>' + esc(p.name) + '</b><small>' + esc(p.profile.name) + ' · ' + t('{n} aset', { n: p.assets.length }) + ' · ' + p.kl + ' KL' +
      (p.ai ? '' : ' · ' + t('{c}/{a} jawaban tepat', { c: p.correct, a: p.answered })) + '</small></div>' +
      '<span class="sc num">' + p.score + '</span></div>'
    ).join('') + '</div>' +
    '<div><p class="hint" style="margin-bottom:6px">' + t('Rekap untuk peneliti. Salin lalu tempel ke lembar data (satu baris per pemain).') + '</p>' +
    '<textarea class="recap" id="recap" readonly>' + esc(recapText()) + '</textarea></div>' +
    (CONFIG.POSTTEST_URL || CONFIG.ANGKET_URL ? '<div style="display:flex;gap:9px;flex-wrap:wrap">' + link(CONFIG.POSTTEST_URL, t('Buka post-test')) + link(CONFIG.ANGKET_URL, t('Buka angket')) + '</div>' : '') +
    '<div class="modal__foot"><button type="button" class="btn" data-act="copy">' + t('Salin rekap') + '</button>' +
    '<button type="button" class="btn" data-act="home">' + t('Beranda') + '</button>' +
    '<button type="button" class="btn btn--primary" data-act="again" data-focus>' + t('Main lagi') + '</button></div>',
    { label: 'Hasil permainan' }
  );
}
function recordProgress(ms, ranked) {
  const me = S.players.filter(p => !p.ai)[0] || ranked[0];
  const entry = {
    at: new Date().toISOString(),
    name: me.name, age: (Profile && Profile.age) || null, code: S.code || '',
    mode: S.mode, bo: S.bo, laps: S.targetLaps,
    score: me.score, kl: me.kl, assets: me.assets.length,
    answered: me.answered, correct: me.correct,
    ms: ms, win: ranked[0].id === me.id
  };
  Progress.games.unshift(entry);
  Progress.games = Progress.games.slice(0, 50);
  const t = Progress.totals;
  t.plays = (t.plays || 0) + 1;
  t.bestScore = Math.max(t.bestScore || 0, me.score);
  t.totalMs = (t.totalMs || 0) + ms;
  t.correct = (t.correct || 0) + me.correct;
  t.answered = (t.answered || 0) + me.answered;
  saveProgress();
  toast(tr('Hasil tersimpan di perangkat ini'), 'ok', 'save');
}

/* ===================== Autosave & resume ===================== */
function snapshot() {
  return {
    v: 1, at: Date.now(),
    mode: S.mode, bo: S.bo, targetLaps: S.targetLaps, code: S.code, shape: S.shape,
    cur: S.cur, elapsed: elapsedMs(), log: S.log.slice(0, 20), records: S.records,
    deck: S.deck.map(d => d.id),
    players: S.players.map(p => ({
      id: p.id, name: p.name, ai: p.ai, kl: p.kl, pos: p.pos, laps: p.laps, score: p.score,
      assets: p.assets.slice(), profileKey: p.profileKey, inJail: p.inJail, answered: p.answered, correct: p.correct
    }))
  };
}
function autosave() {
  if (!S.started || S.over) return;
  try { Store.set(KEY.save, snapshot()); } catch (e) {}
}
function cardById(id) {
  const parts = String(id).split('-');
  const list = situationCards[parts[0]];
  const idx = parseInt(parts[1], 10) - 1;
  if (!list || !list[idx]) return null;
  return { c: list[idx], id: id };
}
function resumeGame(snap) {
  S.session++;
  Object.assign(S, {
    mode: snap.mode, bo: snap.bo, targetLaps: snap.targetLaps, code: snap.code || '', shape: snap.shape || 'pion',
    cur: snap.cur || 0, over: false, started: true, busy: false, moving: false, modalOpen: false, answered: false,
    eventDeck: [], log: Array.isArray(snap.log) ? snap.log : [], records: Array.isArray(snap.records) ? snap.records : [],
    shown: {}, opts: [], storePlayer: null, storeFromTile: false, card: null, cardPlayer: null,
    elapsed: snap.elapsed || 0, startedAt: Date.now(),
    players: (snap.players || []).map(p => Object.assign({}, p, { profile: familyProfiles[p.profileKey] || familyProfiles.p1 }))
  });
  S.deck = (snap.deck || []).map(cardById).filter(Boolean);
  if (!S.players.length) { toast(t('Data simpanan rusak, memulai baru'), 'bad'); return false; }
  if (!S.deck.length) S.deck = buildDeck();
  enterGame();
  log('Permainan dilanjutkan.', 'ok');
  showTurnNotice();
  if (cur().ai) later(rollDice, 1200);
  return true;
}
function checkResume() {
  const snap = Store.get(KEY.save, null);
  const box = $('#resumeBox');
  if (!box) return;
  if (!snap || !snap.players || !snap.players.length) { box.hidden = true; return; }
  box.hidden = false;
  const d = new Date(snap.at || Date.now());
  $('#resumeInfo').textContent = MODE_LABEL[snap.mode] + ' · ' + t('blackout {bo} jam', { bo: snap.bo }) + ' · ' +
    t('{time} berjalan', { time: fmtTime(snap.elapsed || 0) }) + ' · ' + t('disimpan {date}', { date: d.toLocaleString(I18N.lang === 'en' ? 'en-GB' : 'id-ID') });
}

/* ===================== Tab Data ===================== */
function renderProgress() {
  const kv = $('#progressKv');
  if (kv) {
    const t = Progress.totals;
    const acc = t.answered ? Math.round((t.correct / t.answered) * 100) : 0;
    kv.innerHTML =
      '<div><dt>' + tr('Pemain') + '</dt><dd>' + esc((Profile && Profile.name) || '—') + '</dd></div>' +
      '<div><dt>' + tr('Umur') + '</dt><dd>' + esc((Profile && Profile.age) || '—') + '</dd></div>' +
      '<div><dt>' + tr('Permainan selesai') + '</dt><dd class="num">' + (t.plays || 0) + '</dd></div>' +
      '<div><dt>' + tr('Skor terbaik') + '</dt><dd class="num">' + (t.bestScore || 0) + '</dd></div>' +
      '<div><dt>' + tr('Total waktu main') + '</dt><dd class="num">' + fmtTime(t.totalMs || 0) + '</dd></div>' +
      '<div><dt>' + tr('Ketepatan jawaban') + '</dt><dd class="num">' + acc + '%</dd></div>' +
      '<div><dt>' + tr('Penyimpanan') + '</dt><dd style="font-size:var(--fs-400)">' + tr(Store.ok ? 'localStorage aktif' : 'memori sementara') + '</dd></div>' +
      '<div><dt>Cookie</dt><dd style="font-size:var(--fs-400)">' + tr(getCookie('gg_uid') ? 'tersimpan' : 'tidak aktif') + '</dd></div>';
  }
  const tb = $('#historyTable');
  if (tb) {
    tb.innerHTML = Progress.games.length
      ? Progress.games.slice(0, 15).map(g => '<tr><td>' + esc(new Date(g.at).toLocaleString(I18N.lang === 'en' ? 'en-GB' : 'id-ID')) + '</td><td>' + esc(g.name) +
        '</td><td class="num">' + g.score + '</td><td class="num">' + fmtTime(g.ms) + '</td><td>' +
        tr(g.win ? 'Menang' : 'Selesai') + ' · ' + g.correct + '/' + g.answered + '</td></tr>').join('')
      : '<tr><td colspan="5">' + tr('Belum ada permainan yang tercatat.') + '</td></tr>';
  }
}
function exportBackup() {
  const data = { app: 'grid-guardian', v: 1, exportedAt: new Date().toISOString(), profile: Profile, settings: Settings, progress: Progress, save: Store.get(KEY.save, null) };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'grid-guardian-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast(t('Cadangan diunduh'), 'ok', 'download');
}
function importBackup(file) {
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const d = JSON.parse(String(fr.result));
      if (!d || d.app !== 'grid-guardian') throw new Error('bad');
      if (d.profile) { Profile = d.profile; saveProfile(); }
      if (d.settings) { Settings = Object.assign({}, DEFAULT_SETTINGS, d.settings); saveSettings(); applySettings(); }
      if (d.progress) { Progress = d.progress; saveProgress(); }
      if (d.save) Store.set(KEY.save, d.save);
      fillProfileForm(); renderProgress(); checkResume();
      toast(t('Cadangan dipulihkan'), 'ok', 'upload');
    } catch (e) { toast(t('Berkas cadangan tidak dikenali'), 'bad'); }
  };
  fr.onerror = () => toast(t('Gagal membaca berkas'), 'bad');
  fr.readAsText(file);
}

/* ===================== Formulir beranda ===================== */
function buildTokenPick() {
  const host = $('#tokenPick'); if (!host) return;
  const saved = (Profile && Profile.token) || 'pion';
  host.innerHTML = Object.keys(TOKEN_SHAPES).map(k => {
    const s = TOKEN_SHAPES[k];
    const prev = [1, 2, 3].map(i => '<span class="tk" style="--pc:var(--p' + i + ')">' + s.svg + '</span>').join('');
    return '<label class="choice"><input type="radio" name="token" value="' + k + '"' + (k === saved ? ' checked' : '') + '>' +
      '<span><span class="tk-preview">' + prev + '</span>' + esc(t(s.name)) + '<small>' + esc(t(s.desc)) + '</small></span></label>';
  }).join('');
}
function syncExtraPlayers() {
  const mode = ($('input[name="mode"]:checked') || {}).value || '1p_3ai';
  const box = $('#extraPlayers'), host = $('#extraPlayersBox');
  const n = mode === '2p_human' ? 1 : mode === '4p_human' ? 3 : 0;
  if (!box || !host) return;
  box.hidden = n === 0;
  if (!n) { host.innerHTML = ''; return; }
  const old = {};
  $$('input[data-extra]', host).forEach(i => { old[i.dataset.extra] = i.value; });
  let h = '';
  for (let i = 2; i <= n + 1; i++) {
    h += '<input class="input" type="text" maxlength="24" data-extra="' + i + '" placeholder="' + esc(t('Nama pemain {n}', { n: i })) + '" value="' + esc(old[i] || '') + '">';
  }
  host.innerHTML = h;
}
function fillProfileForm() {
  if (!Profile) return;
  const n = $('#fName'), a = $('#fAge'), c = $('#fCode');
  if (n && Profile.name) n.value = Profile.name;
  if (a && Profile.age) a.value = Profile.age;
  if (c && Profile.code) c.value = Profile.code;
  buildTokenPick();
}
function goHome() {
  S.session++;
  clearInterval(S.diceTimer);
  stopTimer();
  clearTimeout(S.noticeTimer);
  const tb = $('.turnbar'); if (tb) tb.remove();
  S.started = false; S.over = false; S.modalOpen = false; S.busy = false; S.moving = false;
  hideModal();
  $('#game').hidden = true;
  $('#stage').hidden = true;
  $('#home').hidden = false;
  checkResume();
  showView('play');
}
