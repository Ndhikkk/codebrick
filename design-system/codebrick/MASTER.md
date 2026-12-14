# Boksi - Sistem Desain (blueprint)

Arah visual mengikuti `issue.md`: gambar teknik. Versi indigo/bento sebelumnya diganti karena bertentangan dengan issue.

- **Warna** (token di `:root`, tema terang di `:root.theme-light`): `--kertas`, `--kertas-panel`, `--lembar-dalam`, `--garis`, `--garis-kontrol`, `--tinta`, `--tinta-muted`, `--kuning` (Boksi), `--jingga` (siluet), `--hijau`, `--merah`. Warna teks aksen punya token sendiri (`--teks-aksen`, `--teks-jingga`, `--teks-hijau`, `--teks-merah`) agar kontras tetap 4,5:1 atau lebih di kedua tema.
- **Huruf**: Outfit (lokal, `fonts/`) untuk judul dan isi, monospace sistem untuk kode. Ukuran terkecil 16px.
- **Interaksi**: target sentuh 44px, fokus 3px terlihat, semua kontrol berupa `<button>` atau `<select>`, `prefers-reduced-motion` dihormati.
- **Gerak utama**: Boksi berjalan di peta menuju level yang baru terbuka. Transisi karakter 250ms.
- **Ikon**: SVG inline lewat `<symbol>` di `index.html`. Tanpa emoji.
