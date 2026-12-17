# chat.md — Ringkasan Diskusi & Status GRID GUARDIAN (I2ASPO)

> Diperbarui 16 Des 2026. Event I2ASPO tinggal **sekitar 3 hari** (sekitar 19 Des 2026).
> Fungsi file ini: melanjutkan pekerjaan di chat/AI lain tanpa mengulang dari nol. Tempel seluruh isinya sebagai pesan pertama di chat baru.

---

## 0. Cara melanjutkan di chat/AI lain (WAJIB BACA)

1. Tempel isi chat.md ini + **unggah zip proyek terbaru** (folder `grid-guardian-v3`, tanpa folder `.git`, `Logo/`, dan file catatan).
2. Minta **satu tugas kecil saja**. Jangan "rombak total". Kredit habis karena prompt besar dan file besar.
3. Minta **file pengganti utuh atau file baru**, bukan instruksi edit manual per baris (edit manual pernah merusak kode).
4. Setelah menerima file: simpan, cek panel **Problems** di VS Code (harus 0 untuk file `.js`), `Ctrl+Shift+R` di browser, lalu `git add .` dan `git commit -m "..."`.
5. Sebelum menghapus elemen HTML, **cari id-nya di folder `js/`** (menghapus `#idHint` dan `#fCode` pernah membuat game tidak bisa mulai).
6. Pekerjaan kecil (warna, teks, angka) kerjakan sendiri di VS Code, tanpa AI.

Preferensi pengguna: jawaban ringkas, bahasa Indonesia, langkah demi langkah di VS Code, tiap langkah diberi "Cek:".

---

## 1. Profil proyek

- **GRID GUARDIAN**: board game edukasi kesiapsiagaan saat listrik padam (blackout), tema jaringan listrik Indonesia. 36 petak, 36 kartu siaga, 4 peristiwa, aksi komunitas, toko aset.
- **Event:** I2ASPO (lomba, internasional → **dua bahasa ID/EN**).
- **Penelitian:** naskah full paper Rev 6 + data pre/post-test + angket siswa ada di luar website. **Pre/post-test dan angket TIDAK dipakai di website.**
- **Lingkungan:** Windows, VS Code, Live Server (port 5500), Git (branch master), uji HP Android lewat **Netlify Drop** (seret folder proyek), OpenRouter (Sonnet 5.5) untuk sebagian pekerjaan.
- **Tanpa backend.** Data pemain tersimpan di perangkat (localStorage + cookie). Tidak ada multiplayer online.
- Tim belum berpengalaman membuat web tanpa AI (vibe coding).

---

## 2. Arsitektur kode

Folder: `index.html`, `README.md`, `assets/img/` (logo, `art/*.svg` ilustrasi sementara), `css/`, `js/`.

**Urutan pemuatan penting (jangan diubah):**
- JS: config → helpers → data → data.en → storage → i18n → audio → state → ui → dice → board → game → modal → progress → main → juice → layout → rules → dashboard → art (+ nav.js dari sesi OpenRouter terakhir).
- CSS: tokens → base → components → home → game → overlays → responsive → kit → board-skin → juice → layout → rules → dashboard → art → (nav, motion bila dipakai).
- Semua **classic script** (tanpa modul). Fungsi global dipakai lintas file.
- `juice.js`, `layout.js`, `rules.js`, `art.js` bekerja dengan "membungkus" atau menimpa fungsi lama lewat penugasan ulang. Menghapus `<link>`/`<script>` file tersebut mengembalikan perilaku lama.

**Fitur dan lokasinya**
- Dadu 3D canvas berperspektif: `dice.js` (`DICE_CFG`).
- Papan setinggi layar (desktop); HP satu layar dengan panel info ℹ️ (`#sheet`) dan panel pengaturan (`#settings`) yang dipindah ke `<body>` agar `position: fixed` benar.
- Kit tombol bergaya game (`kit.css`), skin petak dan bidak (`board-skin.css`), suara berlapis + efek jawaban + transisi tema feather (`juice.js/css`, pengaturan `THEME_FX`).
- Layout ringkas: pil giliran di tengah papan, kartu pemain ringkas (`layout.js/css`).
- Aturan game (`rules.js`, objek `RULES`): **Terjebak** di Zona Blackout/Kabel Putus (butuh angka 6 pada salah satu dadu, bebas otomatis setelah 3 giliran), **fase** Tenang/Krisis/Pemulihan, **momentum** Di Atas Angin dan Terpuruk.
- Dashboard **Progres** bergaya fitness (cincin akurasi dan skor, waktu bermain): `dashboard.js/css`, dibuat pengguna lewat OpenRouter.
- Ilustrasi sementara: `art.js` (objek `ART` untuk mengganti gambar), `assets/img/art/*.svg`.
- Dua bahasa: `i18n.js`, `data.en.js` (dibuat lewat OpenRouter; atribut `data-i18n-k` di HTML, tombol bahasa di bar atas dan panel pengaturan).
- Palet warna default mengikuti logo: #001840, #102A71, #F5C400, #FFDC5F, #FFFDF0. Gradasi halus diperbolehkan.

---

## 3. Status (16 Des)

Selesai: butir 1–10 dari daftar revisi 13 Des (SFX/musik/latar diperbaiki, tab Progres, fase dan momentum, aturan angka 6, ilustrasi, status giliran, kartu pemain ringkas, Catatan dihapus dan Keterangan petak dipindah ke Cara Main, mode dua bahasa).

Permintaan terakhir pengguna: **animasi seluruh tombol dibuat lebih halus dan natural dengan kurva saat bergeser** (panduan di bagian 5, file `tombol-halus.css`).

Pengguna menyatakan web "hampir sempurna" dan meminta **berhenti menambah fitur**. Catatan: `nav.js`, `nav.css`, dan `motion.css` (tambahan dari sesi OpenRouter) belum saya tinjau; `motion.css` kosong dan belum ditautkan di `index.html`.

---

## 4. Pelajaran / jebakan (jangan diulang)

1. Edit manual → kurung `});` hilang → seluruh JS mati. Pakai file pengganti utuh.
2. Menghapus elemen HTML tanpa mengecek JS (`#fCode`, `#idHint`) → game tidak bisa mulai. Cari id di `js/` dulu atau buat kode tahan null.
3. Di PowerShell backtick (`` ` ``) adalah escape: `` favico`n.png `` merusak ikon situs.
4. Elemen `position: fixed` di dalam induk dengan `backdrop-filter`/`transform`/animasi menempel ke induk. Solusi: pindahkan ke `<body>`.
5. Handler panel pengaturan memakai `closest('[data-theme]')` yang ikut menangkap `<html>`. Diperbaiki menjadi `closest('button[data-theme]')` dan `closest('button[data-bg]')`.
6. Animasi klik lama `pressPop` (`.btn.press`) bentrok dengan tombol timbul (tombol malah naik saat ditekan). Dimatikan untuk `.btn`, `.iconbtn`, `.nav__btn`.
7. Zip yang dikirim sebaiknya bersih: tanpa `.git`, `Logo/`, file catatan, dan salinan liar (`art.js`, `board.js`, `juice.js` di akar proyek, folder `img/`).
8. Uji otomatis tidak bisa mengeklik tombol yang beranimasi terus (tombol Lempar dadu "bernapas"); gunakan klik paksa.

---

## 5. Panduan: animasi tombol lebih halus

Akar kekakuan: satu kurva dan durasi dipakai untuk semua keadaan. Prinsipnya: **tekan cepat dan tegas, lepas membal pelan, hover melambat halus**, dan gerak serta bayangan memakai durasi yang sama.

Tempel isi `tombol-halus.css` di **bagian paling bawah `css/kit.css`** (kit.css sudah ditautkan; `motion.css` belum). Variabel yang bisa diatur:
- `--btn-enter` (.22s) lama hover masuk; `--btn-press` (.07s) saat ditekan; `--btn-release` (.45s) saat dilepas.
- `--curve-out`, `--curve-press`, `--curve-spring` = kurva gerak. Untuk membal yang lebih tipis, ubah `1.45` pada `--curve-spring` menjadi `1.2`; untuk tanpa membal, pakai `var(--curve-out)`.
- Teruji: diam → hover naik 2px → ditekan turun 5px → lepas kembali; tanpa error. Layar sentuh tidak memakai hover; mode "kurangi gerakan" mematikan transisi.

---

## 6. Daftar cek sebelum event

- [ ] Uji di HP asli (Android; iPhone bila ada) lewat Netlify dengan tab penyamaran.
- [ ] Mode EN: tidak ada teks Indonesia tersisa (menu, kartu, modal, layar akhir, dashboard).
- [ ] Teks "Rujukan (sedang diperiksa tim)" pada penjelasan kartu (`js/modal.js`) sudah final atau dihapus.
- [ ] Console (F12) bersih; panel Problems VS Code bersih.
- [ ] Game penuh 3 putaran selesai; simpan/lanjutkan, tab Progres, ganti tema/aksen/latar/suara/bahasa berfungsi.
- [ ] Cadangan: zip proyek + `git tag final`; salinan di Netlify dan di flashdisk.
- [ ] **Feature freeze.** Hanya perbaiki bug sampai hari lomba.

## 7. Template prompt untuk AI lain (hemat kredit)

```
Konteks: proyek web game "Grid Guardian" (HTML/CSS/JS klasik tanpa framework). Terlampir chat.md dan zip proyek.
Tugas SATU hal: [mis. "perbaiki bug X di file Y"].
Aturan: baca kode terkait dulu; jangan ubah file di luar kebutuhan; kirim FILE PENGGANTI UTUH; jaga urutan script/CSS;
semua teks baru lewat sistem terjemahan yang ada (i18n.js); uji di desktop 1366x768 dan HP 390x844 bila bisa.
Setelah selesai: ringkas perubahan, daftar file yang berubah, dan cara menguji.
```
