# Grid Guardian v2 — peta file

index.html        kerangka halaman (teks, tombol, tab, panel dadu)

css/ (urutan dimuat penting, responsive.css harus terakhir)
  tokens.css      warna, ukuran font, variabel tema dan aksen
  base.css        dasar, latar belakang doodle, layout umum
  components.css  appbar, navigasi, tombol
  home.css        beranda dan formulir pemain
  game.css        papan, petak, bidak, dadu, panel pemain
  overlays.css    modal kartu, loading screen, blackout, toast, tabel
  responsive.css  aturan layar kecil / HP

js/ (urutan dimuat penting, lihat index.html)
  config.js       SUARA (AUDIO_SRC), PILIHAN LOADING (LOADER_STYLE), ATURAN GAME + LINK FORM (CONFIG)
  helpers.js      fungsi bantu, ikon SVG, bentuk bidak
  data.js         kartu soal, aset toko, kartu peristiwa, aksi komunitas, 36 petak papan
  storage.js      localStorage, cookie, pengaturan dan profil
  audio.js        efek suara dan musik latar
  state.js        status permainan
  ui.js           toast, tema, navigasi, deteksi HP/desktop, loading screen
  dice.js         DADU 3D (canvas): fisika lemparan, pencahayaan, bayangan. Pengaturan di DICE_CFG
  board.js        gambar papan, panel pemain, ringkasan pemain (HP)
  game.js         timer, kocok kartu, alur giliran
  modal.js        kartu soal, toko, komunitas, efek blackout
  progress.js     layar akhir, simpan/lanjutkan, tab Data, formulir beranda
  main.js         efek tombol dan init()

Jalankan: klik kanan index.html di VS Code -> Open with Live Server.

Catatan HP: panel info (tombol i di bar atas) berisi pemain, catatan, keterangan petak, dan menu Cara Main/Data/Tentang/Simpan/Keluar.
Dadu dan tombol Lempar berada di tengah papan di desktop maupun HP.
