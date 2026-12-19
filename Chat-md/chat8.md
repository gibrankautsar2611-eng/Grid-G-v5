# chat8.md: Lanjutan chat7.md (GRID GUARDIAN, I2ASPO)

> Diperbarui 19 Des 2026. Cara pakai di AI baru: tempel isi **chat7.md dulu**, lalu isi file ini, lalu unggah zip proyek terbaru.
> Aturan kerja, arsitektur, istilah, dan template prompt tetap seperti di chat7.md.

---

## Pekerjaan sesi ini

16. **Bug keyboard bocor antar tab**
    - Gejala: setelah pindah ke tab lain (mis. Progres), Spasi / Enter / Panah / R masih masuk ke game.
    - Penyebab: `#game` ada di dalam `#view-play`. Saat tab lain dibuka, hanya `#view-play` yang `hidden`, sedangkan `#game.hidden` tetap false, jadi `inGame()` di `js/keyboard.js` tetap bernilai benar. Tombol R lama di `main.js` juga tidak memeriksa tab. Senter SOS (`morse.js`) menangkap Spasi selama modalnya terbuka, tanpa melihat tab.
    - Perbaikan: **`js/keyboard.js` diganti utuh** (file lain tidak diubah).
      - `playTabActive()`: `#view-play` tidak hidden DAN tab nav yang aktif = play.
      - `inGame()` memakai `playTabActive()`.
      - `Morse.isOpen` dibungkus: false bila tab lain aktif (Spasi tidak lagi ditangkap senter).
      - Di tab lain, tombol R dihentikan lewat `stopPropagation` fase capture (mengalahkan handler `main.js`).
      - Saat meninggalkan tab Permainan (MutationObserver pada `#view-play[hidden]`) atau jendela kehilangan fokus: senter yang ditahan dilepas, sorotan panah dihapus, fokus tombol dilepas.

17. **Senter SOS: jumlah kesempatan** kini 3 (dulu 2), diatur lewat `MORSE.TRIES` di atas `js/morse.js`. Semua teks yang menyebut "salah 2 kali" / "wrong twice" dibuat dinamis (ikut `MORSE.TRIES`), jadi cukup ubah satu angka.
18. **Bug SFX senter menyangkut** sampai beranda: nada (`hum`) tidak selalu dimatikan (kartu hilang saat nada menyala, `sfxOn` dipanggil dua kali sehingga osilator lama yatim). Perbaikan di `js/morse.js`: `killHum()`, `sfxOn()` selalu mematikan nada lama dulu, penjaga `setInterval` 150 ms (mati paksa bila kartu senter hilang / tab disembunyikan / lebih dari 8 detik), `MutationObserver` pada `#modalRoot`, `visibilitychange`, tombol Lanjut ikut mematikan.
19. **Aturan keluar Zona Blackout / Kabel Putus diubah lagi**: bebas bila jumlah kedua dadu **6 atau lebih** (`js/rules.js`, `trapResult`: `const hit = d1 + d2 >= need;`). `RULES.TRAP_NEEDED` tetap 6. Teks ID di rules.js/art.js/i18n.js dan EN di i18n.js diganti lewat Find & Replace ("atau lebih" / "or more").

20. **Bug "total 4 bisa keluar dari jebakan"**: bukan salah dadu. Itu Bantuan Komunitas (`RULES.TRAP_MAX_TURNS: 3`): lemparan gagal ke-3 membebaskan pemain, lalu kode lama langsung menggerakkan bidak sejauh jumlah dadu (mis. 4), sehingga terasa tidak sinkron dengan aturan. Dibuktikan lewat simulasi jsdom (dadu dipaksa 2+2: lemparan ke-3 bebas dan maju 4 petak). Perbaikan di `js/rules.js`, fungsi `trapResult`: `later(() => (hit ? movePlayer(p, d1 + d2) : finishTurn()), rm() ? 200 : 900);`. Bebas lewat bantuan = bidak diam di petak, giliran berikutnya jalan normal; bebas lewat dadu >= 6 = langsung maju sejauh jumlah dadu. Setelah diuji: 2+2 x3 -> bebas tanpa maju; 4+4 -> bebas dan maju 8. Alternatif: `TRAP_MAX_TURNS: 0` untuk mematikan bantuan.

21. **Akar bug "dadu tidak sinkron" (total 3 tapi lolos)**: dadu 3D menggambar sisi **5 sebagai sisi 2**. Di `js/dice.js`, `qfromto(a, b)` untuk vektor berlawanan arah (kasus sisi 5, normal +y, harus menghadap atas -y) mengembalikan `[0,0,1,0]` = putaran 180 derajat pada sumbu y, yang tidak membalik sumbu y, sehingga sisi 5 tetap di bawah dan sisi 2 di atas. Logika game memakai angka asli (5), layar menampilkan 2. Akibatnya: tampil 2+2=4 atau 1+2=3, padahal logika 5+5=10 atau 1+5=6, jadi pemain lolos jebakan dan bidak maju tidak sesuai dadu yang terlihat. Perbaikan: kasus berlawanan memutar 180 derajat pada sumbu tegak lurus (`const ax = Math.abs(a[0]) < 0.9 ? [1,0,0] : [0,1,0], c = norm(cross(a, ax)); return [0, c[0], c[1], c[2]];`). File: `js/dice.js` pengganti utuh. Diverifikasi numerik: untuk sisi 1 sampai 6 (3 sudut yaw), sisi yang tampil di atas dan menghadap kamera = angka hasil lemparan (sebelumnya 5 -> 2).

22. **Ilustrasi baru dari pengguna** (webp di `assets/img/art/`): `hero.webp` (keluarga di depan rumah + tiang listrik, beranda), `event.webp` (kota malam, awan badai, menara listrik, Kartu Peristiwa), `store.webp` (keluarga + tas siaga, senter, lampu minyak, Toko Siaga), `blackout.webp` (keluarga dengan senter di rumah gelap, layar blackout/kabel putus). Situation, community, victory belum ada gambar relevan (tetap SVG placeholder). Di `js/art.js` hanya 4 alamat di objek `ART` yang diganti (jangan timpa art.js utuh, teks aturan jebakan di sana sudah diedit pengguna). `css/art.css` diganti: gambar tampil dengan rasio asli (`height:auto`, `object-fit: contain`, batas tinggi `150px` di kartu, `104px` di HP, blackout `min(36vh, 250px)`), tidak lagi dipotong `object-fit: cover`. Catatan lisensi: gambar diunduh dari web; cantumkan sumber/kredit atau pastikan boleh dipakai.

---

## Antrean tugas berikutnya

- [ ] Uji: keyboard antar tab (butir 16), senter 3 kesempatan + SFX mati di semua jalur (benar, salah, tombol Lanjut, ke Beranda), jebakan keluar dengan jumlah dadu 6 sampai 12, mode EN tanpa teks Indonesia.
