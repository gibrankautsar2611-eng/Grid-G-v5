'use strict';

/* ============================================================================
   ===== BLOK 1 : AUDIO =======================================================
   Kosongkan ('') untuk memakai suara sintetis bawaan browser.
   Isi dengan URL berkas (mis. 'audio/click.mp3') untuk memakai audio sendiri.
   ========================================================================== */
const AUDIO_SRC = {
  bgm:      'assets/audio/Grid-G_Game Backsound.mp3',
  click:    '',
  dice:     '',
  move:     '',
  correct:  '',
  wrong:    '',
  coin:     '',
  win:      '',
  blackout: '',
  victory:  '',   // fanfare saat pemain menang  (contoh: 'assets/audio/victory.mp3')
  confetti: ''    // letupan konfeti             (contoh: 'assets/audio/confetti.mp3')
};
const AUDIO_VOLUME = { bgm: 0.32, sfx: 0.75 };

/* ============================================================================
   ===== BLOK 2 : LOADING SCREEN ==============================================
   Opsi A -> 'orbit'  : cincin energi berputar mengelilingi inti  (bawaan)
   Opsi B -> 'grid'   : sembilan sel jaringan listrik menyala bergantian
   Opsi C -> 'bar'    : bilah daya dengan persentase + tip kesiapsiagaan
   ========================================================================== */
const LOADER_STYLE = 'orbit';
const LOADER_MS = 2100;

/* ============================================================================
   ===== BLOK 3 : ATURAN PERMAINAN ============================================
   ========================================================================== */
const CONFIG = {
  START_KL: 150,
  LAP_KL: 25,
  TAX_KL: 15,
  REPAIR_KL: 30,
  AI_ACCURACY: 0.55,
  STEP_MS: 115,
  PRETEST_URL: '', POSTTEST_URL: '', ANGKET_URL: ''
};
