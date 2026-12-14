'use strict';

/* ===================== ATURAN BARU: Terjebak di Zona Blackout + Fase game + Momentum =====================
   File ini dimuat PALING AKHIR dan "membungkus" fungsi yang sudah ada (rollDice, handleSpace, applyAnswer,
   payKL, renderPlayers, renderControls, showTurnNotice). Hapus <script src="js/rules.js"> untuk kembali ke aturan lama.
   Semua angka bisa diatur di blok RULES di bawah ini. */
const RULES = {
  /* --- Terjebak: masuk Zona Blackout (petak 9) atau terkena Kabel Putus (petak 27) --- */
  TRAP_NEEDED: 6,          // angka dadu yang dibutuhkan (salah satu dadu)
  TRAP_MAX_TURNS: 3,       // setelah sekian giliran gagal, "bantuan komunitas" membebaskan. 0 = ketat (tanpa batas)
  TRAP_FEE_KL: 0,          // biaya KL saat bebas (0 = gratis)

  /* --- Fase game (mengikuti kemajuan pemain terdepan) --- */
  TENANG_UNTIL: 0.3,       // di bawah 30% putaran = Masa Tenang
  KRISIS_UNTIL: 0.62,      // 30%-62% = Krisis, sisanya = Pemulihan
  TENANG_TAX: 0.5,         // pajak x0,5
  KRISIS_TAX: 2,           // pajak x2
  TENANG_RIGHT_KL: 5,      // jawaban benar saat Tenang: +KL
  KRISIS_WRONG_KL: 10,     // jawaban salah saat Krisis: -KL
  PEMULIHAN_LAP_KL: 15,    // melewati START saat Pemulihan: +KL ekstra
  PEMULIHAN_RIGHT_SCORE: 5,// jawaban benar saat Pemulihan: +skor ekstra

  /* --- Momentum --- */
  STREAK_NEED: 3,          // jawaban benar beruntun untuk "Di Atas Angin"
  STREAK_BONUS_KL: 20,
  SLUMP_KL: 50,            // KL di bawah ini = "Terpuruk"
  SLUMP_WRONG: 2,          // atau sekian jawaban salah beruntun
  AID_KL: 25,              // Bantuan Komunitas saat terpuruk
  AID_RESET_KL: 90         // bantuan bisa didapat lagi setelah KL pulih ke angka ini
};

const PHASE_INFO = {
  tenang:    { name: 'Masa Tenang', note: 'Pajak jaringan separuh harga. Jawaban benar memberi +' + RULES.TENANG_RIGHT_KL + ' KL.' },
  krisis:    { name: 'Krisis',      note: 'Pajak dua kali lipat. Jawaban salah mengurangi ' + RULES.KRISIS_WRONG_KL + ' KL.' },
  pemulihan: { name: 'Pemulihan',   note: 'Melewati START +' + RULES.PEMULIHAN_LAP_KL + ' KL ekstra. Jawaban benar +' + RULES.PEMULIHAN_RIGHT_SCORE + ' skor ekstra.' }
};

function gamePhase() {
  if (!S.players || !S.players.length) return 'tenang';
  const lead = Math.max.apply(null, S.players.map(p => p.laps));
  const ratio = lead / Math.max(1, S.targetLaps);
  return ratio < RULES.TENANG_UNTIL ? 'tenang' : ratio < RULES.KRISIS_UNTIL ? 'krisis' : 'pemulihan';
}

/* ---------- spanduk kecil (fase, momentum) ---------- */
function showBanner(kind, title, text) {
  const host = document.getElementById('fxRoot') || document.body;
  const el = document.createElement('div');
  el.className = 'phasebar phasebar--' + kind;
  el.innerHTML = '<div class="phasebar__card"><b>' + esc(title) + '</b><span>' + esc(text) + '</span></div>';
  host.appendChild(el);
  setTimeout(() => el.remove(), rm() ? 1800 : 3400);
}

/* ---------- teks petak jebakan ---------- */
(function () {
  const need = RULES.TRAP_NEEDED, max = RULES.TRAP_MAX_TURNS;
  const tail = max > 0 ? ' (maksimal ' + max + ' giliran)' : '';
  if (boardSpaces[9])  boardSpaces[9].desc  = 'Listrik padam total. Lempar angka ' + need + ' pada salah satu dadu untuk keluar' + tail + '.';
  if (boardSpaces[27]) boardSpaces[27].desc = 'Kabel distribusi terputus. Bidakmu dikirim ke Zona Blackout dan harus melempar angka ' + need + ' untuk keluar.';
  TYPE.jail.about      = 'Kamu terjebak. Lempar angka ' + need + ' pada salah satu dadu untuk keluar' + tail + '.';
  TYPE.goto_jail.about = 'Kabel terputus: bidakmu dikirim ke Zona Blackout dan harus melempar angka ' + need + ' untuk keluar.';
  if (typeof buildLegend === 'function') buildLegend();
})();

/* ---------- Terjebak: lempar dadu ---------- */
function trapResult(p, d1, d2, hint) {
  const need = RULES.TRAP_NEEDED, max = RULES.TRAP_MAX_TURNS;
  const hit = d1 === need || d2 === need;
  p.trapTurns = (p.trapTurns || 0) + 1;
  const aid = !hit && max > 0 && p.trapTurns >= max;
  if (hit || aid) {
    p.inJail = false; p.trapTurns = 0;
    const fee = Math.min(RULES.TRAP_FEE_KL, Math.max(0, p.kl)); p.kl -= fee;
    const msg = hit ? p.name + ' melempar angka ' + need + ' dan lolos dari Zona Blackout!' : 'Bantuan komunitas datang! ' + p.name + ' bebas dari Zona Blackout.';
    if (hint) hint.textContent = msg;
    log(msg, hit ? 'ok' : 'warn'); Audio2.play(hit ? 'correct' : 'coin');
    if (!p.ai) showBanner('up', hit ? 'Lolos!' : 'Bantuan datang', msg);
    renderPlayers();
    later(() => movePlayer(p, d1 + d2), rm() ? 200 : 900);
  } else {
    const msg = 'Belum ada angka ' + need + '. ' + p.name + ' masih terjebak (' + p.trapTurns + (max > 0 ? '/' + max : '') + ').';
    if (hint) hint.textContent = msg;
    log(msg, 'bad'); Audio2.play('wrong');
    renderPlayers();
    later(finishTurn, rm() ? 300 : 1300);
  }
}
rollDice = function () {
  const p = cur();
  if (!p || S.over || S.busy) return;
  S.busy = true; renderControls();
  const d1 = r6(), d2 = r6();
  const total = document.getElementById('diceTotal'), hint = document.getElementById('stageHint');
  if (hint) hint.textContent = 'Dadu berputar…';
  if (total) { total.classList.remove('show'); total.textContent = ''; }
  Audio2.play('dice');
  const dur = Dice3D.roll(d1, d2);
  later(() => {
    Dice3D.finish();
    if (total) { total.textContent = 'Total ' + (d1 + d2); total.classList.add('show'); }
    if (p.inJail) { trapResult(p, d1, d2, hint); return; }
    if (hint) hint.textContent = p.name + ' mendapat ' + (d1 + d2) + ' (' + d1 + ' + ' + d2 + ')';
    movePlayer(p, d1 + d2);
  }, rm() ? 240 : dur + 120);
};
(function () {
  const baseHandle = handleSpace;
  handleSpace = function (p, sp) {
    if (sp.type === 'jail') {
      p.inJail = true; p.trapTurns = 0;
      log(p.name + ' masuk Zona Blackout. Butuh angka ' + RULES.TRAP_NEEDED + ' untuk keluar.', 'bad');
      playBlackout('jail', () => finishTurn());
      return;
    }
    if (sp.type === 'goto_jail') p.trapTurns = 0;
    return baseHandle(p, sp);
  };
})();

/* ---------- Pajak mengikuti fase, lalu cek "terpuruk" ---------- */
function checkSlump(p) {
  if (p.aidReady === undefined) p.aidReady = true;
  if (p.kl >= RULES.AID_RESET_KL) p.aidReady = true;
  if (p.aidReady && (p.kl < RULES.SLUMP_KL || (p.wrongRun || 0) >= RULES.SLUMP_WRONG)) {
    p.aidReady = false; p.wrongRun = 0; p.kl += RULES.AID_KL;
    log(p.name + ' terpuruk, tetapi warga membantu: +' + RULES.AID_KL + ' KL (Bantuan Komunitas).', 'ok');
    if (!p.ai) showBanner('down', 'Terpuruk, tapi tidak sendirian', p.name + ' mendapat Bantuan Komunitas +' + RULES.AID_KL + ' KL.');
    Audio2.play('coin');
  }
}
(function () {
  const basePay = payKL;
  payKL = function (p, amount, why) {
    if (/iuran/.test(why || '')) {
      const ph = gamePhase();
      amount = Math.round(amount * (ph === 'tenang' ? RULES.TENANG_TAX : ph === 'krisis' ? RULES.KRISIS_TAX : 1));
    }
    basePay(p, amount, why);
    checkSlump(p); renderPlayers();
  };
})();

/* ---------- Jawaban kartu: bonus/hukuman fase + momentum ---------- */
(function () {
  const baseApplyAnswer = applyAnswer;
  applyAnswer = function (p, card, choice) {
    const ok = baseApplyAnswer(p, card, choice);
    const ph = gamePhase();
    p.streak = ok ? (p.streak || 0) + 1 : 0;
    p.wrongRun = ok ? 0 : (p.wrongRun || 0) + 1;
    if (ok && ph === 'tenang') p.kl += RULES.TENANG_RIGHT_KL;
    if (ok && ph === 'pemulihan') p.score += RULES.PEMULIHAN_RIGHT_SCORE;
    if (!ok && ph === 'krisis') p.kl = Math.max(0, p.kl - RULES.KRISIS_WRONG_KL);
    if (ok && p.streak >= RULES.STREAK_NEED) {
      p.streak = 0; p.kl += RULES.STREAK_BONUS_KL;
      log(p.name + ' sedang di atas angin: ' + RULES.STREAK_NEED + ' jawaban benar beruntun (+' + RULES.STREAK_BONUS_KL + ' KL).', 'ok');
      if (!p.ai) showBanner('up', 'Di Atas Angin!', RULES.STREAK_NEED + ' jawaban benar beruntun: +' + RULES.STREAK_BONUS_KL + ' KL.');
    }
    checkSlump(p);
    renderPlayers();
    return ok;
  };
})();

/* ---------- Tampilan: lencana terjebak, penanda fase, spanduk pergantian fase ---------- */
(function () {
  const baseRP = renderPlayers;
  renderPlayers = function () {
    if (S.started && S.players && S.players.length) {
      if (RULES._players !== S.players) { RULES._players = S.players; RULES._phase = null; }
      const ph = gamePhase();
      S.players.forEach(p => {                                   // bonus START saat Pemulihan
        if (p._lapSeen === undefined) p._lapSeen = p.laps;
        if (p.laps > p._lapSeen) { if (ph === 'pemulihan') p.kl += RULES.PEMULIHAN_LAP_KL; p._lapSeen = p.laps; }
      });
    }
    baseRP();
    if (!S.started || !S.players || !S.players.length) return;
    const ph = gamePhase(), info = PHASE_INFO[ph];
    const cards = document.querySelectorAll('#players .pcard'), chips = document.querySelectorAll('#pstrip .pchip'), max = RULES.TRAP_MAX_TURNS;
    S.players.forEach((p, i) => {
      if (!p.inJail) return;
      const label = 'Terjebak ' + (p.trapTurns || 0) + (max > 0 ? '/' + max : '');
      if (cards[i]) { cards[i].classList.add('is-trapped'); const id = cards[i].querySelector('.pcard__id'); if (id) id.insertAdjacentHTML('beforeend', '<em class="trap-badge">' + label + '</em>'); }
      if (chips[i]) { chips[i].classList.add('is-trapped'); chips[i].title = (chips[i].title || '') + ' · ' + label; }
    });
    let chip = document.getElementById('phaseChip');
    if (!chip) {
      const turn = document.querySelector('.stage__turn');
      if (turn) { chip = document.createElement('span'); chip.id = 'phaseChip'; chip.className = 'phase-chip'; turn.insertAdjacentElement('afterend', chip); }
    }
    if (chip) { chip.textContent = info.name; chip.dataset.phase = ph; chip.title = info.note; }
    if (RULES._phase !== ph) {
      if (RULES._phase) { showBanner(ph === 'krisis' ? 'down' : 'up', 'Fase: ' + info.name, info.note); log('Fase berganti: ' + info.name + '. ' + info.note, ph === 'krisis' ? 'warn' : 'ok'); }
      RULES._phase = ph;
    }
  };

  const baseControls = renderControls;
  renderControls = function () {
    baseControls();
    const p = cur(), hint = document.getElementById('stageHint'), roll = document.getElementById('btnRoll');
    if (!p || S.over || !hint) return;
    if (p.inJail && !p.ai && !S.busy) {
      const max = RULES.TRAP_MAX_TURNS;
      hint.textContent = 'Terjebak di Zona Blackout: lempar angka ' + RULES.TRAP_NEEDED + ' untuk keluar' + (max > 0 ? ' (percobaan ' + ((p.trapTurns || 0) + 1) + '/' + max + ')' : '') + '.';
    }
    if (roll) roll.classList.toggle('is-trap', !!(p.inJail && !p.ai));
    const st = document.getElementById('stage'); if (st) st.classList.toggle('is-trapped', !!(p.inJail && !p.ai));
  };

  const baseNotice = showTurnNotice;
  showTurnNotice = function () {
    baseNotice();
    const p = cur(); if (!p || S.over || !p.inJail) return;
    const box = document.querySelector('.turnbar__card div');
    if (box) box.insertAdjacentHTML('beforeend', '<small class="turnbar__sub">Terjebak: butuh angka ' + RULES.TRAP_NEEDED + '</small>');
  };
})();
