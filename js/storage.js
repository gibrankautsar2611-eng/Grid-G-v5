'use strict';

/* ===================== Penyimpanan ===================== */
const KEY = { profile: 'gg.profile.v1', settings: 'gg.settings.v1', progress: 'gg.progress.v1', save: 'gg.save.v1', tutorial: 'gg.tutorial.v1' };const Store = {
  ok: (function () { try { localStorage.setItem('gg.t', '1'); localStorage.removeItem('gg.t'); return true; } catch (e) { return false; } })(),
  mem: {},
  get(k, fb) {
    try { const v = this.ok ? localStorage.getItem(k) : this.mem[k]; return v ? JSON.parse(v) : fb; }
    catch (e) { return fb; }
  },
  set(k, v) {
    const s = JSON.stringify(v);
    try { if (this.ok) localStorage.setItem(k, s); else this.mem[k] = s; } catch (e) { this.mem[k] = s; }
  },
  del(k) { try { if (this.ok) localStorage.removeItem(k); } catch (e) {} delete this.mem[k]; }
};
function setCookie(n, v, days) {
  try {
    const d = new Date(Date.now() + days * 864e5);
    document.cookie = n + '=' + encodeURIComponent(v) + ';expires=' + d.toUTCString() + ';path=/;SameSite=Lax';
  } catch (e) {}
}
function getCookie(n) {
  try {
    const m = document.cookie.match('(^|;)\\s*' + n + '\\s*=\\s*([^;]+)');
    return m ? decodeURIComponent(m[2]) : '';
  } catch (e) { return ''; }
}
function uid() { return 'gg-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }

const DEFAULT_SETTINGS = { theme: 'dark', accent: 'voltage', bg: 'doodle', sfx: true, bgm: false, volSfx: 70, volBgm: 30, muted: false, lang: 'id' };
let Settings = Object.assign({}, DEFAULT_SETTINGS, Store.get(KEY.settings, {}));
let Profile = Store.get(KEY.profile, null);
let Progress = Store.get(KEY.progress, { games: [], totals: { plays: 0, bestScore: 0, totalMs: 0, correct: 0, answered: 0 } });
if (!Progress.totals) Progress.totals = { plays: 0, bestScore: 0, totalMs: 0, correct: 0, answered: 0 };
if (!Array.isArray(Progress.games)) Progress.games = [];

function saveSettings() { Store.set(KEY.settings, Settings); }
function saveProfile() {
  Store.set(KEY.profile, Profile);
  if (Profile) {
    const c = getCookie('gg_uid');
    const id = (c && c.split('|')[0]) || uid();
    setCookie('gg_uid', id + '|' + (Profile.name || ''), 365);
  }
}
function saveProgress() { Store.set(KEY.progress, Progress); }
