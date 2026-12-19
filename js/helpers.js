'use strict';

/* ===================== Util ===================== */
const $  = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rm = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const r6 = () => 1 + Math.floor(Math.random() * 6);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function fmtTime(ms) { const s = Math.floor(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }

/* ===================== Ikon ===================== */
const ICONS = {
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7a2 2 0 1 1-2 2"/>',
  water: '<path d="M3 8c3 0 3 2 6 2s3-2 6-2 3 2 6 2M3 14c3 0 3 2 6 2s3-2 6-2 3 2 6 2"/>',
  flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
  factory: '<path d="M3 21V10l6 4v-4l6 4V6h6v15zM7 21v-3M12 21v-3M17 21v-3"/>',
  tower: '<path d="M12 2v4M7 21 12 6l5 15M9 15h6M10.5 11h3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  store: '<path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9c0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0M9 20v-6h6v6"/>',
  cards: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 0 1 0 6M18 14c2 .6 3 2.7 3 5"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6v2M12 16v2"/>',
  battery: '<rect x="2" y="8" width="17" height="8" rx="2"/><path d="M22 11v2M6 10v4M10 10v4"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  unplug: '<path d="M12 2v6M7 8h10M9 8v4a3 3 0 0 0 6 0V8M12 15v7"/>',
  cut: '<path d="M4 4l16 16M13 2 7 10M17 14l-4 8 1-6"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  kit: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M12 11v5M9.5 13.5h5"/>',
  radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l10-5M8 14h4M16 14h.01M16 17h.01"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h12v4M3 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1V10a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2zM16 14h2"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9.5h.01M15 9.5h.01"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
  pulse: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
  house: '<path d="M4 11 12 4l8 7v9H4zM10 20v-5h4v5"/>',
  check: '<path d="M5 12.5 10 17.5 19 7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  alert: '<path d="M12 3 2 20h20zM12 10v5M12 18h.01"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  save: '<path d="M5 3h11l3 3v15H5zM8 3v6h7V3M8 14h8v7H8z"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  square: '<rect x="4" y="4" width="16" height="16" rx="3"/>',
  sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  shuffle: '<path d="M3 6h4l10 12h4M3 18h4l3-3.6M21 6h-4l-1.6 2M18 3l3 3-3 3M18 15l3 3-3 3"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="3"/><path d="M11 18h2"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
  download: '<path d="M12 3v12M7.5 11 12 15.5 16.5 11M4 20h16"/>',
  upload: '<path d="M12 16V4M7.5 8.5 12 4l4.5 4.5M4 20h16"/>',
  exit: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M9 16l-4-4 4-4M5 12h11"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  vol: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
  shield: '<path d="M12 3 5 5.6v5.6c0 4.2 2.9 7.6 7 9.2 4.1-1.6 7-5 7-9.2V5.6z"/>',
  medal: '<circle cx="12" cy="15" r="6"/><path d="M8.5 9.5 6 3h12l-2.5 6.5M12 12.5l.9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1L9 14.7l2.1-.3z"/>'
};
function ic(name, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || ICONS.question) + '</svg>'; }

/* ===================== Bentuk bidak (gaya Ludo) ===================== */
const TOKEN_SHAPES = {
  pion: {
    name: 'Pion Klasik',
    desc: 'Bidak ludo biasa',
    svg: '<svg viewBox="0 0 32 32" aria-hidden="true">' +
      '<ellipse cx="16" cy="28.4" rx="9.6" ry="2.6" class="tk-dark"/>' +
      '<path class="tk-fill" d="M16 3.2a5.2 5.2 0 0 1 3.5 9c2.4 2 3.9 5.4 4.3 9.4H8.2c.4-4 1.9-7.4 4.3-9.4a5.2 5.2 0 0 1 3.5-9z"/>' +
      '<rect class="tk-fill" x="6.6" y="21.4" width="18.8" height="4.6" rx="2.3"/>' +
      '<path class="tk-hi" d="M13.2 7.4a3.1 3.1 0 0 1 2.6-1.7c.5 0 .6.9.1 1.1a2.6 2.6 0 0 0-1.7 1.4c-.3.6-1.3.1-1-.8z"/>' +
      '<path class="tk-line" d="M8.2 21.6h15.6"/></svg>'
  },
  perisai: {
    name: 'Perisai Siaga',
    desc: 'Lambang penjaga listrik',
    svg: '<svg viewBox="0 0 32 32" aria-hidden="true">' +
      '<ellipse cx="16" cy="28.6" rx="8.6" ry="2.2" class="tk-dark"/>' +
      '<path class="tk-fill" d="M16 2.6 4.8 7v9.4c0 5.8 4.5 10.3 11.2 12.4 6.7-2.1 11.2-6.6 11.2-12.4V7z"/>' +
      '<path class="tk-dark" d="M16.9 9.6 11.4 17h4.2l-.9 6 6-8.4h-4.6z"/>' +
      '<path class="tk-hi" d="M8.4 8.6 14 6.4c.6-.2.9.7.3 1L9.2 9.6c-.6.2-1.1-.7-.8-1z"/></svg>'
  },
  kubah: {
    name: 'Kubah Gardu',
    desc: 'Bidak bulat beratap kubah',
    svg: '<svg viewBox="0 0 32 32" aria-hidden="true">' +
      '<ellipse cx="16" cy="28.4" rx="10" ry="2.6" class="tk-dark"/>' +
      '<rect class="tk-fill" x="5.4" y="22" width="21.2" height="4.8" rx="2.4"/>' +
      '<path class="tk-fill" d="M16 4.2c5.3 0 9.2 4.2 9.2 9.4 0 3.5-1.4 6.3-3.3 8.2H10.1C8.2 19.9 6.8 17.1 6.8 13.6 6.8 8.4 10.7 4.2 16 4.2z"/>' +
      '<circle class="tk-dark" cx="16" cy="13" r="3.4"/>' +
      '<path class="tk-hi" d="M11 9.4a6.4 6.4 0 0 1 4.6-3.2c.6-.1.8.9.2 1.1a5.2 5.2 0 0 0-3.7 2.6c-.4.6-1.4.2-1.1-.5z"/>' +
      '<path class="tk-line" d="M6.8 22.2h18.4"/></svg>'
  }
};
function tokenHTML(shape, pid, cls, title) {
  const s = TOKEN_SHAPES[shape] || TOKEN_SHAPES.pion;
  return '<span class="tk ' + (cls || '') + '" style="--pc:var(--p' + pid + ')"' + (title ? ' title="' + esc(title) + '"' : '') + '>' + s.svg + '</span>';
}
