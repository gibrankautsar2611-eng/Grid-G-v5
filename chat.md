# chat.md — Ringkasan Sesi dan Rencana GRID GUARDIAN

> Dibuat/ diperbarui: 15 Desember 2026.
> Tujuan: agar diskusi dapat dilanjutkan pada sesi atau AI lain tanpa mengulang seluruh konteks.

---

## 1. Cara melanjutkan proyek

1. Buka chat baru dan tempel seluruh isi file ini.
2. Unggah ZIP proyek terbaru dari folder `grid-guardian-v3`.
3. Minta AI membaca kode terkait sebelum mengubah apa pun.
4. Kerjakan satu langkah kecil pada satu waktu.
5. Minta AI mengirim file pengganti utuh atau file baru, bukan instruksi edit manual per baris.
6. Setelah perubahan, cek:
   - Panel **Problems** VS Code tidak boleh ada error JavaScript.
   - Browser dibuka ulang dengan `Ctrl+Shift+R`.
   - Uji desktop dan HP.
   - Tidak ada error merah pada Console.
7. Setelah selesai, perbarui bagian **Status terkini**.

Preferensi pengguna:
- Jawaban singkat dan seperlunya.
- Bahasa Indonesia.
- Instruksi langkah demi langkah.
- Setiap langkah disertai bagian **Cek:**.
- Jangan mengubah file di luar kebutuhan.
- Pertahankan urutan pemuatan CSS dan JavaScript.

---

## 2. Profil proyek

- Nama: **GRID GUARDIAN — Siaga Sebelum Padam**.
- Jenis: board game edukasi kesiapsiagaan menghadapi pemadaman listrik.
- Tema: jaringan listrik Indonesia.
- Event: I2ASPO/IYSA.
- Target: siswa SMP dan penonton lomba internasional.
- Teknologi: HTML, CSS, dan JavaScript klasik tanpa framework.
- Backend: tidak digunakan.
- Multiplayer online: tidak digunakan.
- Penyimpanan: `localStorage` dan cookie.
- Lingkungan: Windows, VS Code, Live Server, Git, Chrome Android, dan Netlify Drop.
- Tujuan akhir: prototipe yang dapat dipresentasikan dan diuji pada event.

Dokumen penelitian, pre-test, post-test, dan angket berada di luar website. Data tersebut tidak perlu ditampilkan atau diproses oleh website.

---

## 3. Arsitektur proyek

Struktur utama:

```text
grid-guardian-v3/
  index.html
  README.md
  chat.md
  chat 2.md
  assets/img/
  css/
  js/
```

Urutan pemuatan CSS:

```text
tokens -> base -> components -> home -> game -> overlays ->
responsive -> kit -> board-skin -> juice -> layout -> rules ->
dashboard -> art
```

Urutan pemuatan JavaScript:

```text
config -> helpers -> data -> storage -> audio -> state -> ui ->
dice -> board -> game -> modal -> progress -> main -> juice ->
layout -> rules -> dashboard -> art
```

Catatan penting:
- Semua JavaScript adalah classic script global.
- `juice.js`, `layout.js`, `rules.js`, `dashboard.js`, dan `art.js` dimuat terakhir.
- File tersebut dapat membungkus atau menimpa fungsi lama.
- Jangan mengubah urutan pemuatan tanpa alasan yang jelas.
- `S` menyimpan status permainan.
- `Settings`, `Profile`, dan `Progress` menyimpan pengaturan dan data.
- `data.js` berisi 36 petak, 36 kartu situasi, kartu peristiwa, aset toko, dan aksi komunitas.
- `#stage` adalah panel dadu yang ditempatkan di tengah papan.
- Desktop menggunakan papan persegi setinggi layar.
- Mobile menggunakan tampilan satu layar dan panel informasi dari bawah.

---

## 4. Masalah papan kosong dan perbaikannya

### Gejala
- Setelah tombol Mulai ditekan, hanya tampilan kosong yang muncul.
- Popup giliran pemain tetap muncul.
- Papan dan panel dadu memiliki ukuran `0×0`.

### Penyebab
- `<div class="row2">` untuk Nama Pemain dan Umur tidak ditutup dengan `</div>`.
- Akibatnya, `#game` ikut bersarang di dalam `#home`.
- Ketika `enterGame()` menjalankan:

```js
$('#home').hidden = true;
$('#game').hidden = false;
```

- `#home` menjadi `display: none`.
- Karena `#game` berada di dalam `#home`, papan ikut tersembunyi.
- Popup giliran tetap terlihat karena popup berada di luar `#home`.

### Perbaikan
- Ditambahkan satu `</div>` penutup setelah field Umur pada `index.html`.
- `#game` sekarang menjadi saudara dari `#home`, bukan anaknya.
- Pengujian browser menunjukkan:
  - `#home` tersembunyi.
  - `#game` tampil.
  - Papan berukuran sekitar `706×706`.
  - 36 petak terbentuk.
  - Panel dadu tampil di tengah papan.

Status: **Sudah diperbaiki dan diuji pada browser**.

---

## 5. Fitur yang sudah selesai

- Tema gelap dan terang.
- Enam pilihan warna aksen.
- Latar polos dan doodle.
- Tiga pilihan loading screen.
- Tiga bentuk bidak.
- Formulir nama dan umur wajib.
- Simpan dan lanjutkan permainan.
- Ekspor dan impor cadangan.
- Pengacakan kartu setiap sesi.
- Deteksi desktop dan mobile.
- Dadu 3D menggunakan canvas.
- Papan responsif.
- Suara sintetis dan musik opsional.
- Efek konfeti, getaran, dan transisi visual.
- Logo dan palet warna mengikuti logo terbaru.
- Ilustrasi sementara pada beranda, kartu, toko, blackout, dan hasil.
- Dashboard progres bergaya aplikasi fitness.
- Status giliran di tengah papan.
- Ringkasan pemain yang lebih ringkas.
- Panel Catatan permainan dihapus.
- Keterangan petak dipindah ke tab Cara Main.
- Aturan terjebak:
  - Pemain harus mendapat angka 6 pada salah satu dadu untuk keluar.
  - Maksimal tiga percobaan.
  - Bantuan komunitas dapat membebaskan pemain setelah batas tercapai.
- Fase permainan:
  - Masa Tenang.
  - Krisis.
  - Pemulihan.
- Momentum:
  - Di Atas Angin.
  - Terpuruk.
  - Bantuan komunitas.

---

## 6. Jebakan yang harus dihindari

1. Jangan mengedit JavaScript besar secara manual tanpa pemeriksaan penuh.
2. Jangan menghapus elemen HTML sebelum mencari penggunaannya di folder `js/`.
3. Jangan mengubah urutan pemuatan CSS atau JavaScript.
4. Jangan menaruh elemen `position: fixed` di dalam induk yang memiliki `transform`, animasi, atau `backdrop-filter`.
5. Jangan memakai grid dengan baris `fr` dan tinggi `auto` untuk papan.
6. Gunakan `contain: size` pada panel tengah papan.
7. Jangan menggunakan backtick PowerShell sebagai karakter biasa.
8. Jangan menghapus teks “Rujukan” sebelum seluruh alur kartu diperiksa.
9. Setelah perubahan, selalu cek sintaks, Console, dan tampilan browser.

Kesalahan lama yang pernah terjadi:
- Kurung `});` hilang akibat edit manual, sehingga seluruh JavaScript mati.
- Elemen `#fCode` dihapus tetapi masih dipakai JavaScript.
- Panel pengaturan tidak berfungsi karena `closest('[data-theme]')` juga cocok pada `<html>`.
- Panel dadu ikut terhapus saat `buildBoard()` mengganti isi papan.

---

## 7. Keputusan desain

- Gaya visual: casual mobile game, tebal, timbul, dan memiliki kilau halus.
- Palet warna mengikuti logo:
  - `#001840`
  - `#102A71`
  - `#F5C400`
  - `#FFDC5F`
  - `#FFFDF0`
- Tidak ada backend.
- Tidak ada multiplayer online.
- Tidak ada pre-test, post-test, atau angket di website.
- Ilustrasi menggunakan gambar sementara yang mudah diganti.
- Suara sementara disintesis oleh browser.
- Teks “Rujukan (sedang diperiksa tim)” harus diganti atau dihapus sebelum event.

---

## 8. Permintaan mode dua bahasa

Pengguna meminta seluruh isi website dapat digunakan dalam bahasa Inggris dan meminta eksekusi mode dua bahasa ID/EN.

Rencana implementasi:

1. Membuat `js/i18n.js`.
2. Menambahkan kamus bahasa Indonesia dan Inggris.
3. Menambahkan fungsi `t(key, params)`.
4. Menambahkan atribut `data-i18n` pada teks statis.
5. Menambahkan tombol bahasa pada pengaturan atau beranda.
6. Menyimpan pilihan bahasa dalam `Settings.lang`.
7. Menambahkan `data.en.js` ke urutan script.
8. Menghubungkan data Indonesia dan Inggris.
9. Mengganti teks dinamis pada JavaScript dengan `t()`.
10. Menguji bahwa tidak ada teks Indonesia saat mode English.

Data bahasa Inggris:
- File `js/data.en.js` sudah dibuat.
- Berisi 4 profil keluarga.
- Berisi 7 aset.
- Berisi 4 kartu peristiwa.
- Berisi 36 kartu situasi:
  - 12 untuk skenario 24 jam.
  - 12 untuk skenario 48 jam.
  - 12 untuk skenario 72 jam.
- Berisi 4 aksi komunitas.
- Jumlah dan urutan data cocok dengan `data.js`.
- Urutan opsi jawaban tidak diubah.
- Nilai `correct`, `trap`, harga, skor, dan angka tidak diubah.
- File belum diparse atau diuji menggunakan runtime JavaScript.

---

## 9. Pekerjaan i18n yang sudah dimulai

Perubahan belum selesai telah dibuat pada file berikut:

- `index.html`
- `js/art.js`
- `js/board.js`
- `js/dashboard.js`
- `js/dice.js`
- `js/game.js`
- `js/layout.js`
- `js/main.js`
- `js/modal.js`
- `js/progress.js`
- `js/rules.js`
- `js/storage.js`
- `js/ui.js`
- `js/data.en.js`

Masalah yang masih harus diselesaikan:
- `js/i18n.js` belum lengkap dan belum terhubung dengan aman.
- Beberapa pemanggilan `t()` atau `tr()` masih bisa digunakan sebelum definisi tersedia.
- `dashboard.js` belum memakai struktur terjemahan yang aman.
- `index.html` belum memiliki atribut `data-i18n` yang lengkap.
- Tombol bahasa belum ditambahkan dengan benar.
- `Settings.lang` belum diterapkan secara konsisten.
- Teks statis dan teks dinamis masih bercampur bahasa Indonesia dan Inggris.
- Perubahan belum diuji pada browser.
- Belum ada pemeriksaan sintaks JavaScript.

Status i18n: **Belum selesai dan belum boleh dianggap aman untuk dirilis**.

---

## 10. Status terkini

- [x] Bug papan kosong diperbaiki.
- [x] Papan berhasil tampil dan 36 petak berhasil dirender.
- [x] Tombol tema, SFX, musik, dan latar diperbaiki.
- [x] Layout giliran, ringkasan pemain, dan pemindahan keterangan petak selesai.
- [x] Aturan angka 6, fase game, dan momentum selesai.
- [x] Dashboard progres selesai.
- [x] Ilustrasi sementara selesai.
- [x] `js/data.en.js` dibuat dan jumlah datanya cocok dengan `data.js`.
- [x] `js/i18n.js` selesai (t(), kamus EN, setLang, penerjemah teks statis; dimuat setelah storage.js).
- [x] Tombol bahasa (header + panel pengaturan) dan `Settings.lang` selesai.
- [x] Teks HTML statis diterjemahkan (data-i18n-k untuk blok ber-tag).
- [x] Teks dinamis memakai t(); data kartu/petak/aset EN lewat localizeData().
- [x] Diuji otomatis di browser (EN penuh: beranda, tab, modal, fase, akhir game; tanpa error). Uji HP asli masih perlu.
- [ ] Teks “Rujukan (sedang diperiksa tim)” perlu diganti/dihapus.
- [x] Panduan teknis dipindah ke README (dihapus dari tab Progres).
- [ ] Pengujian HP asli dan Netlify perlu dilakukan.
- [ ] Feature freeze dan latihan presentasi belum dilakukan.

---

## 11. Langkah berikutnya

1. Selesaikan `js/i18n.js`.
2. Tambahkan `data.en.js` dan i18n ke `index.html`.
3. Tambahkan tombol bahasa.
4. Terapkan `Settings.lang`.
5. Terjemahkan teks statis pada HTML.
6. Terjemahkan teks dinamis pada JavaScript.
7. Sambungkan data kartu Indonesia/Inggris.
8. Jalankan pemeriksaan sintaks JavaScript.
9. Uji desktop pada `1366×768`.
10. Uji mobile pada `360×780` dan `390×844`.
11. Pastikan mode English tidak memiliki teks Indonesia yang tertinggal.
12. Ganti teks “Rujukan”.
13. Pindahkan panduan teknis ke README.
14. Jalankan feature freeze.
15. Buat ZIP cadangan dan Git tag.

---

## 12. Template prompt untuk AI lain

```text
Konteks: proyek web game "Grid Guardian" (HTML/CSS/JS klasik tanpa framework).
Terlampir chat.md dan ZIP proyek terbaru.

Tugas SATU langkah:
[tulis satu langkah yang ingin dikerjakan].

Aturan:
- Baca kode terkait terlebih dahulu.
- Jangan mengubah file di luar kebutuhan.
- Kirim file pengganti utuh atau file baru.
- Pertahankan urutan script dan CSS.
- Semua teks baru harus lewat sistem terjemahan.
- Uji desktop 1366x768 dan mobile 390x844 jika memungkinkan.
- Setelah selesai, ringkas perubahan, daftar file yang berubah, dan cara menguji.
```

---

## 13. Checklist pengujian akhir

- [ ] Papan tampil tanpa scroll pada desktop.
- [ ] Tombol Lempar dadu terlihat.
- [ ] HP 360×780 dan 390×844 tetap satu layar.
- [ ] Panel info dan pengaturan terbuka dengan benar.
- [ ] Tema, aksen, latar, SFX, dan musik berfungsi.
- [ ] Permainan tiga putaran dapat diselesaikan.
- [ ] Simpan dan lanjutkan berfungsi.
- [ ] Dashboard progres menampilkan data benar.
- [ ] Aturan angka 6 bekerja untuk pemain dan robot.
- [ ] Fase dan momentum bekerja.
- [ ] Mode ID dan EN berfungsi penuh.
- [ ] Tidak ada teks tertinggal dalam bahasa yang salah.
- [ ] Tidak ada error merah di Console.
- [ ] Panel Problems VS Code bersih.
- [ ] Pengujian Netlify dilakukan melalui tab penyamaran.
- [ ] Teks “Rujukan” sudah diganti/dihapus.
- [ ] README berisi panduan teknis.
- [ ] ZIP cadangan dan Git tag sudah dibuat.
