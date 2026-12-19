'use strict';

/* ===================== Dua bahasa (ID / EN) =====================
   Kunci kamus = teks Indonesia. t('teks {x}', { x: 1 }) mengembalikan teks Inggris bila bahasa = 'en',
   selain itu teks Indonesia apa adanya. Teks baru: tulis dalam bahasa Indonesia lewat t(), lalu tambahkan
   padanan Inggris di objek EN di bawah ini. Dimuat setelah storage.js (memakai Settings.lang). */
const I18N = { lang: (typeof Settings !== 'undefined' && Settings.lang === 'en') ? 'en' : 'id' };

const EN = {
  /* --- HTML statis --- */
  'Siaga sebelum padam': 'Ready before the blackout',
  'Grid Guardian — Siaga Sebelum Padam': 'Grid Guardian — Ready Before the Blackout',
  'Grid Guardian — papan permainan edukasi kesiapsiagaan keluarga menghadapi pemadaman listrik.': 'Grid Guardian — an educational board game about family preparedness for power outages.',
  'Grid Guardian — beranda': 'Grid Guardian — home',
  'Navigasi utama': 'Main navigation',
  'Permainan': 'Game',
  'Main': 'Play',
  'Cara Main': 'How to Play',
  'Progres': 'Progress',
  'Tentang': 'About',
  'Bahasa / Language': 'Bahasa / Language',
  'Ganti tema gelap atau terang': 'Switch dark or light theme',
  'Efek suara': 'Sound effects',
  'Pengaturan tampilan': 'Display settings',
  'Mode tampilan': 'Display mode',
  'Terang': 'Light',
  'Gelap': 'Dark',
  'Bahasa': 'Language',
  'Warna aksen': 'Accent color',
  'Latar belakang': 'Background',
  'Polos': 'Plain',
  'Suara': 'Sound',
  'Efek suara (SFX)': 'Sound effects (SFX)',
  'Musik latar': 'Background music',
  'Papan permainan edukasi kesiapsiagaan': 'Educational preparedness board game',
  'Kelilingi 36 petak jaringan listrik Indonesia, jawab kartu siaga, belanja perlengkapan darurat, dan kumpulkan Skor Siaga tertinggi.': 'Travel around 36 tiles of the Indonesian power grid, answer readiness cards, shop for emergency supplies, and collect the highest Readiness Score.',
  'Petak papan': 'Board tiles',
  'Kartu siaga': 'Readiness cards',
  'Durasi Main': 'Play time',
  'Kartu diacak tiap sesi': 'Cards shuffled every session',
  'Progres tersimpan otomatis': 'Progress saved automatically',
  'Ada permainan yang belum selesai': 'You have an unfinished game',
  'Lanjutkan': 'Resume',
  'Hapus': 'Delete',
  'Bersiaplah!': 'Get ready!',
  'Nama Pemain': 'Player name',
  'Contoh: Azzam': 'e.g. Azzam',
  'Bidak': 'Token',
  'Lawan 3 bot': 'Vs 3 bots',
  'Single player melawan bot': 'Single player vs bots',
  '2 Pemain': '2 Players',
  'Dual player lokal': 'Local two-player',
  'Skenario blackout': 'Blackout scenario',
  '24 jam': '24 hours',
  '48 jam': '48 hours',
  '72 jam': '72 hours',
  'Sehari penuh': 'A full day',
  'Dua hari': 'Two days',
  'Tiga hari': 'Three days',
  '4 Pemain': '4 Players',
  'Multiplayer lokal': 'Local multiplayer',
  'Nama pemain lain': "Other players' names",
  'Mulai permainan': 'Start game',
  'Info permainan': 'Game info',
  'Ringkasan pemain': 'Player summary',
  'Tutup info': 'Close info',
  'Waktu': 'Time',
  'Skenario': 'Scenario',
  'Simpan': 'Save',
  'Keluar': 'Exit',
  'Data': 'Data',
  'Sembunyikan keterangan': 'Hide guide',
  'Menunggu': 'Waiting',
  'Lempar dadu': 'Roll dice',
  'Dadu': 'Dice',
  'Panduan': 'Guide',
  'Cara main Grid Guardian': 'How to play Grid Guardian',
  'Permainan ini tidak mencegah blackout. Permainan ini melatih keluarga agar siap menghadapinya.': 'This game does not prevent blackouts. It trains families to be ready for them.',
  'Tujuan': 'Goal',
  'Satu giliran': 'One turn',
  'Dua poin penting': 'Two key points',
  'Profil keluarga': 'Family profiles',
  'Keluarga dengan bayi: air, obat & lampu': 'Family with a baby: water, medicine & lamp',
  'Keluarga dengan lansia: obat, lampu & radio': 'Family with elderly members: medicine, lamp & radio',
  'Keluarga dengan alat medis: power bank, panel surya & obat': 'Family with medical equipment: power bank, solar panel & medicine',
  'Keluarga besar: air, dana darurat & radio': 'Big family: water, emergency fund & radio',
  'Jenis petak': 'Tile types',
  'Petak': 'Tile',
  'Yang terjadi': 'What happens',
  'Data dan progres': 'Data and progress',
  'Data & Progres': 'Data & Progress',
  'Penyimpanan data pemain': 'Player data storage',
  'Ringkasan progres yang tersimpan di perangkat ini.': 'A summary of the progress saved on this device.',
  'Progres tersimpan': 'Saved progress',
  'Unduh cadangan (.json)': 'Download backup (.json)',
  'Pulihkan cadangan': 'Restore backup',
  'Hapus semua data': 'Delete all data',
  'Durasi': 'Duration',
  'Hasil': 'Result',
  'Pengembang': 'Developers',
  "Tim SMP Sains Al-Qur'an Yogyakarta, untuk lomba I2ASPO - IYSA.": "Team of SMP Sains Al-Qur'an Yogyakarta, for the I2ASPO - IYSA competition.",
  'Status': 'Status',
  'Web Grid-G Versi 4.0': 'Grid-G Web Version 4.0',
  'Nomor Darurat': 'Emergency Numbers',
  'Grid Guardian melatih siswa SMP mengenali tindakan aman dan persiapan keluarga saat listrik padam. Permainan ini tidak mencegah blackout, namun permainan ini mensimulasikan blackout dalam bentuk board game digital agar orang bersiap menghadapinya.': 'Grid Guardian trains junior high students to recognize safe actions and family preparations during a blackout. The game does not prevent blackouts, but it simulates them as a digital board game so that people can be ready for them.',

  /* --- nama kamus lain (aksen, bidak, mode) --- */
  'Voltase': 'Voltage', 'Koral': 'Coral',
  'Pion Klasik': 'Classic Pawn', 'Bidak ludo standar': 'Standard ludo pawn',
  'Perisai Siaga': 'Readiness Shield', 'Lambang penjaga jaringan': 'Emblem of the grid guardian',
  'Kubah Gardu': 'Substation Dome', 'Bidak bulat bertudung': 'Round hooded pawn',
  '4 pemain': '4 players', '1 pemain vs 3 robot': '1 player vs 3 robots', '2 pemain': '2 players',

  /* --- loading --- */
  'Menyiapkan jaringan…': 'Preparing the grid…',
  'Senter dan lampu darurat lebih aman daripada lilin saat listrik padam.': 'Flashlights and emergency lamps are safer than candles during a blackout.',
  'Jauhi kabel yang putus dan segera laporkan ke PLN 123.': 'Stay away from broken cables and report them to PLN 123 right away.',
  'Simpan air minum bersih untuk kebutuhan tiga hari.': 'Store clean drinking water for three days.',
  'Nyalakan peralatan listrik bertahap setelah listrik kembali menyala.': 'Turn appliances back on one at a time once the power returns.',
  'Genset hanya boleh dinyalakan di ruang terbuka, jangan di dalam rumah.': 'Run a generator only in open air, never inside the house.',
  'Radio bertenaga baterai tetap memberi informasi resmi saat sinyal mati.': 'A battery-powered radio still gives official information when signals are down.',
  'Gardu': 'Substation', 'Transmisi': 'Transmission', 'Rumah': 'Home',

  /* --- pengaturan/tema --- */
  'Aksen {name}': '{name} accent',
  'Aksen aktif: {name}': 'Active accent: {name}',
  'Tema gelap aktif, ganti ke terang': 'Dark theme on, switch to light',
  'Tema terang aktif, ganti ke gelap': 'Light theme on, switch to dark',

  /* --- permainan --- */
  'Kamu': 'You',
  'Pemain {n}': 'Player {n}',
  'Nama pemain {n}': 'Player {n} name',
  'Giliran': 'Turn',
  'Giliran {name}': '{name}\'s turn',
  'Putaran': 'Lap',
  'Skor': 'Score',
  'skor': 'score',
  'Robot': 'Robot',
  '{n} jam': '{n} hr',
  'blackout {bo} jam': '{bo}-hour blackout',
  'Blackout {bo} jam · {name}': '{bo}-hour blackout · {name}',
  'Sudah dimiliki': 'Owned',
  'Belum dimiliki': 'Not owned yet',
  'Aset yang dibutuhkan {name}': 'Assets needed by {name}',
  'Permainan selesai': 'Game over',
  'Permainan selesai.': 'Game over.',
  'Robot sedang bermain…': 'Robot is playing…',
  'Lempar dadu untuk melanjutkan.': 'Roll the dice to continue.',
  'Dadu berputar…': 'Dice rolling…',
  'Dadu menunjukkan {a} dan {b}': 'Dice show {a} and {b}',
  'Dadu sedang dilempar': 'Dice are being rolled',
  '{name} mendapat {sum} ({a} + {b})': '{name} rolled {sum} ({a} + {b})',
  'Total {n}': 'Total {n}',
  'Petak {n} dari {total}': 'Tile {n} of {total}',
  'Efek petak': 'Tile effect',
  'Bidak di petak ini: {names}.': 'Pieces on this tile: {names}.',
  'Tutup': 'Close',
  'Lanjut': 'Next',
  'Selesai': 'Done',
  'Menang': 'Won',
  'Keterangan petak': 'Tile guide',
  'Kartu permainan': 'Game card',
  'Pertanyaan siaga': 'Readiness question',
  'Kartu situasi': 'Situation card',
  'Kartu peristiwa': 'Event card',
  'Toko Siaga': 'Readiness Store',
  'Aksi komunitas': 'Community action',
  'Hasil permainan': 'Game results',
  'Konfirmasi hapus data': 'Confirm data deletion',
  'Hati-hati, ada jawaban jebakan. Baca semua pilihan.': 'Careful, there is a trap answer. Read every option.',
  'Tepat! +10 Skor Siaga': 'Correct! +10 Readiness Score',
  'Belum tepat. Skor Siaga tidak bertambah': 'Not quite. No Readiness Score gained',
  'Rujukan (sedang diperiksa tim):': 'Source (being reviewed by the team):',
  '{profile} membutuhkan minimal {n} aset profil untuk melewati peristiwa ini. Dimiliki: {own}.': '{profile} needs at least {n} profile assets to get through this event. Owned: {own}.',
  'Siap': 'Ready', 'Belum ada': 'Missing',
  'Siap! +3 Skor Siaga': 'Ready! +3 Readiness Score',
  'Belum siap. −2 Skor Siaga': 'Not ready. −2 Readiness Score',
  'Aset bertanda <b>Dibutuhkan</b> diperiksa oleh Kartu Peristiwa untuk {name}.': 'Assets marked <b>Needed</b> are checked by Event Cards for {name}.',
  'Dibutuhkan': 'Needed',
  'Dimiliki': 'Owned',
  'Pilih satu aksi gratis. Setiap aksi menambah Skor Siaga.': 'Pick one free action. Every action adds Readiness Score.',
  'Skor Siaga': 'Readiness Score',
  'Kabel terputus!': 'Cable cut!',
  'Zona blackout': 'Blackout zone',
  'Bidak dipindahkan ke Zona Blackout. Jauhi kabel putus dan laporkan ke PLN 123.': 'Your piece moves to the Blackout Zone. Stay away from broken cables and report them to PLN 123.',
  'Listrik padam total. Giliran berikutnya kamu membayar biaya perbaikan.': 'Total blackout. On your next turn you pay a repair fee.',
  'Bidak dipindahkan ke Zona Blackout. Lempar angka {need} untuk keluar. Jauhi kabel putus dan laporkan ke PLN 123.': 'Your piece moves to the Blackout Zone. Roll a {need} to get out. Stay away from broken cables and report them to PLN 123.',
  'Listrik padam total. Lempar angka {need} pada salah satu dadu untuk keluar{tail}.': 'Total blackout. Roll a {need} on either die to get out{tail}.',
  ' (maksimal {max} giliran)': ' (max {max} turns)',
  ' (percobaan {n}/{max})': ' (attempt {n}/{max})',
  'Kabel distribusi terputus. Bidakmu dikirim ke Zona Blackout dan harus melempar angka {need} untuk keluar.': 'A distribution cable snaps. Your piece is sent to the Blackout Zone and must roll a {need} to get out.',
  'Kamu terjebak. Lempar angka {need} pada salah satu dadu untuk keluar{tail}.': 'You are trapped. Roll a {need} on either die to get out{tail}.',
  'Kabel terputus: bidakmu dikirim ke Zona Blackout dan harus melempar angka {need} untuk keluar.': 'Cable cut: your piece is sent to the Blackout Zone and must roll a {need} to get out.',
  '{name} melempar angka {need} dan lolos dari Zona Blackout!': '{name} rolled a {need} and escaped the Blackout Zone!',
  'Bantuan komunitas datang! {name} bebas dari Zona Blackout.': 'Community help arrives! {name} is free from the Blackout Zone.',
  'Lolos!': 'Escaped!', 'Bantuan datang': 'Help arrives',
  'Belum ada angka {need}. {name} masih terjebak ({n}).': 'Not {need} or more yet. {name} is still trapped ({n}).',
  'Terjebak {n}': 'Trapped {n}',
  'Terjebak di Zona Blackout: lempar angka {need} untuk keluar{tail}.': 'Trapped in the Blackout Zone: roll a {need} to get out{tail}.',
  'Terjebak: butuh jumlah {need}+': 'Trapped: need a {need}',
  'Terpuruk, tapi tidak sendirian': 'Down, but not alone',
  '{name} mendapat Bantuan Komunitas +{n} KL.': '{name} receives Community Aid +{n} KL.',
  'Di Atas Angin!': 'On a Roll!',
  '{n} jawaban benar beruntun: +{kl} KL.': '{n} correct answers in a row: +{kl} KL.',
  'Fase: {name}': 'Phase: {name}',
  'Masa Tenang': 'Calm Period', 'Krisis': 'Crisis', 'Pemulihan': 'Recovery',
  'Pajak jaringan separuh harga. Jawaban benar memberi +{n} KL.': 'Grid fees are half price. A correct answer gives +{n} KL.',
  'Pajak dua kali lipat. Jawaban salah mengurangi {n} KL.': 'Fees are doubled. A wrong answer costs {n} KL.',
  'Melewati START +{kl} KL ekstra. Jawaban benar +{sc} skor ekstra.': 'Passing START gives +{kl} extra KL. A correct answer gives +{sc} extra score.',

  /* --- akhir permainan, simpan, progres --- */
  'Pemenang: {name}': 'Winner: {name}',
  '{n} aset': '{n} assets',
  '{c}/{a} jawaban tepat': '{c}/{a} correct answers',
  'tanpa kode': 'no code',
  'Rekap untuk peneliti. Salin lalu tempel ke lembar data (satu baris per pemain).': 'Recap for researchers. Copy and paste it into the data sheet (one row per player).',
  'Buka post-test': 'Open post-test', 'Buka angket': 'Open questionnaire',
  'Salin rekap': 'Copy recap', 'Beranda': 'Home', 'Main lagi': 'Play again',
  'Tekan Ctrl+C': 'Press Ctrl+C', 'Tersalin': 'Copied', 'Rekap tersalin': 'Recap copied',
  'Hasil tersimpan di perangkat ini': 'Result saved on this device',
  'Data simpanan rusak, memulai baru': 'Saved data is corrupted, starting a new game',
  '{time} berjalan': '{time} elapsed',
  'disimpan {date}': 'saved {date}',
  'Pemain': 'Player', 'Umur': 'Age', 'Skor terbaik': 'Best score', 'Total waktu main': 'Total play time',
  'Ketepatan jawaban': 'Answer accuracy', 'Penyimpanan': 'Storage',
  'localStorage aktif': 'localStorage active', 'memori sementara': 'temporary memory',
  'tersimpan': 'saved', 'tidak aktif': 'inactive',
  'Belum ada permainan yang tercatat.': 'No games recorded yet.',
  'Cadangan diunduh': 'Backup downloaded', 'Cadangan dipulihkan': 'Backup restored',
  'Berkas cadangan tidak dikenali': 'Backup file not recognized', 'Gagal membaca berkas': 'Could not read the file',
  'Nama pemain minimal 2 huruf.': 'Player name must be at least 2 letters.',
  'Umur harus angka 5–99 tahun.': 'Age must be a number from 5 to 99.',
  'Nama dan umur wajib diisi. Umur 5–99 tahun.': 'Name and age are required. Age 5–99.',
  'Simpanan dihapus': 'Saved game deleted',
  'Permainan tersimpan': 'Game saved',
  'Permainan disimpan, bisa dilanjutkan nanti': 'Game saved, you can resume it later',
  'Konfirmasi': 'Confirm', 'Hapus semua data?': 'Delete all data?',
  'Profil, pengaturan, riwayat skor, dan permainan tersimpan akan dihapus dari perangkat ini. Tindakan ini tidak bisa dibatalkan.': 'Your profile, settings, score history, and saved game will be deleted from this device. This cannot be undone.',
  'Batal': 'Cancel', 'Ya, hapus': 'Yes, delete', 'Semua data dihapus': 'All data deleted',

  /* --- dashboard --- */
  'Ringkasan progres': 'Progress summary', 'Akurasi jawaban': 'Answer accuracy', 'jawaban tepat': 'correct answers',
  'Skor terakhir': 'Last score', 'dari skor terbaik': 'of best score', 'Waktu bermain': 'Play time',
  'Total': 'Total', 'Rata-rata / game': 'Average / game', 'Game selesai': 'Games finished',
  'Game terakhir': 'Recent games',
  'Belum ada permainan. Mainkan satu game, lalu lihat progresmu di sini.': 'No games yet. Play one game, then see your progress here.'
};

/* Petak papan (urutan sesuai boardSpaces) */
const BOARD_EN = [
  ['START', 'START: Main Substation', 'The start of the journey. Each time you pass this tile you get +{lap} KL and one lap is counted.'],
  ['Cirata Solar', 'Cirata Floating Solar Plant', 'The largest floating solar plant in West Java.'],
  ['Event', 'Event Card', 'A blackout strikes. Your family\'s asset readiness is checked.'],
  ['Sumatra EHV', 'Sumatra 275 kV Transmission Line', 'An extra-high-voltage line linking cities across Sumatra.'],
  ['Readiness Store', 'Readiness Store', 'Shop for preparedness assets to protect your family during an outage.'],
  ['Toba Hydro', 'Lake Toba Hydropower Plant', 'A hydropower plant that uses the flow of Lake Toba.'],
  ['Situation', 'Situation Card', 'Choose the safest action in the middle of an emergency.'],
  ['Suralaya', 'Suralaya Coal Plant', 'A main pillar of Java\'s power supply.'],
  ['Carbon Tax', 'Clean Carbon Tax', 'A clean-energy contribution of {tax} KL.'],
  ['Blackout Zone', 'BLACKOUT ZONE', 'Total blackout.'],
  ['Sidrap Wind', 'Sidrap Wind Farm, Sulawesi', 'The first large-scale wind farm in Indonesia.'],
  ['Community', 'Community Action', 'A free social action that strengthens community preparedness.'],
  ['Batam Gas', 'Batam Island Gas Plant', 'A gas plant that balances the power load in Batam.'],
  ['Situation', 'Situation Card', 'Quick decisions determine your family\'s safety.'],
  ['Bali Substation', 'Bali Main Substation', 'A substation delivering power to Bali\'s tourist areas.'],
  ['Event', 'Event Card', 'Another outage strikes, this time on a different scale.'],
  ['Kamojang', 'Kamojang Geothermal Plant', 'The oldest geothermal plant in Indonesia.'],
  ['Readiness Store', 'Readiness Store', 'A second chance to complete your family\'s emergency bag.'],
  ['Rest Post', 'Community Readiness Post', 'Rest at the community post. No effect this turn.'],
  ['Sea Cable', 'Java–Bali Submarine Cable', 'An undersea cable that balances power between islands.'],
  ['Situation', 'Situation Card', 'Safe choices under the pressure of a long outage.'],
  ['Tambora Diesel', 'Tambora Diesel Plant, NTB', 'A backup diesel plant for remote areas.'],
  ['Community', 'Community Action', 'Neighborly cooperation eases the impact of the outage.'],
  ['Village Hydro', 'Village Micro-Hydro Plant', 'A micro-hydro plant managed by villagers.'],
  ['Event', 'Event Card', 'A new disruption tests how complete your emergency bag is.'],
  ['Rooftop Solar', 'Urban Rooftop Solar', 'Rooftop solar panels that reduce daytime grid load.'],
  ['Grid Fee', 'Grid Maintenance Fee', 'Distribution network maintenance cost of {tax} KL.'],
  ['Broken Cable', 'BROKEN CABLE!', 'A distribution cable snaps.'],
  ['Saguling Hydro', 'Saguling Hydropower Plant', 'A hydropower plant upstream of the Citarum River.'],
  ['Readiness Store', 'Readiness Store', 'One last top-up before closing the lap.'],
  ['Medan Substation', 'Medan Main Substation', 'A power distribution hub for North Sumatra.'],
  ['Situation', 'Situation Card', 'The right action keeps everyone at home safe.'],
  ['Paiton', 'Paiton Coal Plant', 'A large steam power plant on the East Java coast.'],
  ['Community', 'Community Action', 'A neighborhood network gets help there faster.'],
  ['School Solar', 'School Rooftop Solar', 'School solar panels as emergency backup power.'],
  ['Event', 'Event Card', 'One last event before returning to the main substation.']
];

/* Jenis petak */
const TYPE_EN = {
  start:     ['Start', 'Each time you pass START, you get +{lap} KL and one lap is completed.'],
  quiz:      ['Readiness question', 'A question card with 3 options. A correct answer gives +10 Readiness Score, then an explanation appears.'],
  action:    ['Situation card', 'Like a readiness question, but about quick decisions during a blackout.'],
  event:     ['Event card', 'A blackout strikes. Your family\'s needed assets are checked: +3 if ready, −2 if not.'],
  store:     ['Readiness Store', 'Buy an emergency lamp, power bank, water, medicine kit, radio, emergency fund, or solar panel.'],
  community: ['Community action', 'Pick one of three free actions to gain Readiness Score.'],
  tax:       ['Tax', 'Pay a grid maintenance fee of {tax} KL.'],
  rest:      ['Rest', 'No effect. A chance to plan your next turn.'],
  jail:      ['Blackout zone', ''],
  goto_jail: ['Broken cable', '']
};

/* Blok HTML statis dengan tag di dalamnya (data-i18n-k) */
const HTML_EN = {
  heroTitle: 'Protect your family before the <em>lights go out</em>.',
  goal: 'Each player represents one family. Complete laps around the board according to the game length you chose. The player with the highest <b>Readiness Score</b> wins. If tied, the winner is whoever has more assets, then more KL.',
  turn: '<li>Press <b>Roll dice</b>; your piece moves as many tiles as the dice show.</li>' +
        '<li>The effect of the tile you land on is carried out.</li>' +
        '<li>The <b>Readiness Store</b> can be opened at any time before rolling.</li>',
  points: '<li><b>Power Credits (KL):</b> the in-game currency. You start with 150 KL and gain 25 KL each time you pass START.</li>' +
          '<li><b>Readiness Score:</b> decides the winner. A correct answer gives +10 score, Event Cards give +3/−2 score, and Community Actions give an extra +2/+3 score.</li>',
  emergency: 'PLN <b>123</b> · Ambulance <b>119</b> · your local disaster agency (BPBD). In case of an emergency.'
};

function t(key, params) {
  let s = (I18N.lang === 'en' && EN[key] !== undefined) ? EN[key] : key;
  if (params) s = s.replace(/\{(\w+)\}/g, (m, k) => (params[k] !== undefined ? params[k] : m));
  return s;
}
const tr = t;                                   // alias untuk kode yang memakai variabel lokal bernama t

/* ---------- Data permainan: simpan versi Indonesia sekali, lalu tukar sesuai bahasa ---------- */
let I18N_ORIG = null;
function localizeData() {
  if (!I18N_ORIG) {
    I18N_ORIG = {
      profiles: JSON.parse(JSON.stringify(familyProfiles)),
      assets: JSON.parse(JSON.stringify(preparednessAssets)),
      events: JSON.parse(JSON.stringify(eventCards)),
      situations: JSON.parse(JSON.stringify(situationCards)),
      community: JSON.parse(JSON.stringify(communityActions)),
      board: boardSpaces.map(s => ({ short: s.short, name: s.name, desc: s.desc })),
      type: Object.keys(TYPE).reduce((o, k) => { o[k] = { label: TYPE[k].label, about: TYPE[k].about }; return o; }, {}),
      mode: Object.assign({}, MODE_LABEL)
    };
  }
  const en = I18N.lang === 'en' && typeof DATA_EN !== 'undefined';
  const O = I18N_ORIG, E = en ? DATA_EN : null;
  Object.keys(familyProfiles).forEach(k => { familyProfiles[k].name = en ? E.profiles[k].name : O.profiles[k].name; });
  preparednessAssets.forEach((a, i) => {
    const src = en ? E.assets[a.id] : O.assets[i];
    a.name = src.name; a.desc = src.desc; a.source = src.source;
  });
  eventCards.forEach((c, i) => {
    const src = en ? E.events[i] : O.events[i];
    c.title = src.title; c.desc = src.desc; c.tip = src.tip; c.source = src.source;
  });
  Object.keys(situationCards).forEach(bo => situationCards[bo].forEach((c, i) => {
    const src = en ? E.situations[bo][i] : O.situations[bo][i];
    c.q = src.q; c.options = src.options.slice(); c.explanation = src.explanation; c.source = src.source;
  }));
  communityActions.forEach((c, i) => {
    const src = en ? E.community[i] : O.community[i];
    c.label = src.label; c.tip = src.tip; c.source = src.source;
  });
  const fill = s => s.replace('{lap}', CONFIG.LAP_KL).replace('{tax}', CONFIG.TAX_KL);
  boardSpaces.forEach((s, i) => {
    if (en) { s.short = BOARD_EN[i][0]; s.name = BOARD_EN[i][1]; s.desc = fill(BOARD_EN[i][2]); }
    else { s.short = O.board[i].short; s.name = O.board[i].name; s.desc = O.board[i].desc; }
  });
  Object.keys(TYPE).forEach(k => {
    if (en && TYPE_EN[k]) { TYPE[k].label = TYPE_EN[k][0]; if (TYPE_EN[k][1]) TYPE[k].about = fill(TYPE_EN[k][1]); }
    else { TYPE[k].label = O.type[k].label; TYPE[k].about = O.type[k].about; }
  });
  Object.keys(MODE_LABEL).forEach(k => { MODE_LABEL[k] = en ? t(O.mode[k]) : O.mode[k]; });
  Object.keys(TOKEN_SHAPES).forEach(k => {
    const s = TOKEN_SHAPES[k];
    if (!s._id) s._id = { name: s.name, desc: s.desc };
    s.name = t(s._id.name); s.desc = t(s._id.desc);
  });
  if (typeof applyTrapText === 'function') applyTrapText();
}

/* ---------- Penerjemah teks statis (teks, atribut, blok HTML) ---------- */
const I18N_ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
const I18N_SKIP = '#modalRoot, #fxRoot, .tile, #players, #pstrip, #toasts, #stageHint, #diceTotal, #stageTitle, #stageDesc, #stageType, #hudName, #resumeInfo, #progressKv, #historyTable, #dash, #legend, #tileTable, #tokenPick, #extraPlayersBox, #accentName, script, style, textarea, pre, code';
const I18N_ASKIP = '#modalRoot, #fxRoot, .tile, #toasts, script, style';
const i18nText = new WeakMap(), i18nAttr = new WeakMap(), i18nHtml = new WeakMap();

function i18nApply(root) {
  root = root || document.body;
  const en = I18N.lang === 'en';
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    const p = n.parentElement;
    if (!p || p.closest(I18N_SKIP) || p.closest('[data-i18n-k]')) return;
    let rec = i18nText.get(n);
    if (rec && n.nodeValue !== rec.orig && n.nodeValue !== rec.cur) rec = null;
    const orig = rec ? rec.orig : n.nodeValue;
    const key = orig.trim().replace(/\s+/g, ' ');
    if (!key || EN[key] === undefined) return;
    const lead = orig.match(/^\s*/)[0], tail = orig.match(/\s*$/)[0];
    const cur = en ? lead + EN[key] + tail : orig;
    i18nText.set(n, { orig: orig, cur: cur });
    if (n.nodeValue !== cur) n.nodeValue = cur;
  });
  $$('*', root).forEach(el => {
    if (el.closest(I18N_ASKIP)) return;
    I18N_ATTRS.forEach(a => {
      if (!el.hasAttribute(a)) return;
      const store = i18nAttr.get(el) || {};
      let rec = store[a];
      const val = el.getAttribute(a);
      if (rec && val !== rec.orig && val !== rec.cur) rec = null;
      const orig = rec ? rec.orig : val;
      if (EN[orig] === undefined) return;
      const cur = en ? EN[orig] : orig;
      store[a] = { orig: orig, cur: cur };
      i18nAttr.set(el, store);
      if (val !== cur) el.setAttribute(a, cur);
    });
  });
  $$('[data-i18n-k]', root).forEach(el => {
    if (!i18nHtml.has(el)) i18nHtml.set(el, el.innerHTML);
    const k = el.dataset.i18nK;
    el.innerHTML = (en && HTML_EN[k]) ? HTML_EN[k] : i18nHtml.get(el);
  });
  document.documentElement.lang = en ? 'en' : 'id';
  document.title = en ? EN['Grid Guardian — Siaga Sebelum Padam'] : 'Grid Guardian — Siaga Sebelum Padam';
  const md = document.querySelector('meta[name="description"]');
  if (md) {
    if (!md.dataset.id) md.dataset.id = md.content;
    md.content = en ? EN[md.dataset.id] || md.dataset.id : md.dataset.id;
  }
  const bl = $('#btnLang'); if (bl) bl.innerHTML = '<b>' + (en ? 'EN' : 'ID') + '</b>';
  $$('#segLang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === I18N.lang ? 'true' : 'false'));
}

function setLang(lang) {
  I18N.lang = lang === 'en' ? 'en' : 'id';
  Settings.lang = I18N.lang;
  saveSettings();
  if (typeof relocalize === 'function') relocalize(); else { localizeData(); i18nApply(document.body); }
}
