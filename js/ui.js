'use strict';

/* ===================== Toast ===================== */
function toast(msg, kind, iconName) {
  const host = $('#toasts'); if (!host) return;
  const el = document.createElement('div');
  el.className = 'toast ' + (kind || '');
  el.innerHTML = ic(iconName || (kind === 'ok' ? 'check' : kind === 'bad' ? 'alert' : 'info')) + '<span>' + esc(msg) + '</span>';
  host.appendChild(el);
  setTimeout(() => { el.classList.add('is-out'); setTimeout(() => el.remove(), 320); }, 2600);
  while (host.children.length > 3) host.firstChild.remove();
}

/* ===================== Tema & pengaturan ===================== */
const ACCENTS = [
  { id: 'voltage', name: 'Voltase', c: '#EDA51C' },
  { id: 'azure',   name: 'Azure',   c: '#2E7CF6' },
  { id: 'teal',    name: 'Teal',    c: '#10A693' },
  { id: 'violet',  name: 'Violet',  c: '#7A62F0' },
  { id: 'coral',   name: 'Koral',   c: '#F0574A' },
  { id: 'lime',    name: 'Lime',    c: '#6FB32B' }
];
function applySettings() {
  const r = document.documentElement;
  r.dataset.theme = Settings.theme;
  r.dataset.accent = Settings.accent;
  r.dataset.bg = Settings.bg;
  $$('#segTheme button').forEach(b => b.setAttribute('aria-pressed', b.dataset.theme === Settings.theme ? 'true' : 'false'));
  $$('#segBg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.bg === Settings.bg ? 'true' : 'false'));
  $$('#swatches .sw').forEach(b => b.setAttribute('aria-pressed', b.dataset.accent === Settings.accent ? 'true' : 'false'));
  const a = ACCENTS.filter(x => x.id === Settings.accent)[0];
  const an = $('#accentName'); if (an && a) an.textContent = t('Warna dipilih: {name}', { name: tr(a.name) });
  const bt = $('#btnTheme');
  if (bt) { bt.innerHTML = ic(Settings.theme === 'dark' ? 'moon' : 'sun'); bt.setAttribute('aria-label', t(Settings.theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap')); }
  const bs = $('#btnSfx');
  if (bs) { bs.innerHTML = ic(Settings.sfx ? 'vol' : 'mute'); bs.setAttribute('aria-pressed', Settings.sfx ? 'true' : 'false'); bs.classList.toggle('on', Settings.sfx); }
  const sw1 = $('#swSfx'), sw2 = $('#swBgm');
  if (sw1) sw1.setAttribute('aria-pressed', Settings.sfx ? 'true' : 'false');
  if (sw2) sw2.setAttribute('aria-pressed', Settings.bgm ? 'true' : 'false');
  paintDoodle();
}
function paintDoodle() {
  const el = $('#bgDoodle'); if (!el) return;
  const ink = getComputedStyle(document.documentElement).getPropertyValue('--doodle-ink').trim() || '#888';
  const c = encodeURIComponent(ink);
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260' viewBox='0 0 260 260'>" +
    "<g fill='none' stroke='" + ink + "' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" +
    "<path d='M30 22 18 44h10l-3 18 18-26h-11z'/>" +
    "<rect x='92' y='18' width='30' height='30' rx='7'/><circle cx='100' cy='26' r='1.9' fill='" + ink + "'/><circle cx='114' cy='40' r='1.9' fill='" + ink + "'/><circle cx='107' cy='33' r='1.9' fill='" + ink + "'/>" +
    "<path d='M170 48V22M160 48l10-26 10 26M164 36h12'/>" +
    "<path d='M214 40a9 9 0 1 1 9-9'/><path d='M205 40h18'/>" +
    "<path d='M44 96c0-5 4-9 9-9s9 4 9 9c0 3-1.5 5-3 6.5-1 1-1.5 2-1.5 3.5h-9c0-1.5-.5-2.5-1.5-3.5-1.5-1.5-3-3.5-3-6.5zM49 112h8M50.5 117h5'/>" +
    "<path d='M104 92s9 10 9 16.5a9 9 0 0 1-18 0C95 102 104 92 104 92z'/>" +
    "<rect x='150' y='92' width='26' height='18' rx='3'/><path d='M153 88l10-5M156 102h6'/>" +
    "<path d='M206 88v22M200 110h12M198 96h16'/>" +
    "<path d='M26 160h14M24 170h18M30 150l6-10 6 10'/>" +
    "<circle cx='96' cy='164' r='13'/><path d='M90 160c0-3.4 2.6-6 6-6s6 2.2 6 5-2.6 3.8-5 5v2'/><circle cx='96' cy='172' r='1' fill='" + ink + "'/>" +
    "<path d='M148 176V154l10 6v-6l10 6v-10h10v26zM152 176v-4M160 176v-4M168 176v-4'/>" +
    "<path d='M212 152a6 6 0 1 1-8 8M204 152a6 6 0 1 1 8 8M198 176h20'/>" +
    "<path d='M34 218a7 7 0 0 1 7-7h14a7 7 0 0 1 0 14H41a7 7 0 0 1-7-7z'/><path d='M62 214v8'/>" +
    "<path d='M106 206 94 228h10l-3 16 18-24h-11z'/>" +
    "<path d='M150 212h24v18h-24zM154 208h4M166 208h4M156 221h12'/>" +
    "<path d='M202 206v8M196 214h16M198 230l6-16M210 230l-6-16'/>" +
    "</g></svg>";
  el.style.backgroundImage = 'url("data:image/svg+xml;utf8,' + svg.replace(/"/g, "'").replace(/#/g, '%23') + '")';
  void c;
}
function buildFloaters() {
  const host = $('#bgFloat'); if (!host) return;
  const names = ['bolt', 'bulb', 'battery', 'drop', 'tower', 'sun'];
  host.innerHTML = names.map(n => '<i>' + ic(n) + '</i>').join('');
}

/* ===================== Navigasi ===================== */
function showView(v) {
  ['play', 'howto', 'data', 'about'].forEach(k => {
    const el = $('#view-' + k); if (!el) return;
    el.hidden = k !== v;
    if (k === v) { el.classList.remove('view'); void el.offsetWidth; el.classList.add('view'); }
  });
  $$('#nav .nav__btn').forEach(b => b.setAttribute('aria-selected', b.dataset.view === v ? 'true' : 'false'));
  if (v === 'data') { renderProgress(); if (typeof checkResume === 'function') checkResume(); }
  closeSheet(); syncPlaying();
  window.scrollTo({ top: 0, behavior: rm() ? 'auto' : 'smooth' });
}

/* ===================== Deteksi perangkat ===================== */
function isMobile() {
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const narrow = window.innerWidth <= 920;
  const ua = /Android|iPhone|iPad|iPod|Mobile|Silk|Windows Phone/i.test(navigator.userAgent || '');
  return narrow || (coarse && ua);
}
function syncDevice() {
  const m = isMobile();
  document.documentElement.dataset.device = m ? 'mobile' : 'desktop';
  placeStage();
  placeSheet(m);
  if (!m) closeSheet();
  syncPlaying();
}
function placeStage() {                              // panel dadu selalu berada di tengah papan (desktop dan HP)
  const stage = $('#stage'), board = $('#board');
  if (!stage || !board) return;
  if (stage.parentNode !== board) board.appendChild(stage);
}
function placeSheet(m) {                             // di HP panel info dipindah ke <body> agar benar-benar menempel di layar
  const sheet = $('#sheet'), bd = $('#sheetBackdrop'), game = $('.game');
  if (!sheet || !bd || !game) return;
  if (m) {
    if (sheet.parentNode !== document.body) { document.body.appendChild(bd); document.body.appendChild(sheet); }
  } else if (sheet.parentNode !== game) { game.appendChild(bd); game.appendChild(sheet); }
}
function syncPlaying() {                             // true saat papan game sedang tampil (dipakai CSS mobile)
  const g = $('#game'), v = $('#view-play');
  document.documentElement.dataset.playing = (g && !g.hidden && v && !v.hidden) ? '1' : '0';
}
function openSheet() {
  const s = $('#sheet'), bd = $('#sheetBackdrop'), bt = $('#btnInfo');
  if (!s) return;
  s.classList.add('is-open'); if (bd) bd.hidden = false; if (bt) bt.setAttribute('aria-expanded', 'true');
  document.documentElement.classList.add('sheet-open');
  const c = $('#btnSheetClose'); if (c) c.focus({ preventScroll: true });
}
function closeSheet() {
  const s = $('#sheet'), bd = $('#sheetBackdrop'), bt = $('#btnInfo');
  if (!s) return;
  s.classList.remove('is-open'); if (bd) bd.hidden = true; if (bt) bt.setAttribute('aria-expanded', 'false');
  document.documentElement.classList.remove('sheet-open');
}

/* ===================== Loading screen ===================== */
const LOADER_TIPS = [
  'Senter dan lampu darurat lebih aman daripada lilin saat listrik padam.',
  'Jauhi kabel putus dan segera lapor ke PLN 123.',
  'Simpan air minum bersih yang cukup untuk tiga hari.',
  'Setelah listrik menyala lagi, nyalakan alat listrik satu per satu.',
  'Nyalakan genset hanya di luar ruangan, jangan di dalam rumah.',
  'Dengan radio baterai, kamu tetap bisa mendengar kabar resmi walau sinyal HP hilang.'
];
function loaderMarkup(style) {
  if (style === 'grid') {
    let cells = '';
    for (let i = 0; i < 9; i++) cells += '<i style="animation-delay:' + (i * 0.11).toFixed(2) + 's"></i>';
    return '<div class="ld-grid" aria-hidden="true">' + cells + '</div>';
  }
  if (style === 'bar') {
    return '<div class="ld-bar" aria-hidden="true">' +
      '<div class="ld-bar__track"><div class="ld-bar__fill" id="ldFill"></div></div>' +
      '<div class="ld-bar__marks"><span>' + t('Gardu') + '</span><span>' + t('Transmisi') + '</span><span>' + t('Rumah') + '</span></div></div>';
  }
  return '<div class="ld-orbit" aria-hidden="true"><div class="ld-orbit__ring"></div><div class="ld-orbit__ring"></div>' +
    '<div class="ld-orbit__core"><svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg></div></div>';
}
function runLoader(done) {
  const host = $('#fxRoot');
  const tip = t(LOADER_TIPS[Math.floor(Math.random() * LOADER_TIPS.length)]);
  const el = document.createElement('div');
  el.className = 'loader';
  el.setAttribute('role', 'status');
  el.innerHTML = '<div class="loader__in">' + loaderMarkup(LOADER_STYLE) +
    '<div><div class="loader__title">' + t('Menyiapkan permainan…') + '</div>' +
    '<p class="loader__tip">' + esc(tip) + '</p></div>' +
    '<div class="loader__pct" id="ldPct">0%</div></div>';
  host.appendChild(el);

  const dur = rm() ? 420 : LOADER_MS;
  const t0 = performance.now();
  const pct = $('#ldPct', el), fill = $('#ldFill', el);
  let raf = 0;
  const tick = () => {
    const k = clamp((performance.now() - t0) / dur, 0, 1);
    const eased = k < 1 ? 1 - Math.pow(1 - k, 2.2) : 1;
    if (pct) pct.textContent = Math.round(eased * 100) + '%';
    if (fill) fill.style.width = (eased * 100).toFixed(1) + '%';
    if (k < 1) raf = requestAnimationFrame(tick);
    else {
      el.classList.add('is-out');
      setTimeout(() => el.remove(), rm() ? 60 : 460);
      done();
    }
  };
  raf = requestAnimationFrame(tick);
  void raf;
}
