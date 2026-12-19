'use strict';

/* ===================== Timer ===================== */
function startTimer() {
  stopTimer();
  S.timer = setInterval(() => {
    const el = $('#hudTime');
    if (el) el.textContent = fmtTime(elapsedMs());
  }, 1000);
}
function stopTimer() { if (S.timer) { clearInterval(S.timer); S.timer = null; } }
function elapsedMs() { return S.elapsed + (S.startedAt ? Date.now() - S.startedAt : 0); }

/* ===================== Kartu acak ===================== */
function buildDeck() {
  const chosen = shuffle(situationCards[S.bo].map((c, i) => ({ c: c, id: S.bo + '-' + (i + 1) })));
  const others = [];
  Object.keys(situationCards).forEach(k => {
    if (k === S.bo) return;
    situationCards[k].forEach((c, i) => others.push({ c: c, id: k + '-' + (i + 1) }));
  });
  return chosen.concat(shuffle(others));
}
function nextCard() {
  if (!S.deck.length) S.deck = buildDeck();
  const pick = S.deck.pop(), base = pick.c;
  const order = shuffle(base.options.map((_, i) => i));
  return {
    id: pick.id, q: base.q, trap: !!base.trap, explanation: base.explanation, source: base.source,
    options: order.map(i => base.options[i]),
    correct: order.indexOf(base.correct)
  };
}
function nextEvent() {
  if (!S.eventDeck.length) S.eventDeck = shuffle(eventCards.slice());
  return S.eventDeck.pop();
}

/* ===================== Alur permainan ===================== */
function makePlayers(mode, names) {
  let roster;
  const pl = n => t('Pemain {n}', { n: n });
  if (mode === '1p_3ai') roster = [[names[0] || t('Kamu'), 0], [t('Robot Sumatra'), 1], [t('Robot Kalimantan'), 1], [t('Robot Sulawesi'), 1]];
  else if (mode === '2p_human') roster = [[names[0] || pl(1), 0], [names[1] || pl(2), 0]];
  else roster = [[names[0] || pl(1), 0], [names[1] || pl(2), 0], [names[2] || pl(3), 0], [names[3] || pl(4), 0]];
  return roster.map((r, i) => ({
    id: i + 1, name: r[0], ai: !!r[1], kl: CONFIG.START_KL, pos: 0, laps: 0, score: 0,
    assets: [], profileKey: 'p' + (i + 1), profile: familyProfiles['p' + (i + 1)],
    inJail: false, answered: 0, correct: 0
  }));
}
function startGame(opt) {
  S.session++;
  clearInterval(S.diceTimer);
  Object.assign(S, {
    mode: opt.mode, bo: opt.bo, targetLaps: opt.laps, code: opt.code || '', shape: opt.shape || 'pion',
    players: makePlayers(opt.mode, opt.names || []),
    cur: 0, over: false, started: true, busy: false, moving: false, modalOpen: false, answered: false,
    deck: [], eventDeck: [], log: [], records: [], shown: {}, opts: [],
    storePlayer: null, storeFromTile: false, card: null, cardPlayer: null,
    elapsed: 0, startedAt: Date.now()
  });
  S.deck = buildDeck();
  enterGame();
  log('Permainan dimulai. Skenario blackout ' + S.bo + ' jam, ' + S.targetLaps + ' putaran, ' + MODE_LABEL[S.mode] + '.', 'ok');
  showTurnNotice();
  autosave();
}
function enterGame() {
  $('#home').hidden = true;
  $('#game').hidden = false;
  buildBoard();
  Dice3D.mount('#diceCanvas'); Dice3D.show(1, 1);
  $('#stage').hidden = false;
  syncPlaying();
  setStage(boardSpaces[cur().pos]);
  renderTokens(); refresh();
  const el = $('#log');
  if (el) el.innerHTML = S.log.map(l => '<li class="' + l.type + '">' + esc(l.msg) + '</li>').join('');
  const ll = $('#lastLog'); if (ll) ll.textContent = S.log.length ? S.log[0].msg : '';
  $('#hudTime').textContent = fmtTime(elapsedMs());
  startTimer();
}
function rollDice() {
  const p = cur();
  if (!p || S.over || S.busy) return;
  S.busy = true; renderControls();
  if (p.inJail) {
    const fee = Math.min(CONFIG.REPAIR_KL, Math.max(0, p.kl));
    p.kl -= fee; p.inJail = false;
    log(p.name + ' membayar biaya perbaikan ' + fee + ' KL setelah Zona Blackout.', 'warn');
    renderPlayers();
  }
  const d1 = r6(), d2 = r6();
  const total = $('#diceTotal');
  const hint = $('#stageHint');
  if (hint) hint.textContent = t('Dadu sedang dilempar…');
  if (total) { total.classList.remove('show'); total.textContent = ''; }
  Audio2.play('dice');
  const dur = Dice3D.roll(d1, d2);
  later(() => {
    Dice3D.finish();
    if (hint) hint.textContent = t('{name} dapat angka {sum} ({a} + {b})', { name: p.name, sum: d1 + d2, a: d1, b: d2 });
    if (total) { total.textContent = t('Jumlah {n}', { n: d1 + d2 }); total.classList.add('show'); }
    movePlayer(p, d1 + d2);
  }, rm() ? 240 : dur + 120);
}
function movePlayer(p, steps) {
  S.moving = true; renderControls();
  const step = () => {
    const prev = p.pos;
    p.pos = (p.pos + 1) % N;
    steps--;
    if (p.pos < prev) {
      p.laps++; p.kl += CONFIG.LAP_KL;
      Audio2.play('coin');
      log(p.name + ' melewati START (+' + CONFIG.LAP_KL + ' KL). Putaran ' + Math.min(p.laps, S.targetLaps) + '/' + S.targetLaps + '.', 'ok');
    }
    renderTokens(p.id);
    Audio2.play('move');
    renderPlayers();
    if (steps > 0) later(step, rm() ? 30 : CONFIG.STEP_MS);
    else later(() => {
      S.moving = false;
      renderTokens(null, p.id);
      const sp = boardSpaces[p.pos];
      setStage(sp);
      log(p.name + ' berhenti di ' + sp.name + '.');
      later(() => handleSpace(p, sp), rm() ? 80 : 420);
    }, rm() ? 60 : 260);
  };
  step();
}
function handleSpace(p, sp) {
  switch (sp.type) {
    case 'quiz':   askCard(p, 'Pertanyaan siaga', sp); break;
    case 'action': askCard(p, 'Kartu situasi', sp); break;
    case 'event':  drawEvent(p); break;
    case 'store':  if (p.ai) aiStore(p); else openStore(true); break;
    case 'community': openCommunity(p); break;
    case 'tax':    payKL(p, sp.amount || CONFIG.TAX_KL, 'iuran perawatan jaringan listrik'); finishTurn(); break;
    case 'rest':   log(p.name + ' beristirahat di posko warga.'); finishTurn(); break;
    case 'jail':
      p.inJail = true;
      log(p.name + ' masuk Zona Blackout. Giliran berikutnya membayar sampai ' + CONFIG.REPAIR_KL + ' KL.', 'bad');
      playBlackout('jail', () => finishTurn());
      break;
    case 'goto_jail':
      log(p.name + ' terkena kabel putus dan terjebak di petak Kabel Putus.', 'bad');
      playBlackout('cut', () => {
        p.inJail = true;   // bidak TETAP di petak Kabel Putus (tidak dipindah ke Zona Blackout)
        renderTokens(null, p.id); setStage(boardSpaces[p.pos]); renderPlayers();
        later(finishTurn, rm() ? 100 : 650);
      });
      break;
    default: finishTurn();
  }
}
function payKL(p, amount, why) {
  const paid = Math.min(amount, Math.max(0, p.kl));
  p.kl -= paid;
  log(p.name + ' membayar ' + paid + ' KL untuk ' + why + (paid < amount ? ' (sebatas KL yang dimiliki)' : '') + '.', 'warn');
  renderPlayers();
}
function addScore(p, n) { p.score = Math.max(0, p.score + n); renderPlayers(); }
function finishTurn() {
  if (S.over) return;
  S.card = null; S.cardPlayer = null; S.answered = false;
  const next = (S.cur + 1) % S.players.length;
  if (next === 0 && S.players.some(p => p.laps >= S.targetLaps)) { endGame(); return; }
  S.cur = next; S.busy = false; S.moving = false;
  renderTokens();
  setStage(boardSpaces[cur().pos]);
  refresh();
  const dt = $('#diceTotal'); if (dt) { dt.classList.remove('show'); }
  showTurnNotice();
  autosave();
  if (cur().ai) later(rollDice, rm() ? 300 : 1100);
}
