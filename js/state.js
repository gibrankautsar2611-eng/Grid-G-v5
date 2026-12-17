'use strict';

/* ===================== Status permainan ===================== */
const S = {
  session: 0, started: false, over: false, busy: false, moving: false, modalOpen: false, answered: false,
  mode: '1p_3ai', bo: '24', targetLaps: 3, code: '', shape: 'pion',
  players: [], cur: 0, deck: [], eventDeck: [], log: [], records: [], shown: {},
  card: null, cardPlayer: null, opts: [], storeFromTile: false, storePlayer: null,
  startedAt: 0, elapsed: 0, timer: null, diceTimer: null, noticeTimer: null, inspect: null
};
const cur = () => S.players[S.cur];
const later = (fn, ms) => { const s = S.session; return setTimeout(() => { if (s === S.session) fn(); }, ms); };
