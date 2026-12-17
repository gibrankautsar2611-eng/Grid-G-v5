# chat.md — Ringkasan Diskusi & Rencana GRID GUARDIAN (I2ASPO)

> Dibuat 13 Des 2026. Event I2ASPO tinggal **6 hari** (sekitar 19 Des 2026).
> Tujuan file ini: supaya diskusi bisa dilanjutkan di sesi/penyedia AI lain tanpa mengulang dari nol.

---

## 0. Cara melanjutkan di chat/AI lain (WAJIB BACA)

1. Buka chat baru, tempel **seluruh isi chat.md ini** sebagai pesan pertama.
2. Unggah **zip proyek terbaru** (folder `grid-guardian-v3`). Jangan menebak isi file; AI harus membaca kode dulu.
3. Minta **satu langkah saja** dari bagian 7 (contoh: "kerjakan Hari 1: butir 7, 8, 9"). Jangan minta semuanya sekaligus (itu yang menghabiskan kredit sebelumnya).
4. Minta AI mengirim **file pengganti utuh atau file baru** (bukan instruksi edit manual per baris), karena edit manual pernah merusak kode (kurung hilang, kesalahan ketik).
5. Setelah menerima file: simpan, cek panel **Problems** VS Code (harus 0 untuk file .js), `Ctrl+Shift+R` di browser, lalu `git add .` dan `git commit -m "..."`.
6. Tulis ulang bagian "Status" di bawah setelah tiap langkah selesai.

Preferensi pengguna: jawaban **seperlunya dan ringkas**, bahasa Indonesia, instruksi langkah demi langkah di VS Code, tiap langkah diberi "Cek:".

---

## 1. Profil proyek

- **Nama:** GRID GUARDIAN — board game edukasi kesiapsiagaan saat listrik padam (blackout), tema jaringan listrik Indonesia.
- **Event:** I2ASPO (lomba, rencana tampil internasional → perlu **mode dua bahasa ID/EN**).
- **Penelitian:** naskah full paper Rev 6 + data pre-test, post-test, angket siswa (di luar website). **Pre/post-test dan angket TIDAK dipakai di website**; hanya untuk paper (uji coba prototipe ke siswa sudah/akan diselesaikan terpisah).
- **Tim:** belum berpengalaman membuat web tanpa bantuan AI (vibe coding).
- **Lingkungan:** Windows, VS Code, ekstensi Live Server (port 5500), Git (aktif, branch master, beberapa commit), uji di HP Android (Chrome) lewat **Netlify Drop** (seret folder proyek ke app.netlify.com/drop).
- **Kredit:** pernah habis di OpenRouter karena prompt "rombak total" pada satu file besar (~$4 tersisa). Solusi: pecah file, pekerjaan kecil per langkah, model murah (Sonnet/Haiku) untuk pekerjaan rutin.
- **Tanpa backend/server.** Semua data tersimpan di perangkat pemain (localStorage + cookie). Full-stack/multiplayer online sengaja TIDAK diambil (terlalu berisiko untuk waktu tersisa).

---

## 2. Arsitektur kode (versi sekarang)

Struktur folder:
```
grid-guardian-v3/
  index.html
  README.md
  assets/img/ (logo-192.png, logo-512.png, favicon.png)
  css/  tokens, base, components, home, game, overlays, responsive, kit, board-skin, juice, layout, rules, dashboard, art (.css)
  js/   config, helpers, data, storage, audio, state, ui, dice, board, game, modal, progress, main, juice, layout, rules, dashboard, art (.js)
  assets/img/art/ (hero, situation, event, store, community, blackout, victory .svg — placeholder, ganti lewat objek ART di js/art.js)
```
**Urutan pemuatan (penting, jangan diubah):**
- CSS: tokens → base → components → home → game → overlays → responsive → kit → board-skin → juice → layout → rules
- JS: config → helpers → data → storage → audio → state → ui → dice → board → game → modal → progress → main → juice → layout → rules
- Semua JS adalah **classic script** (tanpa modul, tanpa IIFE). Variabel/fungsi global dipakai lintas file. `juice.js`, `layout.js`, `rules.js` dimuat terakhir dan "membungkus"/menimpa fungsi lama lewat penugasan ulang (`Audio2.play`, `renderTokens`, `answer`, `applySettings`, `rollDice`, `handleSpace`, `applyAnswer`, `payKL`, `renderPlayers`, `renderControls`, `showTurnNotice`). Menghapus `<link>`/`<script>` file tersebut mengembalikan perilaku lama.

Hal penting di kode:
- `S` = status permainan; `Settings`, `Profile`, `Progress` (storage.js); `CONFIG` (config.js: aturan game, `AUDIO_SRC`, `LOADER_STYLE`); `DICE_CFG` (dice.js); `THEME_FX` (juice.js).
- `data.js`: 36 petak (`boardSpaces`), 36 kartu situasi (`situationCards`, 12 per skenario 24/48/72 jam), kartu peristiwa, aset toko, aksi komunitas. Tiap kartu punya q, opts, correct, explanation, kadang `trap`.
- Atribut di `<html>`: `data-theme` (dark/light), `data-accent` (6 aksen), `data-bg` (plain/doodle), `data-device` (desktop/mobile, otomatis), `data-playing` (1 saat papan tampil).
- Desktop: HUD ada di kolom kanan, papan persegi setinggi layar (CSS blok "DESKTOP: papan setinggi layar" di game.css). Panel dadu `#stage` berada di tengah papan (desktop dan HP).
- HP: HUD satu baris, tombol ℹ️ membuka panel info dari bawah (`#sheet` dipindah ke `<body>` oleh `placeSheet()`), panel pengaturan `#settings` dipindah ke `<body>` oleh `placePanel()` di layar sempit (agar `position: fixed` benar).
- Dadu 3D digambar di `<canvas>` (dice.js), sisi hasil di atas lantai, kamera miring; pencahayaan dihitung tiap frame.
- Indikator melayang +KL/−KL/+skor: `showDelta()` di board.js, dipicu oleh `renderPlayers()`.
- Efek jawaban (konfeti/goyang), suara berlapis, transisi tema feather: juice.js + juice.css.
- layout.js/css (D-6): pil giliran di tengah papan, kartu pemain ringkas, panel Catatan dihapus, Keterangan petak dipindah ke tab Cara Main.
- rules.js/css (D-5): aturan Terjebak, fase game, momentum. Semua angka ada di objek `RULES` bagian atas rules.js.

---

## 3. Yang sudah selesai (ringkas)

- Naskah, data, dan analisis dokumen sudah dibahas di awal chat (tanpa pengolahan lanjut).
- Pemecahan file tunggal → CSS/JS modular; perbaikan bug desktop (panel dadu terhapus saat `buildBoard`).
- Desain ulang: tema gelap/terang, 6 aksen, latar polos/doodle, 3 pilihan loading screen, 3 bentuk bidak, beranda baru (nama + umur wajib), simpan/lanjutkan game, ekspor/impor cadangan, kartu diacak tiap sesi, deteksi desktop/mobile.
- Logo 1:1 dipasang (header + favicon); **palet warna default mengikuti logo**: #001840, #102A71, #F5C400, #FFDC5F, #FFFDF0.
- Dadu 3D canvas berperspektif; papan persegi setinggi layar + sudut besar; HP satu layar tanpa scroll (390×844).
- Kit tombol "game" (kit.css), skin petak berwarna + bidak pin (board-skin.css), suara/efek/transisi tema feather (juice.*).
- Gradasi halus dan kilau **diizinkan** (gaya casual mobile game: Ludo King, Block Blast, Color puzzle).

---

## 4. Pelajaran / jebakan yang sudah terjadi (jangan diulang)

1. Mengedit manual → kurung `});` hilang di board.js → seluruh JS mati. Gunakan file pengganti utuh.
2. Menghapus elemen HTML (kolom "Kode peserta") tanpa mengecek JS yang memakainya → game tidak bisa mulai (`#fCode` null).
3. Di PowerShell, karakter backtick (`` ` ``) adalah escape: menulis `favicon` dengan backtick nyasar menghasilkan `` favico`n.png `` (ikon rusak). Perhatikan saat menyalin.
4. Elemen `position: fixed` di dalam induk dengan `backdrop-filter`/`transform`/animasi akan menempel ke induknya, bukan layar. Solusi: pindahkan ke `<body>` (sudah dilakukan untuk `#sheet` dan `#settings`).
5b. Menghapus elemen HTML (mis. #idHint) tanpa mengecek JS yang memakainya menyebabkan game tidak bisa mulai. Selalu cari id elemen di folder js/ sebelum menghapus.
5. **Bug lama ditemukan 13 Des:** di `main.js`, handler panel pengaturan memakai `e.target.closest('[data-theme]')` dan `closest('[data-bg]')`. Karena `<html>` juga punya atribut itu, klik apa pun di panel berhenti di cabang tema, sehingga tombol **SFX, musik latar, dan latar polos/doodle tidak pernah jalan**. Perbaikan: ganti menjadi `closest('button[data-theme]')` dan `closest('button[data-bg]')` (sudah diuji berfungsi di desktop dan HP).
6. Grid dengan baris `fr` + tinggi `auto` membuat papan melebar mengikuti isi (stage). Solusi: `contain: size` pada stage dan tinggi papan eksplisit via `cqw`.

---

## 5. Keputusan desain yang sudah disepakati

- Gaya visual: casual mobile game (tebal, timbul, kilau halus), tetap memakai palet logo.
- Tidak ada pre-test/post-test/angket/kode peserta di website.
- Tidak membuat backend; tidak multiplayer online.
- Ilustrasi vektor minimalis buatan AI akan ditambahkan nanti (gaya konsisten: flat vector, outline tebal, sticker style).
- Efek suara: sementara sintetis dari browser; opsional diganti file CC0 (Kenney) lewat `AUDIO_SRC` di config.js.
- Teks "Rujukan (sedang diperiksa tim)" di tiap kartu (modal.js) **masih tampil ke pemain** → harus diganti/dihapus sebelum event.

---

## 6. Daftar revisi terbaru dari pengguna (13 Des 2026)

1. Tombol musik latar & SFX di panel personalisasi tidak berfungsi. → **DIPERBAIKI** (lihat 4.5).
2. Tombol latar "polos" & "doodle" tidak berfungsi. → **DIPERBAIKI** (sebab sama).
3. Tab "Data": dihilangkan atau diisi progres permainan lampau dengan **diagram lingkaran + angka playing time** bergaya aplikasi fitness.
4. **Challenge** agar pemain merasakan masa mudah (di atas) dan masa sulit (terpuruk).
5. Ilustrasi menarik & relevan di **beberapa bagian saja**, memakai gambar sementara yang mudah diganti di VS Code.
6. Masuk kotak **Zona Blackout** atau **Kabel Putus** → harus mendapat **angka 6 di dadu** untuk keluar.
7. **Status giliran** pemain di tengah papan, tanpa mengganggu animasi dadu.
8. **Status utama para pemain** diringkas (tata letak dan ukuran).
9. Hapus kotak **"Catatan permainan"**; pindahkan **"Keterangan petak"** ke tab **"Cara Main"** (agar tidak perlu scroll).
10. **Mode dua bahasa (ID/EN)** untuk lomba internasional.

---

## 7. Rencana bertahap (6 hari)

Prinsip: **urutkan dari yang mengubah teks paling dulu**, karena terjemahan EN harus dibuat setelah teks final. **Feature freeze di D-2.**

| Hari | Fokus | Isi |
|---|---|---|
| **D-6 (13 Des)** | Perbaikan cepat UI | Butir 1–2 (2 edit di main.js, sudah diuji), 9 (hapus Catatan, pindah Keterangan petak), 7 (status giliran di tengah papan), 8 (status pemain ringkas), + kerangka i18n kecil (`t()` dan `data-i18n`) agar fitur baru langsung siap dua bahasa |
| **D-5 (14 Des)** | Aturan game | Butir 6 (aturan angka 6) dan 4 (fase tenang/krisis/pemulihan + momentum "di atas/terpuruk") |
| **D-4 (15 Des)** | Tampilan data & visual | Butir 3 (dashboard progres bergaya fitness) dan 5 (ilustrasi sementara di beberapa tempat) |
| **D-3 (16 Des)** | Bahasa | Butir 10: seluruh teks antarmuka ID/EN, tombol bahasa di pengaturan, simpan pilihan; terjemahan 36 kartu + petak + peristiwa (bisa dikerjakan paralel oleh model murah di OpenRouter, lalu ditinjau manusia) |
| **D-2 (17 Des)** | Pengujian dan perapian | Uji HP asli (Android + iPhone jika ada), Netlify, ganti teks "Rujukan", perbaiki bug. **FEATURE FREEZE** |
| **D-1 (18 Des)** | Latihan | Latihan presentasi/demo, cadangan folder (zip + Git tag), tidak ada perubahan fitur |

**Jika waktu tidak cukup, potong dengan urutan ini:** (a) butir 3 → cukup hapus tab Data; (b) butir 5 → hanya 2–3 ilustrasi; (c) butir 4 → cukup nama fase + satu aturan; (d) butir 10 → UI dua bahasa dulu, kartu EN menyusul.

### Spesifikasi usulan per butir (untuk AI pelanjut)

**Butir 6 — Aturan angka 6 (DISETUJUI pengguna 14 Des, sudah diimplementasi di rules.js):**
- Petak jebakan: "Zona Blackout" (sudut kanan atas) dan "Kabel Putus" (sudut kiri bawah). Pemain yang mendarat di sana berstatus **Terjebak**.
- Tiap giliran, pemain terjebak melempar dadu; **jika salah satu dadu = 6**, ia bebas dan melangkah sebanyak total dadu; jika tidak, tetap di tempat.
- Parameter `TRAP_MAX_TURNS` di config.js (usulan 3): setelah 3 giliran gagal, "Bantuan komunitas datang" dan pemain bebas otomatis. Isi 0 untuk aturan ketat (tanpa batas).
- Robot mengikuti aturan yang sama. Tampilkan status "Terjebak (n/3)" di kartu pemain dan di panel tengah, beri efek suara/animasi.

**Butir 4 — Challenge "naik dan terpuruk":**
- Fase berdasarkan putaran: **Masa Tenang** (putaran 1: bonus KL kecil, pajak −50%), **Krisis** (putaran 2: biaya ×2, peluang kartu jebakan naik), **Pemulihan** (putaran 3: bonus skor untuk aset yang sudah dimiliki).
- **Momentum:** 3 jawaban benar berturut-turut = "Di Atas Angin" (+KL); KL di bawah ambang atau 2 salah berturut-turut = "Terpuruk" → pemain mendapat 1 kartu "Bantuan Komunitas" (pembelian murah atau bonus kecil) agar masih bisa bangkit.
- Tampilkan **banner fase** saat berganti dan **indikator momentum** kecil di HUD.

**Butir 3 — Dashboard progres:** ganti isi tab Data dengan: cincin (donut) akurasi jawaban, cincin skor terhadap skor terbaik, angka waktu bermain total/rata-rata, daftar game terakhir. Gaya cincin seperti app fitness (SVG `stroke-dasharray`, animasi isi bertahap). Data dari `Progress` (storage.js). Ekspor/impor cadangan boleh dipindah ke bagian bawah.

**Butir 5 — Ilustrasi sementara:** simpan di `assets/img/illustrations/` dengan nama tetap (ganti file = ganti gambar tanpa ubah kode). Penempatan usulan: hero beranda, header kartu situasi/peristiwa (per kategori), toko, layar blackout, layar hasil.

**Butir 7–9 — Perapian tata letak:** pil "Giliran: {nama}" kecil di bagian atas panel tengah (tetap terlihat di layar pendek, di atas area dadu); kartu pemain ringkas satu baris (bidak + nama + KL + skor + chip aset berupa ikon) dengan kartu penuh hanya untuk pemain aktif; hapus panel catatan; pindahkan legenda petak ke tab Cara Main; hapus juga baris `lastLog` di HP bila tidak dipakai.

**Butir 10 — Dua bahasa:** `js/i18n.js` berisi kamus `{id:{...}, en:{...}}`, fungsi `t(key)`, atribut `data-i18n` untuk teks HTML statis, pilihan bahasa disimpan di `Settings.lang`. Data kartu dibuat dua bahasa (field `q`, `opts`, `explanation` per bahasa). Tombol bahasa di panel pengaturan dan di beranda.

---

## 8. Daftar cek pengujian akhir

- Desktop 1366×768 dan 1920×1080: papan muat tanpa scroll, tombol lempar terlihat.
- HP 360×780 dan 390×844: satu layar, panel ℹ️ dan pengaturan terbuka utuh.
- Ganti tema, aksen, latar polos/doodle, SFX, musik: semua berfungsi.
- Game penuh 3 putaran selesai, simpan/lanjutkan berfungsi, tab Data/dashboard benar.
- Aturan angka 6 dan fase game berjalan untuk pemain dan robot.
- Dua bahasa: tidak ada teks tertinggal berbahasa Indonesia saat mode EN.
- Tidak ada tulisan merah di Console (F12) dan panel Problems VS Code bersih.
- Uji di Netlify lewat tab penyamaran (hindari cache lama).

---

## 9. Template prompt untuk AI lain (hemat kredit)

```
Konteks: proyek web game "Grid Guardian" (HTML/CSS/JS klasik tanpa framework). Terlampir chat.md dan zip proyek.
Tugas SATU langkah: [mis. "Hari D-6: butir 7, 8, 9"].
Aturan: baca kode terkait dulu; jangan mengubah file di luar kebutuhan; kirim FILE PENGGANTI UTUH (bukan potongan);
jaga urutan script/CSS; semua teks baru lewat t() agar siap dua bahasa; uji di desktop 1366x768 dan HP 390x844 jika bisa.
Setelah selesai: ringkas perubahan, daftar file yang berubah, dan cara menguji.
```
Untuk **terjemahan** 36 kartu: kirim file `data.js` saja ke model murah dengan perintah "buat versi bahasa Inggris untuk field q, opts, explanation; pertahankan struktur dan angka; gunakan bahasa edukatif untuk remaja".

---

## 10. Status terkini (isi/ubah setelah tiap langkah)

- [x] Butir 1–2: perbaikan handler panel pengaturan (cukup 2 edit di main.js, lihat 4.5).
- [x] Butir 7, 8, 9 (D-6) — layout.css + layout.js
- [ ] Kerangka i18n (dipindah ke D-3, digabung dengan butir 10)
- [x] Butir 6 dan 4 (D-5) — rules.js + rules.css (terjebak: butuh angka 6, maksimal 3 giliran; fase Tenang/Krisis/Pemulihan; momentum Di Atas Angin dan Terpuruk). Sudah diuji otomatis (terjebak 3 percobaan, dadu 6, pajak per fase, streak, bantuan komunitas)
- [x] Butir 3 (D-4): dashboard Progres dibuat pengguna lewat OpenRouter (dashboard.js/css), tab Data berganti nama Progres; masih memuat panduan teknis untuk developer (Panduan 1-3) yang sebaiknya dipindah ke README sebelum event
- [x] Butir 5 (D-4): ilustrasi sementara (art.js + art.css + 7 SVG) di beranda, kartu soal, peristiwa, toko, komunitas, layar blackout, layar hasil
- [x] Logo v3 menggantikan logo lama (assets/img/logo-192.png, logo-512.png, favicon.png)
- [x] Perbaikan error 15 Des: main.js baris `const hint = $('#idHint')` memicu error bila elemen #idHint dihapus; diganti `const hint = ($('#idHint') || document.createElement('p'));`
- [ ] Butir 10 (D-3)
- [ ] Pengujian HP asli + ganti teks "Rujukan" (D-2)
- [ ] Freeze + latihan (D-1)
