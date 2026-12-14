# Issue: Bangun CodeBrick, game edukasi layout CSS dengan karakter

## Tujuan
Bangun game berbasis web untuk mahasiswa pemrograman web dasar. Karakter bernama Sobak memperlihatkan secara langsung akibat sintaks layout CSS. Ini produk skripsi Pendidikan Informatika. Pengembangnya pemula dan harus menjelaskan semua kode saat sidang, jadi tulis kode sederhana dengan komentar Bahasa Indonesia.

## Langkah pertama
Tulis Implementation Plan dan Task List sebagai Artifact, lalu berhenti dan tunggu persetujuan saya sebelum menulis kode.

## Keputusan final
- HTML, CSS, JavaScript murni. Tanpa framework, bundler, TypeScript, dan dependensi npm. Pakai <script src> klasik, bukan type="module". Jangan buat package.json.
- Bun hanya untuk server lokal: bun ./index.html. Hosting statis di Vercel tanpa build command.
- Tanpa database, akun, API, dan serverless function. Progres di localStorage dalam try/catch.
- Tanpa CDN, gambar luar, dan video. Font display boleh disimpan lokal di /fonts (lisensi OFL).
- Materi hanya layout CSS (level di bawah). Float, media query, animasi, dan DOM JavaScript di luar cakupan.
- Seluruh teks Bahasa Indonesia.

## Struktur file
index.html, css/style.css, js/app.js (UI dan alur), js/engine.js (panggung dan pemeriksaan), js/levels.js (data level), test.html, README.md.

## Alur
Landing page (tujuan game, isi materi, cara bermain, tombol mulai) → pilih karakter (3 tampilan, fungsi sama) → peta petualangan → level → penghargaan → sertifikat setelah level 13.
Tiap level: materi singkat (Apa ini?, Cara kerja, Awas, mirip!; 80 sampai 150 kata; tombol "Baca materi" tersedia kapan saja) → tantangan → hasil.

## Tantangan
- Panggung berisi Boksi dan teman-temannya, dan siluet target berupa garis putus-putus.
- Panel di samping memuat 1 sampai 3 baris aturan. Tiap baris punya pilihan properti dan pilihan nilai (penggeser untuk angka). Daftar properti memuat properti benar dan 2 sampai 3 pengecoh bernama mirip, misalnya justify-content, align-items, align-content.
- Pilihan diterapkan seketika. Karakter bergeser, berpindah, atau menghilang dengan transisi 250 ms.
- Tidak ada petunjuk, tombol bantuan, atau pesan yang membocorkan jawaban. Tombol Periksa hanya menjawab "Sesuai" atau "Belum sesuai".
- Pemeriksaan: render solusi acuan di iframe tersembunyi, lalu bandingkan getBoundingClientRect (toleransi 1px) serta nilai visibility dan display tiap karakter. Hasil yang sama berarti lolos, jadi beberapa solusi benar diterima.
- Catat per level: waktu dan jumlah percobaan.

## Level (data-driven; tiap level punya solusi[] dan salah[])
| No | Sintaks | Target siluet |
|---|---|---|
| 1 | display: block, inline | Tiga karakter inline menumpuk ke bawah |
| 2 | display: inline-block | Tiga karakter berdampingan, tetap 70x70 |
| 3 | display: none, visibility: hidden | Karakter ke-2 tak terlihat, karakter ke-3 mengisi ruangnya |
| 4 | position: relative, top, left | Boksi bergeser, ruang aslinya tetap |
| 5 | position: absolute di wadah relative | Boksi di pojok kanan atas |
| 6 | display: flex, flex-direction | Karakter berbaris dalam kolom |
| 7 | justify-content | Terpusat dan berjarak rata di sumbu utama |
| 8 | align-items | Terpusat di sumbu silang |
| 9 | flex-wrap, gap | Enam karakter membungkus jadi dua baris |
| 10 | flex-grow | Boksi mengisi sisa ruang |
| 11 | display: grid, grid-template-columns | Enam karakter di tiga kolom sama lebar |
| 12 | grid-template-rows, gap, grid-column | Boksi merentang dua kolom |
| 13 | Gabungan grid dan flex | Header selebar penuh, sidebar, konten, footer |

## Progres, sertifikat, data riset
- Progres tersimpan per perangkat tanpa akun dan tanpa nama. Sediakan kode simpan (teks pendek yang menyandikan level selesai) dengan tombol Salin dan kolom Tempel di landing page.
- Layar ringkasan menampilkan waktu dan percobaan per level, dengan tombol "Salin ringkasan" (teks biasa).
- Sertifikat: halaman cetak (window.print dan CSS print) berisi judul, tanggal, daftar zona, dan kode unik. Nama opsional, diketik saat mencetak, tidak disimpan.

## Arah visual
Pakai satu konsep: gambar teknik (blueprint). Panggung berupa kertas biru dengan garis kisi dan penanda ukuran di tepi. Boksi berwarna kuning cerah, siluet target jingga putus-putus. Token warna di :root (--kertas, --garis, --tinta, --kuning, --jingga, --hijau), dengan mode terang berkertas putih kebiruan. Huruf display bulat (self-host) dan monospace sistem untuk kode. Satu momen gerak utama: karakter berjalan di peta menuju level berikutnya. Hindari tampilan template generik: tanpa gradien ungu di atas putih, tanpa Inter, Roboto, atau Arial. Hormati prefers-reduced-motion, huruf minimal 16px, dan semua kontrol bisa dipakai dengan keyboard.

## Kriteria selesai
- [ ] index.html terbuka tanpa error konsol dan tanpa permintaan jaringan eksternal.
- [ ] Level terkunci berurutan. Muat ulang halaman mempertahankan progres.
- [ ] test.html menjalankan solusi[] tiap level dan menolak salah[], lalu menampilkan 13/13 lolos.
- [ ] Tidak ada elemen UI yang berfungsi sebagai petunjuk.
- [ ] Browser agent memverifikasi lebar 375px dan 1440px, dengan tangkapan layar landing page, peta, satu level, dan sertifikat.
- [ ] README.md menjelaskan fungsi tiap file, cara menambah level, dan cara deploy ke Vercel.

## Batas otonomi
Jalankan pemeriksaan dan pengeditan di dalam folder proyek tanpa bertanya. Tanyakan dulu sebelum menambah dependensi atau CDN, sebelum menambah backend atau login, dan sebelum menjalankan perintah terminal yang merusak.

## Laporan akhir
Maksimal 10 baris: daftar file, bukti dari test.html dan browser agent, serta keterbatasan yang kamu temukan.