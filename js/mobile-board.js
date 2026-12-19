'use strict';

/* ===================== PAPAN HP: penggalan suku kata untuk nama petak =====================
   Menyisipkan tanda penggal tak terlihat (soft hyphen) di antara suku kata pada kata panjang,
   misalnya "Ko-mu-ni-tas". Browser hanya memotong (dan menampilkan "-") bila kata tidak muat di petak.
   Pasangan file: css/mobile-board.css. Hapus <script src="js/mobile-board.js"> untuk mematikan. */
(function () {
  const SHY = '\u00AD';
  const V = 'aiueoAIUEO';
  const isV = c => V.indexOf(c) >= 0;
  const isL = c => /[A-Za-z]/.test(c);

  // pemenggalan sederhana bahasa Indonesia: V-CV dan VC-CV (ng, ny, kh, sy dianggap satu konsonan)
  function hyph(word) {
    if (word.length < 7 || word.indexOf(SHY) >= 0) return word;
    const pairs = ['ng', 'ny', 'kh', 'sy'];
    const out = [];
    let last = 0;
    for (let i = 1; i < word.length - 2; i++) {
      const a = word[i - 1], b = word[i], c = word[i + 1];
      if (!isL(a) || !isL(b) || !isL(c)) continue;
      if (word[i] === word[i].toUpperCase() && word[i - 1] === word[i - 1].toUpperCase()) continue; // singkatan: PLTS
      let cut = -1;
      if (isV(a) && !isV(b) && isV(c)) cut = i;                               // ko-mu
      else if (!isV(a) && !isV(b) && isV(c) && i >= 2 && isV(word[i - 2])) {   // ris-ti
        cut = pairs.indexOf((a + b).toLowerCase()) >= 0 ? i - 1 : i;           // nga-ng / ka-mo-jang
      }
      if (cut > last + 1 && cut < word.length - 2) { out.push(word.slice(last, cut)); last = cut; }
    }
    out.push(word.slice(last));
    return out.join(SHY);
  }

  function apply(root) {
    const en = typeof I18N !== 'undefined' && I18N.lang === 'en';   // Inggris: biarkan browser memenggal (CSS hyphens:auto)
    (root || document).querySelectorAll('.tile__name').forEach(el => {
      if (el.dataset.hy === el.textContent) return;
      const plain = el.textContent.replace(/\u00AD/g, '');
      const txt = en ? plain : plain.split(' ').map(hyph).join(' ');
      el.textContent = txt;
      el.dataset.hy = txt;
    });
  }

  const board = document.getElementById('board');
  apply(board);
  if (board) new MutationObserver(() => apply(board)).observe(board, { childList: true, subtree: true, characterData: true });
})();
