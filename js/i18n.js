'use strict';

/* ===================== Dua bahasa (ID / EN) =====================
   Kunci kamus = teks Indonesia. t('teks {x}', { x: 1 }) mengembalikan teks Inggris bila bahasa = 'en',
   selain itu teks Indonesia apa adanya. Teks baru: tulis dalam bahasa Indonesia lewat t(), lalu tambahkan
   padanan Inggris di objek EN di bawah ini. Dimuat setelah storage.js (memakai Settings.lang). */
const I18N = { lang: (typeof Settings !== 'undefined' && Settings.lang === 'en') ? 'en' : 'id' };

const EN = {
  /* --- HTML statis --- */
  'Siap sebelum listrik padam': 'Ready before the power goes out',
  'Grid Guardian: Siap Sebelum Listrik Padam': 'Grid Guardian: Ready Before the Power Goes Out',
  'Grid Guardian: board game edukasi yang melatih keluarga supaya siap saat listrik padam.': 'Grid Guardian: an educational board game that helps families get ready for power outages.',
  'Grid Guardian, kembali ke beranda': 'Grid Guardian, back to home',
  'Menu utama': 'Main menu',
  'Permainan': 'Game',
  'Main': 'Play',
  'Cara Main': 'How to Play',
  'Progres': 'Progress',
  'Tentang': 'About',
  'Tentang Grid Guardian': 'About Grid Guardian',
  'Bahasa / Language': 'Bahasa / Language',
  'Ganti tema gelap atau terang': 'Switch between dark and light theme',
  'Efek suara': 'Sound effects',
  'Pengaturan tampilan': 'Display settings',
  'Tema tampilan': 'Theme',
  'Terang': 'Light',
  'Gelap': 'Dark',
  'Bahasa': 'Language',
  'Warna utama': 'Main color',
  'Latar belakang': 'Background',
  'Polos': 'Plain',
  'Suara': 'Sound',
  'Efek suara (SFX)': 'Sound effects (SFX)',
  'Musik latar': 'Background music',
  'Bisukan semua suara': 'Mute all sound',
  'Nyalakan semua suara': 'Unmute all sound',
  'Bisukan efek suara': 'Mute sound effects',
  'Nyalakan efek suara': 'Unmute sound effects',
  'Bisukan musik': 'Mute music',
  'Nyalakan musik': 'Unmute music',
  'Volume efek suara': 'Sound effects volume',
  'Volume musik': 'Music volume',
  'Board game seru untuk belajar siap siaga saat listrik padam': 'A fun board game about getting ready for power outages',
  'Kelilingi 36 petak, jawab pertanyaan, beli perlengkapan darurat, dan kumpulkan Skor Siaga sebanyak mungkin!': 'Move around 36 spaces, answer questions, buy emergency supplies, and get the highest Readiness Score you can!',
  'Petak papan': 'Board spaces',
  'Kartu siaga': 'Readiness cards',
  'Menit bermain': 'Minutes to play',
  'Kartu diacak setiap permainan': 'Cards are shuffled every game',
  'Tersimpan otomatis': 'Saves automatically',
  'Bisa di laptop & HP': 'Works on laptop & phone',
  'Kamu punya permainan yang belum selesai': 'You have an unfinished game',
  'Lanjutkan': 'Continue',
  'Hapus': 'Delete',
  'Ayo bersiap!': 'Let\'s get ready!',
  'Nama pemain': 'Player name',
  'Contoh: Azzam': 'Example: Azzam',
  'Bidak': 'Token',
  'Lawan 3 robot': 'Against 3 robots',
  'Main sendiri melawan 3 robot': 'Play alone against 3 robots',
  '2 Pemain': '2 Players',
  'Main berdua, bergantian': 'Two players take turns',
  'Lama listrik padam': 'Blackout length',
  'Selamat!': 'Congratulations!',
  '{name} menang!': '{name} wins!',
  'Ketuk untuk menutup': 'Tap to close',
  'TERJEBAK': 'TRAPPED',
  'Kamu terjebak di {place}!': 'You are stuck in {place}!',
  'Zona Blackout': 'the Blackout Zone',
  'Kabel Putus': 'the Broken Cable space',
  '24 jam': '24 hours',
  '48 jam': '48 hours',
  '72 jam': '72 hours',
  'Sehari penuh': 'One full day',
  'Dua hari': 'Two days',
  'Tiga hari': 'Three days',
  '4 Pemain': '4 Players',
  'Main berempat, bergantian': 'Four players take turns',
  'Nama pemain lain': 'Other players\' names',
  'Mulai bermain': 'Start the game',
  'Info permainan': 'Game info',
  'Ringkasan pemain': 'Player summary',
  'Tutup info': 'Close info',
  'Waktu': 'Time',
  'Lama padam': 'Blackout',
  'Simpan': 'Save',
  'Keluar': 'Exit',
  'Data': 'Data',
  'Catatan permainan': 'Game log',
  'Sembunyikan catatan': 'Hide log',
  'Sembunyikan keterangan': 'Hide guide',
  'Menunggu': 'Waiting',
  'Lempar dadu': 'Roll the dice',
  'Dadu': 'Dice',
  'Panduan': 'Guide',
  'Cara bermain Grid Guardian': 'How to play Grid Guardian',
  'Game ini tidak bisa mencegah listrik padam. Tapi game ini bisa melatih kamu dan keluargamu supaya siap saat itu terjadi.': 'This game can\'t stop a blackout. But it can help you and your family get ready for one.',
  'Tujuan': 'Goal',
  'Untuk apa game ini?': 'What is this game for?',
  'Dalam satu giliran': 'On your turn',
  'Dua hal penting': 'Two things to know',
  'Profil keluarga': 'Family profiles',
  'Keluarga dengan bayi: butuh air, obat & lampu': 'Family with a baby: needs water, medicine & a lamp',
  'Keluarga dengan lansia: butuh obat, lampu & radio': 'Family with elderly members: needs medicine, a lamp & a radio',
  'Keluarga dengan alat medis: butuh power bank, panel surya & obat': 'Family with medical equipment: needs a power bank, a solar panel & medicine',
  'Keluarga besar: butuh air, dana darurat & radio': 'Big family: needs water, an emergency fund & a radio',
  'Jenis petak': 'Types of spaces',
  'Petak': 'Space',
  'Apa yang terjadi': 'What happens',
  'Data dan progres': 'Data and progress',
  'Data & Progres': 'Data & Progress',
  'Data pemain': 'Player data',
  'Catatan permainanmu yang tersimpan di perangkat ini.': 'Your game records, saved on this device.',
  'Progres kamu': 'Your progress',
  'Unduh cadangan (.json)': 'Download backup (.json)',
  'Muat cadangan': 'Load backup',
  'Hapus semua data': 'Delete all data',
  'Lama main': 'Play time',
  'Hasil': 'Result',
  'Tim pembuat': 'The team',
  'Siswa SMP Sains Al-Qur\'an Yogyakarta. Dibuat untuk lomba I2ASPO - IYSA.': 'Students of SMP Sains Al-Qur\'an Yogyakarta. Made for the I2ASPO - IYSA competition.',
  'Versi': 'Version',
  'Grid-G versi web 4.0': 'Grid-G web version 4.0',
  'Nomor darurat': 'Emergency numbers',
  'Grid Guardian membantu siswa SMP belajar apa yang perlu dilakukan keluarga saat listrik padam. Game ini tidak bisa mencegah listrik padam. Tapi lewat board game digital ini, kamu bisa berlatih supaya lebih siap.': 'Grid Guardian helps middle school students learn what a family should do when the power goes out. The game can\'t stop a blackout. But with this digital board game, you can practice and be better prepared.',

  /* --- nama kamus lain (aksen, bidak, mode) --- */
  'Voltase': 'Voltage',
  'Koral': 'Coral',
  'Pion Klasik': 'Classic Pawn',
  'Bidak ludo biasa': 'A regular ludo token',
  'Perisai Siaga': 'Readiness Shield',
  'Lambang penjaga listrik': 'The grid guardian badge',
  'Kubah Gardu': 'Substation Dome',
  'Bidak bulat beratap kubah': 'A round token with a dome top',
  '4 pemain': '4 players',
  '1 pemain vs 3 robot': '1 player vs 3 robots',
  '2 pemain': '2 players',
  'Robot Sumatra': 'Sumatra Robot',
  'Robot Kalimantan': 'Kalimantan Robot',
  'Robot Sulawesi': 'Sulawesi Robot',

  /* --- loading --- */
  'Menyiapkan permainan…': 'Getting the game ready…',
  'Senter dan lampu darurat lebih aman daripada lilin saat listrik padam.': 'Flashlights and emergency lamps are safer than candles in a blackout.',
  'Jauhi kabel putus dan segera lapor ke PLN 123.': 'Stay away from broken cables and call PLN 123 right away.',
  'Simpan air minum bersih yang cukup untuk tiga hari.': 'Keep enough clean drinking water for three days.',
  'Setelah listrik menyala lagi, nyalakan alat listrik satu per satu.': 'When the power comes back, turn your devices on one at a time.',
  'Nyalakan genset hanya di luar ruangan, jangan di dalam rumah.': 'Only run a generator outside, never inside the house.',
  'Dengan radio baterai, kamu tetap bisa mendengar kabar resmi walau sinyal HP hilang.': 'With a battery radio, you can still hear official news when your phone has no signal.',
  'Gardu': 'Substation',
  'Transmisi': 'Power lines',
  'Rumah': 'Home',

  /* --- pengaturan/tema --- */
  'Warna {name}': '{name} color',
  'Warna dipilih: {name}': 'Selected color: {name}',
  'Ganti ke tema terang': 'Switch to light theme',
  'Ganti ke tema gelap': 'Switch to dark theme',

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
  '{n} jam': '{n} hours',
  'listrik padam {bo} jam': '{bo}-hour blackout',
  'Padam {bo} jam · {name}': '{bo}-hour blackout · {name}',
  'Sudah punya': 'Have it',
  'Belum punya': 'Missing',
  'Aset yang dibutuhkan {name}': 'Assets that {name} needs',
  'Permainan selesai': 'Game over',
  'Permainan selesai.': 'Game over.',
  'Robot sedang bermain…': 'The robot is playing…',
  'Tekan Lempar dadu untuk jalan.': 'Press Roll the dice to move.',
  'Dadu sedang dilempar…': 'Rolling the dice…',
  'Hasil dadu: {a} dan {b}': 'The dice show {a} and {b}',
  'Dadu sedang dilempar': 'The dice are rolling',
  '{name} dapat angka {sum} ({a} + {b})': '{name} rolled {sum} ({a} + {b})',
  'Jumlah {n}': 'Total {n}',
  'Petak {n} dari {total}': 'Space {n} of {total}',
  'Yang terjadi di sini': 'What happens here',
  'Bidak yang ada di sini: {names}.': 'Tokens on this space: {names}.',
  'Tutup': 'Close',
  'Lanjut': 'Next',
  'Selesai': 'Done',
  'Menang': 'Won',
  'Arti setiap petak': 'What each space means',
  'Kartu permainan': 'Game card',
  'Pertanyaan siaga': 'Readiness Question',
  'Kartu situasi': 'Situation Card',
  'Kartu peristiwa': 'Event Card',
  'Toko Siaga': 'Readiness Store',
  'Aksi komunitas': 'Community Action',
  'Hasil permainan': 'Game results',
  'Konfirmasi hapus data': 'Confirm deleting data',
  'Awas, ada jawaban jebakan! Baca semua pilihan dulu.': 'Watch out, one answer is a trick! Read all the choices first.',
  'Benar! +10 Skor Siaga': 'Correct! +10 Readiness Score',
  'Belum tepat. Skor Siaga tidak bertambah. Coba lagi di kartu berikutnya, ya!': 'Not quite. Your Readiness Score stays the same. Try again on the next card!',
  'Sumber (sedang dicek tim):': 'Source (being checked by the team):',
  '{profile} butuh minimal {n} aset yang sesuai untuk melewati peristiwa ini. Kamu punya {own}.': '{profile} needs at least {n} of the right assets to get through this event. You have {own}.',
  'Siap': 'Ready',
  'Siap! +3 Skor Siaga': 'Ready! +3 Readiness Score',
  'Belum siap. −2 Skor Siaga': 'Not ready. −2 Readiness Score',
  'Kartu Peristiwa akan mengecek aset bertanda <b>Dibutuhkan</b> untuk {name}.': 'Event Cards will check the assets marked <b>Needed</b> for {name}.',
  'Dibutuhkan': 'Needed',
  'Sudah dibeli': 'Bought',
  'Pilih satu aksi gratis. Semua aksi menambah Skor Siaga.': 'Pick one free action. Every action raises your Readiness Score.',
  'Skor Siaga': 'Readiness Score',
  'Kabel putus!': 'Broken cable!',
  'Zona blackout': 'Blackout Zone',
  'Bidakmu terjebak di petak Kabel Putus. Jangan dekati kabel putus, lalu lapor ke PLN 123.': 'Your token is stuck on the Broken Cable space. Stay away from broken cables and call PLN 123.',
  'Listrik padam total. Di giliran berikutnya, kamu harus membayar biaya perbaikan.': 'Total blackout. On your next turn, you must pay a repair fee.',
  'Bidakmu terjebak di petak Kabel Putus. Kamu perlu jumlah dadu {need} atau lebih untuk keluar. Jangan dekati kabel putus, lalu lapor ke PLN 123.': 'Your token is stuck on the Broken Cable space. You need a total of {need} or more on the dice to get out. Stay away from broken cables and call PLN 123.',
  'Listrik padam total. Kamu bisa keluar kalau jumlah kedua dadu {need} atau lebih{tail}.': 'Total blackout. You can get out when the two dice add up to {need} or more{tail}.',
  ' (paling lama {max} giliran)': ' (you wait {max} turns at most)',
  ' (kesempatan {n}/{max})': ' (try {n} of {max})',
  'Kabel listrik putus! Bidakmu terjebak di sini. Kamu perlu jumlah dadu {need} atau lebih untuk keluar.': 'A power cable broke! Your token is stuck here. You need a total of {need} or more on the dice to get out.',
  'Kamu terjebak. Kamu bisa keluar kalau jumlah kedua dadu {need} atau lebih{tail}.': 'You\'re stuck. You can get out when the two dice add up to {need} or more{tail}.',
  'Kabel putus! Bidakmu terjebak di petak ini. Kamu perlu jumlah dadu {need} atau lebih untuk keluar.': 'Broken cable! Your token is stuck on this space. You need a total of {need} or more on the dice to get out.',
  '{name} dapat jumlah dadu {need} atau lebih dan berhasil keluar dari {place}!': '{name} rolled {need} or more and got out of {place}!',
  'Bantuan Komunitas datang! {name} bisa keluar dari {place}.': 'Community Help is here! {name} gets out of {place}.',
  'Berhasil keluar!': 'You\'re out!',
  'Bantuan datang!': 'Help is here!',
  'Jumlah dadu belum {need} atau lebih. {name} masih terjebak ({n}).': 'Not {need} or more yet. {name} is still stuck ({n}).',
  'Terjebak {n}': 'Stuck {n}',
  'Terjebak di {place}. Kamu perlu jumlah dadu {need} atau lebih untuk keluar{tail}.': 'Stuck in {place}. You need a total of {need} or more to get out{tail}.',
  'Terjebak: butuh jumlah {need}+': 'Stuck: you need {need}+',
  'Sedang terpuruk? Kamu tidak sendirian': 'Struggling? You\'re not alone',
  '{name} dapat Bantuan Komunitas +{n} KL.': '{name} gets Community Help: +{n} KL.',
  'Di Atas Angin!': 'On a Roll!',
  '{n} jawaban benar berturut-turut! Bonus +{kl} KL.': '{n} correct answers in a row! Bonus +{kl} KL.',
  'Fase baru: {name}': 'New phase: {name}',
  'Masa Tenang': 'Calm',
  'Krisis': 'Crisis',
  'Pemulihan': 'Recovery',
  'Biaya jaringan jadi setengah harga. Jawaban benar dapat bonus +{n} KL.': 'Grid fees are half price. Each correct answer gives a bonus of +{n} KL.',
  'Biaya jaringan jadi dua kali lipat. Jawaban salah mengurangi {n} KL.': 'Grid fees are doubled. Each wrong answer costs {n} KL.',
  'Lewat START dapat tambahan +{kl} KL. Jawaban benar dapat tambahan +{sc} skor.': 'Passing START gives +{kl} extra KL. Each correct answer gives +{sc} extra points.',

  /* --- akhir permainan, simpan, progres --- */
  'Pemenang: {name}': 'Winner: {name}',
  '{n} aset': '{n} assets',
  '{c}/{a} jawaban benar': '{c}/{a} correct',
  'tanpa kode': 'no code',
  'Rekap untuk peneliti. Salin, lalu tempel ke lembar data (satu baris untuk satu pemain).': 'Summary for researchers. Copy it and paste it into the data sheet (one row for each player).',
  'Buka post-test': 'Open post-test',
  'Isi angket': 'Fill in the survey',
  'Salin rekap': 'Copy summary',
  'Beranda': 'Home',
  'Main lagi': 'Play again',
  'Tekan Ctrl+C': 'Press Ctrl+C',
  'Sudah disalin': 'Copied',
  'Rekap sudah disalin': 'Summary copied',
  'Hasil permainan disimpan di perangkat ini': 'Your result is saved on this device',
  'Data simpanan rusak. Permainan dimulai dari awal.': 'The saved game is broken. Starting a new game.',
  'sudah {time}': '{time} played',
  'disimpan {date}': 'saved {date}',
  'Pemain': 'Player',
  'Umur': 'Age',
  'Jumlah permainan': 'Games played',
  'Skor terbaik': 'Best score',
  'Total waktu bermain': 'Total play time',
  'Jawaban benar': 'Correct answers',
  'Penyimpanan': 'Storage',
  'Aktif (localStorage)': 'On (localStorage)',
  'Sementara (hilang saat ditutup)': 'Temporary (lost when closed)',
  'tersimpan': 'saved',
  'tidak aktif': 'off',
  'Belum ada permainan yang tercatat.': 'No games yet.',
  'Cadangan sudah diunduh': 'Backup downloaded',
  'Cadangan berhasil dimuat': 'Backup loaded',
  'File cadangan tidak dikenali': 'This backup file isn\'t valid',
  'File tidak bisa dibaca': 'This file can\'t be read',
  'Nama pemain minimal 2 huruf.': 'The player name needs at least 2 letters.',
  'Umur harus berupa angka 5 sampai 99.': 'Age must be a number from 5 to 99.',
  'Isi nama dan umur dulu. Umur 5 sampai 99 tahun.': 'Fill in your name and age first. Age 5 to 99.',
  'Permainan tersimpan sudah dihapus': 'Saved game deleted',
  'Permainan sudah disimpan': 'Game saved',
  'Permainan disimpan. Kamu bisa melanjutkannya nanti.': 'Game saved. You can continue it later.',
  'Konfirmasi': 'Please confirm',
  'Hapus semua data?': 'Delete all data?',
  'Profil, pengaturan, riwayat skor, dan permainan tersimpan akan dihapus dari perangkat ini. Data yang sudah dihapus tidak bisa dikembalikan.': 'Your profile, settings, score history, and saved game will be deleted from this device. You can\'t get them back.',
  'Batal': 'Cancel',
  'Ya, hapus': 'Yes, delete',
  'Semua data sudah dihapus': 'All data deleted',

  /* --- dashboard --- */
  'Ringkasan progresmu': 'Your progress',
  'jawaban benar': 'correct',
  'Skor terakhir': 'Last score',
  'dari skor terbaik': 'of your best score',
  'Waktu bermain': 'Play time',
  'Total': 'Total',
  'Rata-rata per permainan': 'Average per game',
  'Permainan terakhir': 'Recent games',
  'Belum ada permainan. Selesaikan satu permainan, lalu lihat progresmu di sini.': 'No games yet. Finish one game, then check your progress here.'
};

/* Petak papan (urutan sesuai boardSpaces) */
const BOARD_EN = [
  ['START', 'START: Main Substation', 'This is where the journey begins. Each time you pass this space, you get +{lap} KL and finish one lap.'],
  ['Cirata Solar', 'Cirata Floating Solar Plant', 'Huge solar panels that float on Cirata Reservoir in West Java. They turn sunlight into electricity.'],
  ['Event', 'Event Card', 'A blackout is coming! Your family\'s assets will be checked.'],
  ['Sumatra Lines', 'Sumatra 275 kV Power Line', 'Very high voltage cables on tall towers. They carry electricity between cities in Sumatra.'],
  ['Store', 'Readiness Store', 'Buy supplies to keep your family safe when the power goes out.'],
  ['Toba Hydro', 'Lake Toba Hydropower Plant', 'A power plant that makes electricity from the flowing water of Lake Toba.'],
  ['Situation', 'Situation Card', 'Choose the safest thing to do in an emergency.'],
  ['Suralaya', 'Suralaya Coal Power Plant', 'A power plant that burns coal. It is a main source of electricity for Java.'],
  ['Clean Energy', 'Clean Energy Fee', 'Pay {tax} KL for cleaner energy.'],
  ['Blackout Zone', 'BLACKOUT ZONE', 'Total blackout.'],
  ['Sidrap Wind', 'Sidrap Wind Farm, Sulawesi', 'A wind farm with giant wind turbines. It was the first big one in Indonesia.'],
  ['Community', 'Community Action', 'A free activity that helps your neighbors get ready together.'],
  ['Batam Gas', 'Batam Island Gas Power Plant', 'A power plant that runs on gas. It helps keep the power steady in Batam.'],
  ['Situation', 'Situation Card', 'A quick, smart choice can keep your family safe.'],
  ['Bali Substation', 'Bali Main Substation', 'A substation sends electricity out to many homes. This one serves the tourist areas of Bali.'],
  ['Event', 'Event Card', 'The power goes out again, this time for a different length of time.'],
  ['Kamojang', 'Kamojang Geothermal Power Plant', 'A power plant that uses hot steam from under the ground. It is the oldest one in Indonesia.'],
  ['Store', 'Readiness Store', 'A second chance to fill your family\'s emergency bag.'],
  ['Help Post', 'Community Help Post', 'Take a rest at the help post. Nothing happens this turn.'],
  ['Sea Cable', 'Java–Bali Undersea Cable', 'A cable on the sea floor that carries electricity between Java and Bali.'],
  ['Situation', 'Situation Card', 'Choose the safest option during a long blackout.'],
  ['Tambora Diesel', 'Tambora Diesel Power Plant, NTB', 'A power plant that runs on diesel. It is a backup for remote areas.'],
  ['Community', 'Community Action', 'When neighbors help each other, a blackout is easier to get through.'],
  ['Village Hydro', 'Village Micro-Hydro Plant', 'A small power plant that uses river water. The villagers run it themselves.'],
  ['Event', 'Event Card', 'A new problem checks if your emergency bag is complete.'],
  ['Rooftop Solar', 'City Rooftop Solar Panels', 'Solar panels on the roofs of homes and buildings. They help the grid during the day.'],
  ['Grid Fee', 'Grid Maintenance Fee', 'Pay {tax} KL to look after power lines and poles.'],
  ['Broken Cable', 'BROKEN CABLE!', 'A power cable breaks. Your token is stuck here.'],
  ['Saguling Hydro', 'Saguling Hydropower Plant', 'A hydropower plant near the start of the Citarum River.'],
  ['Store', 'Readiness Store', 'Your last chance to shop before the lap ends.'],
  ['Medan Substation', 'Medan Main Substation', 'It sends electricity out to homes in North Sumatra.'],
  ['Situation', 'Situation Card', 'The right choice keeps everyone at home safe.'],
  ['Paiton', 'Paiton Coal Power Plant', 'A large power plant on the coast of East Java.'],
  ['Community', 'Community Action', 'When neighbors stay in touch, help arrives faster.'],
  ['School Solar', 'School Rooftop Solar Panels', 'Solar panels on a school roof. They give backup power in an emergency.'],
  ['Event', 'Event Card', 'One last event before you return to START.']
];

/* Jenis petak */
const TYPE_EN = {
  start:     ['Start', 'Each time you pass START, you get +{lap} KL and finish one lap.'],
  quiz:      ['Readiness Question', 'A question card with 3 answers. If you choose the right one, you get +10 Readiness Score and see a short explanation.'],
  action:    ['Situation Card', 'Like a Readiness Question, but about quick choices during a blackout.'],
  event:     ['Event Card', 'A blackout is coming! The assets your family needs are checked: +3 if you are ready, −2 if not.'],
  store:     ['Readiness Store', 'Buy an emergency lamp, power bank, water, first aid kit, radio, emergency fund, or solar panel.'],
  community: ['Community Action', 'Choose one of three free actions to raise your Readiness Score.'],
  tax:       ['Fee', 'Pay a fee of {tax} KL to look after the power network.'],
  rest:      ['Rest', 'Nothing happens. Use the time to plan your next move.'],
  jail:      ['Blackout Zone', ''],
  goto_jail: ['Broken Cable', '']
};

/* Blok HTML statis dengan tag di dalamnya (data-i18n-k) */
const HTML_EN = {
  heroTitle: 'Protect your family before <em>the power goes out</em>.',
  goal: 'Each player looks after one family. Move around the board until all the laps are done. The player with the highest <b>Readiness Score</b> wins! If the scores are tied, the player with more assets wins. If it is still a tie, the player with more KL wins.',
  turn: '<li>Press <b>Roll the dice</b>. Your token moves forward by the total on the dice.</li>' +
        '<li>Look at the space where your token stops, then follow what it says.</li>' +
        '<li>You can open the <b>Readiness Store</b> any time before you roll.</li>',
  points: '<li><b>Power Credits (KL):</b> the money in the game. You start with 150 KL and get 25 KL each time you pass START.</li>' +
          '<li><b>Readiness Score:</b> decides who wins. A correct answer gives +10. An Event Card gives +3 or −2. A Community Action gives +2 or +3.</li>',
  emergency: 'PLN <b>123</b> · Ambulance <b>119</b> · BPBD in your area (the local disaster agency). Call these numbers in an emergency.'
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
  document.title = en ? EN['Grid Guardian: Siap Sebelum Listrik Padam'] : 'Grid Guardian: Siap Sebelum Listrik Padam';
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
