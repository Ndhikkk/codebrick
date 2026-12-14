# CodeBrick - Game Edukasi Layout CSS dengan Karakter Boksi

> **Judul penelitian:** Pengembangan Game Edukasi Berbasis Web dengan Editor Kode dan Visualisasi Real-Time untuk Memahami Konsep Layout CSS bagi Pemula (Model 4D)

**Unsur game:** aturan (posisi karakter harus cocok dengan siluet), tujuan per level, umpan balik langsung (panggung bergerak saat mengetik, tombol Periksa), tantangan bertingkat (13 level, level terkunci), cerita (Boksi menuju Menara Layout lewat lima bab), bintang 1 sampai 3 per level (1 percobaan = 3 bintang, 2 sampai 3 percobaan = 2 bintang, selebihnya 1 bintang; bintang terbaik disimpan), lima lencana per topik, dan perayaan saat level selesai.

> Media Pembelajaran Interaktif Tata Letak Web untuk Mahasiswa Pemrograman Web Dasar  
> Produk Skripsi Program Studi Pendidikan Informatika

---

## 1. Ikhtisar Permainan

**CodeBrick** adalah game edukasi berbasis web yang dirancang untuk mengatasi miskonsepsi abstrak dalam materi tata letak (*layout*) CSS pada mata kuliah Pemrograman Web Dasar. Karakter utama berbentuk kubus kuning bernama **Boksi** memperlihatkan secara langsung (*live feedback*) dampak pergeseran dan penataan elemen akibat sintaks CSS yang dipilih pemain pada panggung gambar teknik (*blueprint*).

### Fitur Kunci
1. **Konsep Visual Blueprint (Gambar Teknik)**: Panggung berupa kertas biru teknik dengan mistar ukuran, garis kisi presisi, dan siluet target putus-putus jingga sebagai sasaran akhir.
2. **Evaluasi Objektif Tanpa Bocoran Kunci**: Menggunakan *hidden reference iframe* untuk mengukur posisi fisik elemen via `getBoundingClientRect` (toleransi presisi 1 piksel) serta nilai `display` dan `visibility`. Tombol periksa hanya menjawab biner: **"Sesuai"** atau **"Belum sesuai"**.
3. **Materi Singkat (80–150 Kata)**: Setiap level dilengkapi tombol *Baca Materi* yang merinci konsep dalam tiga poin: *Apa ini?*, *Cara kerja*, dan *Awas, mirip!*.
4. **Peta Petualangan 13 Level**: Karakter Boksi berjalan melintasi jalur pulau level dengan animasi langkah setiap kali level dituntaskan.
5. **Kode Simpan (*Save Code*)**: String pendek terenkripsi Base64 untuk mencadangkan dan memulihkan progres di komputer lab kampus lain tanpa memerlukan akun login.
6. **Sertifikat Kelulusan Ramah Cetak**: Terbuka setelah level 13 selesai, dilengkapi kode verifikasi unik dan tata letak khusus printer (`@media print`).

---

## 2. Struktur Berkas & Penjelasan Arsitektur

```text
CodeBrick/
├── index.html          # Shell utama SPA (Landing, Karakter, Peta, Level, Rekap, Sertifikat)
├── css/
│   └── style.css       # Token blueprint (:root), grid teknik, karakter 70x70, transisi 250ms, print CSS
├── js/
│   ├── levels.js       # Data deklaratif 13 level layout CSS (solusi[], salah[], materi singkat)
│   ├── engine.js       # Hidden ref iframe, evaluator getBoundingClientRect 1px, storage, kode simpan
│   └── app.js          # Pengontrol alur navigasi, animasi walker di peta, event listeners
├── fonts/              # Outfit Regular dan Bold (WOFF, subset Latin) + OFL-Outfit.txt. Ganti font dengan mengubah @font-face dan --font-display di style.css
├── test.html           # Pengujian otomatis validator 13 level (solusi lolos, salah ditolak)
├── README.md           # Panduan teknis & persiapan sidang skripsi
└── issue.md            # Spesifikasi kebutuhan Issue #2
```

### Penjelasan Peran Berkas:
- **`index.html`**: Kerangka antarmuka tunggal bebas dependensi luar dengan pemuatan skrip klasik `<script src>`.
- **`css/style.css`**: Menerapkan token warna teknik (`--kertas`, `--garis`, `--tinta`, `--kuning`, `--jingga`, `--hijau`, `--merah`), transisi pergerakan karakter tepat 250ms, target sentuh minimal 44px, dan aturan cetak `window.print()`.
- **`js/levels.js`**: Pusat data 13 level layout (Display, Position, Flexbox, CSS Grid, hingga Hybrid Grid-Flex) lengkap dengan daftar properti benar dan 2-3 pengecoh.
- **`js/engine.js`**: Mesin kalkulasi geometri yang mengisolasi render target di iframe tersembunyi, membandingkan koordinat presisi elemen panggung, serta mengelola penyimpanan `localStorage` dan parsing kode simpan.
- **`js/app.js`**: Orkestrator UI yang menangani transisi layar, pembaruan panggung live saat slider/dropdown diubah, dan alur tombol periksa.
- **`test.html`**: Halaman verifikasi mandiri yang mengeksekusi seluruh skenario `solusi[]` dan `salah[]`.

---

## 3. Silabus 13 Level Layout CSS

| No | Topik Sintaks | Target Siluet | Konsep Utama |
|---|---|---|---|
| **1** | `display: block, inline` | Tiga karakter inline menumpuk ke bawah | Perbedaan alur aliran inline vs pemecahan baris block |
| **2** | `display: inline-block` | Tiga karakter berdampingan horizontal, tetap 70×70px | Fleksibilitas horizontal dengan kemampuan ukuran dimensi |
| **3** | `display: none, visibility: hidden` | Karakter ke-2 lenyap, karakter ke-3 mengisi ruangnya | Penghapusan alur dokumen fisik vs penyembunyian visual |
| **4** | `position: relative, top, left` | Boksi bergeser 40px, ruang fisik awalnya tetap | Offset relatif terhadap posisi asal |
| **5** | `position: absolute` di wadah `relative` | Boksi menempel di pojok kanan atas wadah blueprint | Titik acuan leluhur non-static terdekat |
| **6** | `display: flex, flex-direction` | Tiga karakter berbaris vertikal dalam satu kolom | Mengubah orientasi sumbu utama (*main axis*) |
| **7** | `justify-content` | Karakter berjarak rata dan terpusat di sumbu utama | Penyelarasan horizontal pada flex-direction row |
| **8** | `align-items` | Karakter diposisikan di tengah sumbu silang vertikal | Penyelarasan cross axis pada flex container |
| **9** | `flex-wrap, gap` | Enam karakter membungkus jadi dua baris seragam | Pembungkusan multi-baris dan celah gap modern |
| **10** | `flex-grow` | Boksi meregang menyerap seluruh sisa ruang kosong | Penyerapan ruang sisa proporsional flex |
| **11** | `display: grid, grid-template-columns` | Enam karakter di tiga kolom sama lebar (`repeat(3, 1fr)`) | Pembagian trek kolom CSS Grid 2D |
| **12** | `grid-template-rows, gap, grid-column` | Boksi merentang (*span*) melintasi dua kolom grid | Penggabungan bentangan trek kolom |
| **13** | **Sintesis Layout**: Grid + Flex | Header, Sidebar, Konten Utama dengan Flex, Footer | Integrasi arsitektur makro (Grid) dan mikro (Flex) |

---

## 4. Cara Menambah Level Baru

Untuk menambahkan level baru (misalnya Level 14: *CSS Subgrid*), buka berkas [js/levels.js](file:///c:/Kuliah/semester%205/Metodologi%20Penelitian/CodeBrick/js/levels.js) dan tambahkan objek baru ke array `BOKSI_LEVELS`:

```javascript
{
  id: 14,
  title: "CSS Subgrid: Penyelarasan Bersarang",
  syntax: "grid-template-columns: subgrid",
  targetDescription: "Kartu anak menyelaraskan kolomnya dengan induk grid utama.",
  miniLesson: {
    what: "Subgrid memungkinkan elemen anak mewarisi trek kolom atau baris dari elemen induknya.",
    how: "Gunakan 'grid-template-columns: subgrid' pada kontainer anak yang berada di dalam grid.",
    warning: "Pastikan kontainer induk sudah berstatus 'display: grid' terlebih dahulu!"
  },
  characters: [
    { id: "char-1", name: "Boksi", isMain: true }
  ],
  container: {
    initialStyle: "width: 100%; display: grid; grid-template-columns: 1fr 1fr;",
    targetStyle: "width: 100%; display: grid; grid-template-columns: 1fr 1fr;"
  },
  rulesConfig: [
    {
      id: "rule-1",
      targetLabel: "Wadah Anak (.sub-box)",
      properties: [
        { name: "grid-template-columns", correct: true },
        { name: "grid-column", correct: false }
      ],
      valueType: "select",
      options: ["subgrid", "repeat(2, 1fr)", "none"]
    }
  ],
  solusi: [
    { rules: [{ prop: "grid-template-columns", value: "subgrid" }] }
  ],
  salah: [
    { rules: [{ prop: "grid-template-columns", value: "none" }] }
  ]
}
```
Sistem secara otomatis akan mengikutsertakan Level 14 ke peta petualangan, panggung game, dan test suite di `test.html`.

---

## 5. Cara Menjalankan Secara Lokal

### Cara A: Menggunakan Bun
Buka terminal di root proyek, lalu jalankan:
```bash
bun ./index.html
```
Buka URL lokal yang muncul: `http://localhost:3000/`.

### Cara B: Menggunakan Python Static Server
```bash
python -m http.server 3000
```
Buka peramban di `http://localhost:3000/`.

### Cara C: Langsung Klik File (Offline Murni)
Klik dua kali berkas [index.html](file:///c:/Kuliah/semester%205/Metodologi%20Penelitian/CodeBrick/index.html) di File Explorer. Seluruh aset berjalan 100% tanpa internet.

---

## 6. Cara Deploy ke Vercel

Game ini adalah situs statis murni tanpa langkah kompilasi atau bundler:
1. Hubungkan repositori GitHub `Ndhikkk/website_vibecode` ke dashboard [Vercel](https://vercel.com).
2. Konfigurasi proyek:
   - **Framework Preset**: *Other*
   - **Build Command**: *Kosongkan (Nonaktifkan)*
   - **Output Directory**: `.` *(Root)*
3. Klik **Deploy**. Dalam beberapa detik website aktif secara global.

---

## 7. Pengujian Otomatis

Buka berkas [test.html](file:///c:/Kuliah/semester%205/Metodologi%20Penelitian/CodeBrick/test.html) di peramban untuk melihat hasil pengujian otomatis:
- Memverifikasi 13/13 level lolos uji geometri solusi acuan.
- Memverifikasi seluruh konfigurasi `salah[]` ditolak dengan tepat.
