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

## Panduan teknis (dipindah dari tab Progres)

### 1. Mengganti SFX dan musik latar
Semua suara dibangkitkan di browser (Web Audio API). Untuk memakai berkas sendiri, isi `AUDIO_SRC` di `js/config.js`
(`bgm`, `click`, `dice`, `move`, `correct`, `wrong`, `coin`, `win`, `blackout`). Kosong = suara sintetis.
Format aman: `.mp3` atau `.m4a`, taruh di folder `audio/`. SFX 0,1-0,8 detik; musik latar 60-120 detik dan loop mulus.
Musik latar baru menyala setelah klik pertama (aturan browser).

### 2. Penyimpanan progres
- `gg.profile.v1`, `gg.settings.v1`, `gg.progress.v1`, `gg.save.v1` (localStorage) dan cookie `gg_uid` (cadangan, 365 hari).
- Tanpa server. Untuk lomba di satu laptop, localStorage + tombol "Unduh cadangan" sudah cukup.
- Jika kelak butuh online: Google Form + Apps Script, atau Supabase/Firebase. Jangan menaruh kredensial email di `index.html`.
- Uji lokal akurat: `python -m http.server 8080` atau `npx serve .` (cookie sering diblokir di `file://`).

### 3. Mengganti loading screen
Ubah `LOADER_STYLE` di `js/config.js`: `'orbit'`, `'grid'`, atau `'bar'`. Lama tampil: `LOADER_MS`.

## Dua bahasa (ID/EN)
- `js/i18n.js`: fungsi `t(teksIndonesia, {param})`, kamus Inggris, `setLang()`, dan penerjemah teks statis HTML.
- `js/data.en.js`: kartu, aset, peristiwa, dan aksi komunitas bahasa Inggris (urutan sama dengan `data.js`).
- Pilihan bahasa disimpan di `Settings.lang`. Teks baru: tulis dalam bahasa Indonesia lewat `t('...')` lalu tambahkan padanan Inggris di kamus `EN` pada `js/i18n.js`.


## Animasi kontrol

`css/motion.css` menghaluskan transisi tombol navigasi, tombol menu, switch, dan pilihan segmented tanpa mengubah bentuk atau warna kontrol. Efeknya berlaku di desktop dan HP, serta menghormati pengaturan sistem `prefers-reduced-motion`.
