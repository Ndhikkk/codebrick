/**
 * Boksi - Data Deklaratif 13 Level Layout CSS (levels.js)
 * Menyimpan konfigurasi 13 level layout CSS:
 * - display (block, inline, inline-block, none, hidden)
 * - position (relative, absolute)
 * - flexbox (flex, direction, justify-content, align-items, wrap, gap, grow)
 * - grid (grid-template-columns, grid-template-rows, gap, grid-column span)
 * - hybrid layout (grid + flex gabungan)
 * 
 * Setiap level memuat materi singkat (80-150 kata: Apa ini?, Cara kerja, Awas, mirip!),
 * konfigurasi aturan dengan pengecoh, serta array solusi[] dan salah[].
 */

const BOKSI_LEVELS = [
  // =========================================================================
  // LEVEL 1: display: block vs inline
  // =========================================================================
  {
    id: 1,
    title: "Display: Block & Inline",
    syntax: "display: block | inline",
    targetDescription: "Tiga karakter inline menumpuk ke bawah secara vertikal.",
    miniLesson: {
      what: "Properti 'display' menentukan bagaimana kotak elemen dirender pada aliran halaman web.",
      how: "Secara alami, elemen inline mengalir berdampingan secara horizontal. Saat diberi nilai 'display: block', elemen akan memulai baris baru dan menempati lebar horizontal secara penuh, sehingga elemen setelahnya akan terdorong ke bawah.",
      warning: "Jangan tertukar dengan 'visibility'. Nilai 'inline' tidak mengizinkan pengaturan tinggi dan lebar kustom, sedangkan 'block' selalu memecah baris baru."
    },
    characters: [
      { id: "char-1", name: "Boksi", isMain: true, initialTag: "span", style: "margin-bottom: 12px;" },
      { id: "char-2", name: "Kuki", isMain: false, initialTag: "span", style: "margin-bottom: 12px;" },
      { id: "char-3", name: "Piko", isMain: false, initialTag: "span", style: "margin-bottom: 12px;" }
    ],
    container: {
      initialStyle: "width: 100%; min-height: 280px; padding: 16px;",
    },
    rulesConfig: [
      {
        id: "rule-1",
        targetLabel: "Karakter (.char-box)",
        targetSelector: ".char-box",
        properties: [
          { name: "display", correct: true },
          { name: "visibility", correct: false },
          { name: "position", correct: false }
        ],
        valueType: "select",
        options: ["inline", "block", "none", "hidden"]
      }
    ],
    solusi: [
      { rules: [{ prop: "display", value: "block" }] }
    ],
    salah: [
      { rules: [{ prop: "display", value: "inline" }] },
      { rules: [{ prop: "visibility", value: "hidden" }] },
      { rules: [{ prop: "position", value: "block" }] }
    ]
  },

  // =========================================================================
  // LEVEL 2: display: inline-block
  // =========================================================================
  {
    id: 2,
    title: "Display: Inline-Block",
    syntax: "display: inline-block",
    targetDescription: "Tiga karakter berdampingan horizontal namun tetap berukuran 70x70px.",
    miniLesson: {
      what: "Elemen 'inline-block' menggabungkan fleksibilitas posisi horizontal inline dengan kemampuan mengatur ukuran layaknya block.",
      how: "Gunakan 'display: inline-block' agar karakter dapat berjejer rapi ke samping seperti teks biasa, namun ukuran lebar dan tinggi (70×70px) tetap dipertahankan dan dihormati oleh browser.",
      warning: "Awas mirip dengan 'inline'! Elemen 'inline' murni akan menolak ukuran width/height dan menciut seukuran kontennya saja."
    },
    characters: [
      { id: "char-1", name: "Boksi", isMain: true, style: "margin-right: 16px;" },
      { id: "char-2", name: "Kuki", isMain: false, style: "margin-right: 16px;" },
      { id: "char-3", name: "Piko", isMain: false, style: "margin-right: 16px;" }
    ],
    container: {
      initialStyle: "width: 100%; min-height: 260px; padding: 16px;",
    },
    rulesConfig: [
      {
        id: "rule-1",
        targetLabel: "Karakter (.char-box)",
        targetSelector: ".char-box",
        properties: [
          { name: "display", correct: true },
          { name: "float", correct: false },
          { name: "position", correct: false }
        ],
        valueType: "select",
        options: ["block", "inline", "inline-block", "static"]
      }
    ],
    solusi: [
      { rules: [{ prop: "display", value: "inline-block" }] }
    ],
    salah: [
      { rules: [{ prop: "display", value: "block" }] },
      { rules: [{ prop: "display", value: "inline" }] },
      { rules: [{ prop: "position", value: "inline-block" }] }
    ]
  },

  // =========================================================================
  // LEVEL 3: display: none vs visibility: hidden
  // =========================================================================
  {
    id: 3,
    title: "Display None vs Visibility Hidden",
    syntax: "display: none | visibility: hidden",
    targetDescription: "Karakter ke-2 menghilang tanpa meninggalkan ruang kosong, karakter ke-3 mengisi tempatnya.",
    miniLesson: {
      what: "Menyembunyikan elemen dapat dilakukan melalui properti 'display' atau 'visibility' dengan efek tata letak yang sangat berbeda.",
      how: "Nilai 'display: none' menghapus elemen sepenuhnya dari alur tata letak dokumen (ruangnya hilang sehingga elemen lain bergeser maju). Sedangkan 'visibility: hidden' hanya membuat elemen tak terlihat namun tetap memakan ruang fisik.",
      warning: "Awas mirip! Jika Anda ingin ruang aslinya tertutup oleh teman di sebelahnya, gunakan 'display: none', BUKAN 'visibility: hidden'."
    },
    characters: [
      { id: "char-1", name: "Boksi", isMain: true, style: "display: inline-block; margin-right: 16px;" },
      { id: "char-2", name: "Kuki", isMain: false, isTargetHidden: true },
      { id: "char-3", name: "Piko", isMain: false, style: "display: inline-block;" }
    ],
    container: {
      initialStyle: "width: 100%; min-height: 260px; padding: 16px;",
    },
    rulesConfig: [
      {
        id: "rule-1",
        targetLabel: "Karakter ke-2 (#char-2)",
        targetSelector: "#char-2",
        properties: [
          { name: "display", correct: true },
          { name: "visibility", correct: false },
          { name: "opacity", correct: false }
        ],
        valueType: "select",
        options: ["none", "hidden", "0", "inline-block"]
      }
    ],
    solusi: [
      { rules: [{ prop: "display", value: "none" }] }
    ],
    salah: [
      { rules: [{ prop: "visibility", value: "hidden" }] },
      { rules: [{ prop: "opacity", value: "0" }] },
      { rules: [{ prop: "display", value: "inline-block" }] }
    ]
  },

  // =========================================================================
  // LEVEL 4: position: relative, top, left
  // =========================================================================
  {
    id: 4,
    title: "Position Relative: Menggeser Posisi",
    syntax: "position: relative; top; left",
    targetDescription: "Boksi bergeser 40px ke bawah dan 40px ke kanan, ruang aslinya tetap terjaga.",
    miniLesson: {
      what: "Posisi relatif memungkinkan elemen bergeser dari titik awalnya tanpa mengganggu posisi elemen lain.",
      how: "Aktifkan 'position: relative', kemudian kombinasikan dengan offset 'top' dan 'left'. Ruang fisik awal elemen tetap dipertahankan, hanya tampilannya yang digeser.",
      warning: "Awas mirip dengan 'position: absolute'! Pada 'relative', elemen bergeser relatif terhadap titik awalnya sendiri, bukan terhadap sudut wadah pembungkus."
    },
    characters: [
      { id: "char-1", name: "Boksi", isMain: true },
      { id: "char-2", name: "Kuki", isMain: false, style: "display: inline-block; margin-left: 20px;" }
    ],
    container: {
      initialStyle: "width: 100%; min-height: 280px; padding: 16px;",
    },
    rulesConfig: [
      {
        id: "rule-1",
        targetLabel: "Boksi (#char-1)",
        targetSelector: "#char-1",
        properties: [
          { name: "position", correct: true },
          { name: "float", correct: false },
          { name: "display", correct: false }
        ],
        valueType: "select",
        options: ["relative", "absolute", "static", "fixed"]
      },
      {
        id: "rule-2",
        targetLabel: "Offset Jarak",
        targetSelector: "#char-1",
        properties: [
          { name: "top", correct: true },
          { name: "margin-top", correct: false },
          { name: "padding-top", correct: false }
        ],
        valueType: "slider",
        min: 0,
        max: 80,
        step: 10,
        unit: "px",
        defaultValue: 0
      }
    ],
    solusi: [
      { rules: [{ prop: "position", value: "relative" }, { prop: "top", value: "40px" }] }
    ],
    salah: [
      { rules: [{ prop: "position", value: "static" }, { prop: "top", value: "40px" }] },
      { rules: [{ prop: "position", value: "relative" }, { prop: "top", value: "10px" }] },
      { rules: [{ prop: "margin-top", value: "40px" }, { prop: "position", value: "relative" }] }
    ]
  },

  // =========================================================================
  // LEVEL 5: position: absolute di wadah relative
  // =========================================================================
  {
    id: 5,
    title: "Position Absolute dalam Wadah Relative",
    syntax: "position: absolute; top; right",
    targetDescription: "Boksi berada persis di pojok kanan atas wadah blueprint.",
    miniLesson: {
      what: "Elemen berposisi absolute dilepas dari alur normal dan diposisikan terhadap leluhur terdekat yang memiliki posisi non-static.",
      how: "Beri wadah 'position: relative', lalu beri Boksi 'position: absolute' dengan 'top: 0' dan 'right: 0'. Boksi akan menempel sempurna di pojok kanan atas wadah tersebut.",
      warning: "Awas jebakan! Jika wadah pembungkus lupa diberi 'position: relative', elemen absolute akan melompat ke sudut jendela peramban (body)!"
    },
    characters: [
      { id: "char-1", name: "Boksi", isMain: true }
    ],
    container: {
      initialStyle: "width: 100%; height: 260px; padding: 16px; position: relative;",
    },
    rulesConfig: [
      {
        id: "rule-1",
        targetLabel: "Boksi (#char-1)",
        targetSelector: "#char-1",
        properties: [
          { name: "position", correct: true },
          { name: "float", correct: false },
          { name: "align-self", correct: false }
        ],
        valueType: "select",
        options: ["absolute", "relative", "fixed", "static"]
      },
      {
        id: "rule-2",
        targetLabel: "Penempatan Sudut",
        targetSelector: "#char-1",
        properties: [
          { name: "right", correct: true },
          { name: "left", correct: false },
          { name: "margin-right", correct: false }
        ],
        valueType: "slider",
        min: 0,
        max: 60,
        step: 10,
        unit: "px",
        defaultValue: 30
      }
    ],
    solusi: [
      { rules: [{ prop: "position", value: "absolute" }, { prop: "right", value: "0px" }] }
    ],
    salah: [
      { rules: [{ prop: "position", value: "relative" }, { prop: "right", value: "0px" }] },
      { rules: [{ prop: "position", value: "absolute" }, { prop: "left", value: "0px" }] },
      { rules: [{ prop: "position", value: "absolute" }, { prop: "right", value: "40px" }] }
    ]
  },

  // =========================================================================
  // LEVEL 6: display: flex, flex-direction
  // =========================================================================
  {
    id: 6,
    title: "Flexbox: Mengatur Arah Kolom",
    syntax: "display: flex; flex-direction: column",
    targetDescription: "Tiga karakter berbaris tersusun rapi dalam satu kolom vertikal.",
    miniLesson: {
      what: "Flexbox adalah sistem tata letak satu dimensi yang memposisikan elemen-elemen dalam baris atau kolom.",
      how: "Jadikan kontainer 'display: flex', kemudian ubah 'flex-direction: column' agar sumbu utamanya mengalir dari atas ke bawah.",
      warning: "Awas mirip! 'flex-direction: column' menumpuk item secara vertikal, sedangkan nilai default-nya ('row') menyusun item ke samping secara horizontal."
    },
    characters: [
      { id: "char-1", name: "Boksi", isMain: true },
      { id: "char-2", name: "Kuki", isMain: false },
      { id: "char-3", name: "Piko", isMain: false }
    ],
    container: {
      initialStyle: "width: 100%; min-height: 320px; padding: 16px; display: flex; gap: 12px;",
    },
    rulesConfig: [
      {
        id: "rule-1",
        targetLabel: "Wadah Kontainer (.container)",
        targetSelector: ".container",
        properties: [
          { name: "flex-direction", correct: true },
          { name: "flex-wrap", correct: false },
          { name: "align-content", correct: false }
        ],
        valueType: "select",
        options: ["row", "column", "row-reverse", "wrap"]
      }
    ],
    solusi: [
      { rules: [{ prop: "flex-direction", value: "column" }] }
    ],
    salah: [
      { rules: [{ prop: "flex-direction", value: "row" }] },
      { rules: [{ prop: "flex-wrap", value: "column" }] },
      { rules: [{ prop: "align-content", value: "column" }] }
    ]
  },

  // =========================================================================
  // LEVEL 7: justify-content pada Flexbox
  // =========================================================================
  {
    id: 7,
    title: "Flexbox: Meratakan Sumbu Utama (justify-content)",
    syntax: "justify-content: center | space-between | space-around",
    targetDescription: "Karakter berada di tengah panggung dengan posisi terpusat di sumbu utama.",
    miniLesson: {
      what: "Properti 'justify-content' menyelaraskan elemen di sepanjang sumbu utama (main axis) flex container.",
      how: "Gunakan 'justify-content: center' untuk memusatkan seluruh karakter di tengah lebar wadah secara horizontal.",
      warning: "Awas tertukar! 'justify-content' mengatur sumbu utama (horizontal pada row), sedangkan 'align-items' mengatur sumbu silang (vertikal pada row)."
    },
    characters: [
      { id: "char-1", name: "Boksi", isMain: true },
      { id: "char-2", name: "Kuki", isMain: false }
    ],
    container: {
      initialStyle: "width: 100%; min-height: 240px; padding: 16px; display: flex; gap: 16px;",
    },
    rulesConfig: [
      {
        id: "rule-1",
        targetLabel: "Wadah Kontainer (.container)",
        targetSelector: ".container",
        properties: [
          { name: "justify-content", correct: true },
          { name: "align-items", correct: false },
          { name: "align-content", correct: false }
        ],
        valueType: "select",
        options: ["flex-start", "center", "flex-end", "space-between"]
      }
    ],
    solusi: [
      { rules: [{ prop: "justify-content", value: "center" }] }
    ],
    salah: [
      { rules: [{ prop: "justify-content", value: "flex-end" }] },
      { rules: [{ prop: "align-items", value: "center" }] },
      { rules: [{ prop: "align-content", value: "center" }] }
    ]
  },

  // =========================================================================
  // LEVEL 8: align-items pada Flexbox
  // =========================================================================
  {
    id: 8,
    title: "Flexbox: Menyelaraskan Sumbu Silang (align-items)",
    syntax: "align-items: center",
    targetDescription: "Karakter diposisikan tepat di tengah sumbu silang vertikal.",
    miniLesson: {
      what: "Properti 'align-items' mengatur perataan elemen flex di sepanjang sumbu silang (cross axis).",
      how: "Nilai 'align-items: center' akan memposisikan seluruh karakter di tengah-tengah tinggi kontainer panggung.",
      warning: "Awas mirip dengan 'align-self'! 'align-items' berlaku untuk seluruh anak di wadah, sedangkan 'align-self' hanya mengubah satu anak tertentu."
    },
    characters: [
      { id: "char-1", name: "Boksi", isMain: true },
      { id: "char-2", name: "Kuki", isMain: false }
    ],
    container: {
      initialStyle: "width: 100%; height: 280px; padding: 16px; display: flex; gap: 16px; align-items: flex-start;",
    },
    rulesConfig: [
      {
        id: "rule-1",
        targetLabel: "Wadah Kontainer (.container)",
        targetSelector: ".container",
        properties: [
          { name: "align-items", correct: true },
          { name: "justify-content", correct: false },
          { name: "align-self", correct: false }
        ],
        valueType: "select",
        options: ["flex-start", "center", "flex-end", "stretch"]
      }
    ],
    solusi: [
      { rules: [{ prop: "align-items", value: "center" }] }
    ],
    salah: [
      { rules: [{ prop: "align-items", value: "flex-end" }] },
      { rules: [{ prop: "justify-content", value: "center" }] },
      { rules: [{ prop: "align-self", value: "center" }] }
    ]
  },

  // =========================================================================
  // LEVEL 9: flex-wrap & gap
  // =========================================================================
  {
    id: 9,
    title: "Flexbox: Membungkus Baris (flex-wrap & gap)",
    syntax: "flex-wrap: wrap; gap: 16px",
    targetDescription: "Enam karakter membungkus rapi menjadi dua baris dengan celah jarak yang seragam.",
    miniLesson: {
      what: "Secara default flexbox memaksa semua item berada dalam satu baris (nowrap) sehingga ukuran item menciut.",
      how: "Terapkan 'flex-wrap: wrap' agar item yang melebihi lebar wadah otomatis melompat ke baris baru, lalu gunakan 'gap' untuk memberi jarak antar-item secara konsisten.",
      warning: "Jangan memakai margin manual pada setiap item saat bisa menggunakan properti 'gap' modern yang jauh lebih bersih dan bebas bug kalkulasi!"
    },
    characters: [
      { id: "char-1", name: "Boksi", isMain: true },
      { id: "char-2", name: "Kuki", isMain: false },
      { id: "char-3", name: "Piko", isMain: false },
      { id: "char-4", name: "Lili", isMain: false },
      { id: "char-5", name: "Tomi", isMain: false },
      { id: "char-6", name: "Soni", isMain: false }
    ],
    container: {
      initialStyle: "width: 320px; min-height: 240px; padding: 16px; display: flex; flex-wrap: nowrap;",
    },
    rulesConfig: [
      {
        id: "rule-1",
        targetLabel: "Pembungkusan Baris",
        targetSelector: ".container",
        properties: [
          { name: "flex-wrap", correct: true },
          { name: "flex-flow", correct: false },
          { name: "overflow", correct: false }
        ],
        valueType: "select",
        options: ["nowrap", "wrap", "wrap-reverse", "scroll"]
      },
      {
        id: "rule-2",
        targetLabel: "Celah Jarak Antar-Item",
        targetSelector: ".container",
        properties: [
          { name: "gap", correct: true },
          { name: "row-gap", correct: false },
          { name: "letter-spacing", correct: false }
        ],
        valueType: "slider",
        min: 0,
        max: 32,
        step: 8,
        unit: "px",
        defaultValue: 0
      }
    ],
    solusi: [
      { rules: [{ prop: "flex-wrap", value: "wrap" }, { prop: "gap", value: "16px" }] },
      { rules: [{ prop: "flex-flow", value: "wrap" }, { prop: "gap", value: "16px" }] }
    ],
    salah: [
      { rules: [{ prop: "flex-wrap", value: "nowrap" }, { prop: "gap", value: "16px" }] },
      { rules: [{ prop: "flex-wrap", value: "wrap" }, { prop: "gap", value: "0px" }] }
    ]
  },

  // =========================================================================
  // LEVEL 10: flex-grow
  // =========================================================================
  {
    id: 10,
    title: "Flexbox: Meregangkan Ruang (flex-grow)",
    syntax: "flex-grow: 1",
    targetDescription: "Boksi meregang untuk mengisi seluruh sisa ruang kosong di dalam flexbox.",
    miniLesson: {
      what: "Properti 'flex-grow' menentukan seberapa besar elemen diizinkan membesar proporsional terhadap ruang kosong yang tersisa.",
      how: "Beri Boksi nilai 'flex-grow: 1'. Boksi akan menyerap sisa ruang di baris tersebut sementara teman-temannya tetap pada ukuran aslinya.",
      warning: "Awas mirip dengan 'flex-basis' dan 'flex-shrink'! 'flex-grow' hanya aktif saat masih ada sisa ruang kosong di dalam kontainer."
    },
    characters: [
      { id: "char-1", name: "Boksi", isMain: true, style: "flex-grow: 0;" },
      { id: "char-2", name: "Kuki", isMain: false, style: "flex-grow: 0; width: 70px;" }
    ],
    container: {
      initialStyle: "width: 100%; min-height: 200px; padding: 16px; display: flex; gap: 16px;",
    },
    rulesConfig: [
      {
        id: "rule-1",
        targetLabel: "Boksi (#char-1)",
        targetSelector: "#char-1",
        properties: [
          { name: "flex-grow", correct: true },
          { name: "flex-shrink", correct: false },
          { name: "flex-basis", correct: false }
        ],
        valueType: "select",
        options: ["0", "1", "2", "auto"]
      }
    ],
    solusi: [
      { rules: [{ prop: "flex-grow", value: "1" }] }
    ],
    salah: [
      { rules: [{ prop: "flex-grow", value: "0" }] },
      { rules: [{ prop: "flex-shrink", value: "1" }] },
      { rules: [{ prop: "flex-basis", value: "1" }] }
    ]
  },

  // =========================================================================
  // LEVEL 11: display: grid, grid-template-columns
  // =========================================================================
  {
    id: 11,
    title: "CSS Grid: Kolom Seragam",
    syntax: "display: grid; grid-template-columns: repeat(3, 1fr)",
    targetDescription: "Enam karakter terdistribusi rapi di tiga kolom sama lebar.",
    miniLesson: {
      what: "CSS Grid adalah sistem tata letak dua dimensi yang kuat untuk membagi antarmuka menjadi baris dan kolom terstruktur.",
      how: "Aktifkan 'display: grid', lalu gunakan 'grid-template-columns: repeat(3, 1fr)' untuk membagi area menjadi 3 kolom fraksi sama besar secara otomatis.",
      warning: "Awas mirip! Jangan tertukar dengan 'grid-template-rows' yang mengatur pembagian horizontal baris."
    },
    characters: [
      { id: "char-1", name: "Boksi", isMain: true },
      { id: "char-2", name: "Kuki", isMain: false },
      { id: "char-3", name: "Piko", isMain: false },
      { id: "char-4", name: "Lili", isMain: false },
      { id: "char-5", name: "Tomi", isMain: false },
      { id: "char-6", name: "Soni", isMain: false }
    ],
    container: {
      initialStyle: "width: 100%; min-height: 260px; padding: 16px; display: block; gap: 16px;",
    },
    rulesConfig: [
      {
        id: "rule-1",
        targetLabel: "Sistem Tampilan",
        targetSelector: ".container",
        properties: [
          { name: "display", correct: true },
          { name: "position", correct: false },
          { name: "grid", correct: false }
        ],
        valueType: "select",
        options: ["grid", "flex", "block", "inline-grid"]
      },
      {
        id: "rule-2",
        targetLabel: "Pembagian Kolom",
        targetSelector: ".container",
        properties: [
          { name: "grid-template-columns", correct: true },
          { name: "grid-template-rows", correct: false },
          { name: "grid-auto-columns", correct: false }
        ],
        valueType: "select",
        options: ["repeat(3, 1fr)", "repeat(2, 1fr)", "1fr 1fr", "100px 100px 100px"]
      }
    ],
    solusi: [
      { rules: [{ prop: "display", value: "grid" }, { prop: "grid-template-columns", value: "repeat(3, 1fr)" }] }
    ],
    salah: [
      { rules: [{ prop: "display", value: "flex" }, { prop: "grid-template-columns", value: "repeat(3, 1fr)" }] },
      { rules: [{ prop: "display", value: "grid" }, { prop: "grid-template-rows", value: "repeat(3, 1fr)" }] },
      { rules: [{ prop: "display", value: "grid" }, { prop: "grid-template-columns", value: "repeat(2, 1fr)" }] }
    ]
  },

  // =========================================================================
  // LEVEL 12: grid-template-rows, gap, grid-column span
  // =========================================================================
  {
    id: 12,
    title: "CSS Grid: Rentang Kolom (grid-column span)",
    syntax: "grid-column: span 2",
    targetDescription: "Boksi merentang melebar melintasi dua kolom grid sekaligus.",
    miniLesson: {
      what: "Elemen di dalam CSS Grid dapat membentang melintasi beberapa trek kolom atau baris menggunakan kata kunci 'span'.",
      how: "Terapkan 'grid-column: span 2' pada Boksi sehingga ia menempati 2 kolom grid sekaligus.",
      warning: "Awas mirip dengan 'grid-row'! 'grid-column' mengatur bentangan mendatar, sedangkan 'grid-row' mengatur bentangan menurun."
    },
    characters: [
      { id: "char-1", name: "Boksi", isMain: true },
      { id: "char-2", name: "Kuki", isMain: false },
      { id: "char-3", name: "Piko", isMain: false }
    ],
    container: {
      initialStyle: "width: 100%; min-height: 260px; padding: 16px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;",
    },
    rulesConfig: [
      {
        id: "rule-1",
        targetLabel: "Rentang Boksi (#char-1)",
        targetSelector: "#char-1",
        properties: [
          { name: "grid-column", correct: true },
          { name: "grid-row", correct: false },
          { name: "grid-area", correct: false }
        ],
        valueType: "select",
        options: ["span 1", "span 2", "span 3", "2 / 3"]
      }
    ],
    solusi: [
      { rules: [{ prop: "grid-column", value: "span 2" }] }
    ],
    salah: [
      { rules: [{ prop: "grid-column", value: "span 1" }] },
      { rules: [{ prop: "grid-row", value: "span 2" }] },
      { rules: [{ prop: "grid-area", value: "span 2" }] }
    ]
  },

  // =========================================================================
  // LEVEL 13: Gabungan Grid & Flexbox (Sintesis Layout Web Nyata)
  // =========================================================================
  {
    id: 13,
    title: "Sintesis Blueprint: Gabungan Grid & Flex",
    syntax: "display: grid + display: flex",
    targetDescription: "Header selebar penuh, sidebar samping, konten utama dengan flexbox, dan footer.",
    miniLesson: {
      what: "Desain layout web modern profesional memadukan CSS Grid untuk struktur makro halaman dan Flexbox untuk komponen mikro di dalamnya.",
      how: "Gunakan Grid pada kontainer utama untuk membagi area header, sidebar, konten, dan footer. Lalu gunakan Flexbox di dalam area konten untuk merapikan karakter Boksi dan kawan-kawannya.",
      warning: "Grid dan Flexbox bukan saingan melainkan mitra sejati: gunakan Grid untuk tata letak halaman 2D, gunakan Flexbox untuk penyejajaran komponen 1D!"
    },
    characters: [
      { id: "char-1", name: "Boksi", isMain: true, role: "content-boksi" },
      { id: "char-2", name: "Kuki", isMain: false, role: "sidebar-kuki" }
    ],
    container: {
      initialStyle: "width: 100%; min-height: 340px; padding: 16px; display: block; gap: 16px;",
    },
    rulesConfig: [
      {
        id: "rule-1",
        targetLabel: "Tata Letak Makro (.container)",
        targetSelector: ".container",
        properties: [
          { name: "display", correct: true },
          { name: "position", correct: false },
          { name: "flex-direction", correct: false }
        ],
        valueType: "select",
        options: ["grid", "flex", "block", "table"]
      },
      {
        id: "rule-2",
        targetLabel: "Pembagian Sidebar & Konten",
        targetSelector: ".container",
        properties: [
          { name: "grid-template-columns", correct: true },
          { name: "grid-template-rows", correct: false },
          { name: "column-count", correct: false }
        ],
        valueType: "select",
        options: ["120px 1fr", "1fr 1fr", "1fr 120px", "100px 100px"]
      }
    ],
    solusi: [
      { rules: [{ prop: "display", value: "grid" }, { prop: "grid-template-columns", value: "120px 1fr" }] }
    ],
    salah: [
      { rules: [{ prop: "display", value: "flex" }, { prop: "grid-template-columns", value: "120px 1fr" }] },
      { rules: [{ prop: "display", value: "grid" }, { prop: "grid-template-columns", value: "1fr 1fr" }] },
      { rules: [{ prop: "display", value: "grid" }, { prop: "grid-template-rows", value: "120px 1fr" }] }
    ]
  }
];

// Pastikan data dapat diakses baik di browser maupun di test runner
if (typeof window !== "undefined") {
  window.BOKSI_LEVELS = BOKSI_LEVELS;
}
if (typeof globalThis !== "undefined") {
  globalThis.BOKSI_LEVELS = BOKSI_LEVELS;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = BOKSI_LEVELS;
}
