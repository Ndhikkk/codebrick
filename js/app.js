/**
 * Boksi - Pengontrol Aplikasi Utama (app.js)
 * Mengatur alur:
 * Landing Page -> Pilih Karakter -> Peta Petualangan (dengan animasi berjalan) ->
 * Panggung Level (Live 250ms & evaluasi presisi) -> Modal Materi -> Sertifikat Cetak.
 * 
 * Ditulis dengan kode sederhana & komentar Bahasa Indonesia untuk persiapan sidang.
 */

(function(window) {
  "use strict";

  // State Aplikasi
  let currentLevelId = 1;
  let currentLevel = null;
  let currentTargets = [];
  let editorEl = null;      // <textarea> editor CSS level aktif
  let editorTimer = null;
  let levelStartTime = 0;
  let timerInterval = null;
  let attemptsCount = 0;
  let selectedSkin = "classic";

  // Cache Elemen DOM
  const DOM = {
    screens: {
      landing: document.getElementById("screen-landing"),
      charSelect: document.getElementById("screen-char-select"),
      map: document.getElementById("screen-map"),
      game: document.getElementById("screen-game"),
      summary: document.getElementById("screen-summary"),
      certificate: document.getElementById("screen-certificate")
    },
    nav: {
      brandLogo: document.getElementById("nav-brand-logo"),
      btnThemeToggle: document.getElementById("btn-theme-toggle")
    },
    landing: {
      btnStart: document.getElementById("landing-btn-start")
    },
    charSelect: {
      cards: document.querySelectorAll(".char-option-card"),
      btnConfirm: document.getElementById("char-btn-confirm")
    },
    map: {
      track: document.getElementById("map-track-container"),
      walker: document.getElementById("map-walker-boksi"),
      btnSummary: document.getElementById("map-btn-summary")
    },
    game: {
      levelBadge: document.getElementById("game-level-badge"),
      levelTitle: document.getElementById("game-level-title"),
      timerDisplay: document.getElementById("game-timer-display"),
      attemptDisplay: document.getElementById("game-attempt-display"),
      btnBackMap: document.getElementById("game-btn-back-map"),
      btnLesson: document.getElementById("game-btn-lesson"),
      btnCheck: document.getElementById("game-btn-check"),
      stageContainer: document.getElementById("game-stage-container"),
      interactiveArea: document.getElementById("game-interactive-area"),
      ruleBuilderArea: document.getElementById("game-rule-builder-area"),
      evalBanner: document.getElementById("game-eval-banner")
    },
    modals: {
      lesson: document.getElementById("modal-lesson"),
      lessonTitle: document.getElementById("modal-lesson-title"),
      lessonWhat: document.getElementById("modal-lesson-what"),
      lessonHow: document.getElementById("modal-lesson-how"),
      lessonWarning: document.getElementById("modal-lesson-warning"),
      lessonClose: document.getElementById("modal-lesson-close"),
      lessonOk: document.getElementById("modal-lesson-ok"),

      congrats: document.getElementById("modal-congrats"),
      congratsTitle: document.getElementById("modal-congrats-title"),
      congratsMessage: document.getElementById("modal-congrats-message"),
      congratsNext: document.getElementById("modal-congrats-next")
    },
    summary: {
      tableBody: document.getElementById("summary-table-body"),
      btnCopy: document.getElementById("summary-btn-copy"),
      btnBackMap: document.getElementById("summary-btn-back-map")
    },
    certificate: {
      wrapper: document.getElementById("certificate-wrapper"),
      date: document.getElementById("cert-date"),
      code: document.getElementById("cert-code"),
      nameInput: document.getElementById("cert-name-input"),
      btnPrint: document.getElementById("cert-btn-print"),
      btnBackMap: document.getElementById("cert-btn-back-map")
    },
    hiddenRefIframe: document.getElementById("hidden-ref-iframe")
  };

  // Kelompok materi = bab cerita = lencana
  const KELOMPOK = [
    { nama: "Display", bab: "Hutan Display", dari: 1, sampai: 3, ikon: "i-b-display" },
    { nama: "Position", bab: "Jembatan Position", dari: 4, sampai: 5, ikon: "i-b-position" },
    { nama: "Flexbox", bab: "Sungai Flexbox", dari: 6, sampai: 10, ikon: "i-b-flexbox" },
    { nama: "CSS Grid", bab: "Ladang Grid", dari: 11, sampai: 12, ikon: "i-b-grid" },
    { nama: "Gabungan", bab: "Menara Layout", dari: 13, sampai: 13, ikon: "i-b-gabungan" }
  ];

  // Bintang: 1 percobaan = 3 bintang, 2 sampai 3 percobaan = 2 bintang, selebihnya 1 bintang
  function hitungBintang(percobaan) { return percobaan <= 1 ? 3 : (percobaan <= 3 ? 2 : 1); }
  function bintangLevel(stat) { return stat && stat.completed ? (stat.stars || hitungBintang(stat.attempts || 1)) : 0; }
  function kelompokDariLevel(id) { return KELOMPOK.find(k => id >= k.dari && id <= k.sampai); }
  function jumlahSelesaiKelompok(progress, k) {
    let n = 0;
    for (let i = k.dari; i <= k.sampai; i++) if (progress.levelStats[i] && progress.levelStats[i].completed) n++;
    return n;
  }
  function kelompokSelesai(progress, k) { return jumlahSelesaiKelompok(progress, k) === k.sampai - k.dari + 1; }
  function ikonBintang(jumlah, ukuran) {
    let isi = "";
    for (let i = 1; i <= 3; i++) isi += `<svg class="icon star ${i <= jumlah ? "on" : "off"}"><use href="#i-star"/></svg>`;
    return `<span class="stars ${ukuran || ""}" role="img" aria-label="${jumlah} dari 3 bintang">${isi}</span>`;
  }

  // Konfeti singkat saat level selesai (dilewati jika pengguna meminta gerak dikurangi)
  function rayakan() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lapisan = document.createElement("div");
    lapisan.className = "confetti";
    lapisan.setAttribute("aria-hidden", "true");
    const warna = ["#ffc61a", "#ffffff", "#ffd34d", "#cfcfc8"];
    for (let i = 0; i < 36; i++) {
      const p = document.createElement("i");
      p.style.cssText = "left:" + (Math.random() * 100).toFixed(1) + "%; background:" + warna[i % warna.length] +
        "; animation-delay:" + (Math.random() * 0.5).toFixed(2) + "s; animation-duration:" + (1.4 + Math.random() * 1.2).toFixed(2) + "s;";
      lapisan.appendChild(p);
    }
    document.body.appendChild(lapisan);
    setTimeout(function() { lapisan.remove(); }, 3200);
  }

  // Pesan singkat di bawah layar (pengganti alert)
  function toast(pesan) {
    const wilayah = document.getElementById("toast-region");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = pesan;
    wilayah.appendChild(el);
    setTimeout(function() { el.remove(); }, 3200);
  }

  // Cadangan salin teks untuk peramban tanpa navigator.clipboard (misalnya HTTP biasa)
  function salinCadangan(teks) {
    const ta = document.createElement("textarea");
    ta.value = teks;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed; opacity:0;";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    ta.remove();
    return ok;
  }

  function salinTeks(teks, pesanBerhasil) {
    function cadangan() {
      toast(salinCadangan(teks) ? pesanBerhasil : "Penyalinan diblokir peramban. Salin manual dengan Ctrl+C.");
    }
    if (!navigator.clipboard) { cadangan(); return; }
    navigator.clipboard.writeText(teks).then(function() { toast(pesanBerhasil); }).catch(cadangan);
  }

  // =========================================================================
  // 1. Navigasi & Perpindahan Layar
  // =========================================================================
  function showScreen(screenKey) {
    Object.keys(DOM.screens).forEach(function(key) {
      if (DOM.screens[key]) {
        DOM.screens[key].classList.toggle("active", key === screenKey);
      }
    });

    document.querySelectorAll(".nav-link").forEach(function(a) {
      const layar = a.getAttribute("data-screen");
      const aktif = layar === screenKey || (layar === "map" && screenKey === "game");
      if (aktif) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });

    if (screenKey === "map") {
      renderAdventureMap();
    } else if (screenKey === "summary") {
      renderSummaryTable();
    } else if (screenKey === "certificate") {
      prepareCertificate();
    }
  }

  function handleHashRoute() {
    const hash = window.location.hash || "#landing";
    if (hash === "#char-select") {
      showScreen("charSelect");
    } else if (hash === "#map") {
      showScreen("map");
    } else if (hash === "#summary") {
      showScreen("summary");
    } else if (hash === "#certificate") {
      showScreen("certificate");
    } else if (hash.startsWith("#level-")) {
      const lvlId = parseInt(hash.replace("#level-", ""), 10);
      if (!isNaN(lvlId) && lvlId >= 1 && lvlId <= 13) {
        loadLevel(lvlId);
      }
    } else {
      showScreen("landing");
    }
  }

  // =========================================================================
  // 2. Layar Landing Page
  // =========================================================================
  // "Isi materi" dibuat dari data level supaya selalu sama dengan isi game
  function renderMateri() {
    const wadah = document.getElementById("landing-materi");
    if (!wadah) return;
    const kelompok = KELOMPOK;
    wadah.innerHTML = kelompok.map(function(k) {
      const butir = BOKSI_LEVELS.filter(l => l.id >= k.dari && l.id <= k.sampai).map(function(l) {
        const awalan = l.title.split(": ")[0];
        const judul = awalan === k.nama ? l.title.slice(awalan.length + 2) : l.title;
        return `<li><b>${l.id}</b><span>${judul}</span></li>`;
      }).join("");
      const rentang = k.dari === k.sampai ? `Level ${k.dari}` : `Level ${k.dari} sampai ${k.sampai}`;
      return `<article class="materi-card"><header><h3>${k.nama}</h3><span class="chip">${rentang}</span></header><ul>${butir}</ul></article>`;
    }).join("");
  }

  function initLandingPage() {
    DOM.landing.btnStart.addEventListener("click", function() {
      const progress = BoksiEngine.Storage.getProgress();
      if (!progress.selectedSkin) {
        window.location.hash = "#char-select";
      } else {
        window.location.hash = "#map";
      }
    });

    renderMateri();
  }

  // =========================================================================
  // 3. Layar Pemilihan Karakter
  // =========================================================================
  function initCharacterSelection() {
    const progress = BoksiEngine.Storage.getProgress();
    selectedSkin = progress.selectedSkin || "architect";

    function tandai(skin) {
      selectedSkin = skin;
      DOM.charSelect.cards.forEach(function(c) {
        const aktif = c.getAttribute("data-skin") === skin;
        c.classList.toggle("selected", aktif);
        c.setAttribute("aria-pressed", aktif ? "true" : "false");
      });
    }

    DOM.charSelect.cards.forEach(function(card) {
      const skin = card.getAttribute("data-skin");
      card.querySelector(".char-avatar-holder").innerHTML =
        '<span class="char-box boksi">' + BoksiEngine.Avatar.getFaceSvg(skin) + "</span>";
      card.addEventListener("click", function() { tandai(skin); });
    });
    tandai(["classic", "helmet", "glasses"].indexOf(selectedSkin) >= 0 ? selectedSkin : "classic");

    DOM.charSelect.btnConfirm.addEventListener("click", function() {
      BoksiEngine.Storage.saveSelectedSkin(selectedSkin);
      window.location.hash = "#map";
    });
  }

  // =========================================================================
  // 4. Layar Peta Petualangan (Dengan Animasi Langkah Berjalan)
  // =========================================================================
  let walkerLevel = null; // level tempat Boksi berdiri di peta (null = belum ditempatkan)

  function renderAdventureMap() {
    if (!DOM.map.track) return;
    const progress = BoksiEngine.Storage.getProgress();
    const unlocked = progress.unlockedLevel || 1;
    selectedSkin = progress.selectedSkin || "architect";
    const total = BOKSI_LEVELS.length;
    const KOLOM = 5; // jalur berkelok: baris ganjil ke kanan, baris genap ke kiri
    let jumlahSelesai = 0;

    let html = "";
    BOKSI_LEVELS.forEach(function(lvl) {
      const i = lvl.id - 1;
      const baris = Math.floor(i / KOLOM);
      const urutan = i % KOLOM;
      const kolom = baris % 2 === 0 ? urutan + 1 : KOLOM - urutan;
      let arah = "";
      if (lvl.id < total) arah = urutan === KOLOM - 1 ? "down" : (baris % 2 === 0 ? "right" : "left");

      const isDone = !!(progress.levelStats[lvl.id] && progress.levelStats[lvl.id].completed);
      const isOpen = lvl.id <= unlocked;
      if (isDone) jumlahSelesai++;
      const state = isDone ? "completed" : (isOpen ? "unlocked" : "locked");
      const status = isDone ? "selesai" : (isOpen ? "terbuka" : "terkunci");
      const isi = isDone ? '<svg class="icon"><use href="#i-check"/></svg>'
                : (isOpen ? lvl.id : '<svg class="icon"><use href="#i-lock"/></svg>');

      html += `
        <div class="map-cell${isDone ? " done" : ""}" data-dir="${arah}" style="grid-row:${baris + 1}; grid-column:${kolom};">
          <button type="button" class="map-node ${state}" id="map-node-${lvl.id}" data-level="${lvl.id}"
                  ${isOpen ? "" : 'aria-disabled="true"'} aria-label="Level ${lvl.id}: ${lvl.title}, ${status}" title="${lvl.title}">${isi}</button>
          ${isDone ? ikonBintang(bintangLevel(progress.levelStats[lvl.id]), "kecil") : ""}
          ${lvl.id === total ? '<svg class="icon map-flag" aria-hidden="true"><use href="#i-flag"/></svg>' : ""}
        </div>`;
    });

    DOM.map.track.innerHTML = html;
    DOM.map.track.insertAdjacentHTML("beforeend",
      `<div id="map-walker-boksi" class="map-walker-boksi" aria-hidden="true"><span class="char-box boksi">${BoksiEngine.Avatar.getFaceSvg(selectedSkin)}</span></div>`);

    DOM.map.track.querySelectorAll(".map-node").forEach(function(node) {
      node.addEventListener("click", function() {
        const id = parseInt(this.getAttribute("data-level"), 10);
        if (id <= unlocked) window.location.hash = `#level-${id}`;
      });
    });

    // Ringkasan progres dan tombol lanjut
    let bintangDapat = 0;
    BOKSI_LEVELS.forEach(l => { bintangDapat += bintangLevel(progress.levelStats[l.id]); });
    document.getElementById("map-progress-text").textContent = `${jumlahSelesai} dari ${total} level selesai, ${bintangDapat} dari ${total * 3} bintang`;

    const daftarLencana = document.getElementById("map-badges");
    if (daftarLencana) {
      daftarLencana.innerHTML = KELOMPOK.map(function(k) {
        const sel = jumlahSelesaiKelompok(progress, k), n = k.sampai - k.dari + 1, dapat = sel === n;
        return `<li class="badge${dapat ? " earned" : ""}"><span class="badge-icon" aria-hidden="true"><svg class="icon"><use href="#${k.ikon}"/></svg></span>` +
               `<span><strong>${k.nama}</strong><span class="badge-status">${dapat ? "Diraih" : sel + " dari " + n + " level"}</span></span></li>`;
      }).join("");
    }
    const tombol = document.getElementById("map-btn-continue");
    const label = document.getElementById("map-next-label");
    const judul = document.getElementById("map-next-title");
    if (jumlahSelesai === total) {
      label.textContent = "Boksi tiba di Menara Layout";
      judul.textContent = "Sertifikat siap dicetak";
      tombol.querySelector("span").textContent = "Buka sertifikat";
      tombol.onclick = function() { window.location.hash = "#certificate"; };
    } else {
      const lvl = BOKSI_LEVELS.find(l => l.id === unlocked);
      label.textContent = "Bab " + (KELOMPOK.indexOf(kelompokDariLevel(lvl.id)) + 1) + ": " + kelompokDariLevel(lvl.id).bab;
      judul.textContent = `Level ${lvl.id}: ${lvl.title}`;
      tombol.querySelector("span").textContent = `Mulai level ${lvl.id}`;
      tombol.onclick = function() { window.location.hash = `#level-${lvl.id}`; };
    }

    // Boksi berdiri di level aktif. Jika level baru terbuka, Boksi berjalan satu level demi satu level.
    const dari = walkerLevel === null ? unlocked : Math.min(walkerLevel, unlocked);
    letakkanWalker(dari, false);
    if (dari < unlocked) {
      let langkah = dari;
      const jalan = setInterval(function() {
        langkah++;
        letakkanWalker(langkah, true);
        if (langkah >= unlocked) clearInterval(jalan);
      }, 500);
    }
    walkerLevel = unlocked;
  }

  function letakkanWalker(levelId, animasi) {
    const node = document.getElementById(`map-node-${levelId}`);
    const walker = document.getElementById("map-walker-boksi");
    if (!node || !walker) return;
    const t = DOM.map.track.getBoundingClientRect();
    const n = node.getBoundingClientRect();
    walker.style.transition = animasi ? "" : "none";
    walker.style.left = `${n.left - t.left + n.width / 2 - 22}px`;
    walker.style.top = `${n.top - t.top - 40}px`;
    if (!animasi) {
      walker.getBoundingClientRect(); // paksa hitung ulang agar tidak beranimasi
      walker.style.transition = "";
    }
  }

  // =========================================================================
  // 5. Panggung Gameplay & Panel Aturan
  // =========================================================================
  function loadLevel(levelId) {
    currentLevelId = levelId;
    currentLevel = BOKSI_LEVELS.find(l => l.id === levelId);
    if (!currentLevel) return;

    attemptsCount = 0;
    levelStartTime = Date.now();
    startTimer();

    DOM.game.levelBadge.textContent = `Level ${currentLevel.id} dari 13`;
    DOM.game.levelTitle.textContent = currentLevel.title;
    DOM.game.attemptDisplay.textContent = "Percobaan 0";
    DOM.game.evalBanner.className = "eval-status-banner";

    // Tampilkan layar lebih dulu agar panggung punya ukuran nyata saat siluet dihitung
    showScreen("game");
    BoksiEngine.Evaluator.init(DOM.hiddenRefIframe);
    setupStageCharacters(currentLevel);
    buildEditor(currentLevel);
    refreshTargets();
  }

  // Hitung ulang siluet pada lebar panggung saat ini. Iframe acuan harus selebar panggung live.
  function refreshTargets() {
    if (!currentLevel || !DOM.screens.game.classList.contains("active")) return;
    const lebar = DOM.game.interactiveArea.getBoundingClientRect().width;
    BoksiEngine.Evaluator.computeTargetSilhouettes(currentLevel, function(targets) {
      currentTargets = targets;
      renderTargetSilhouettes(targets);
    }, lebar);
  }

  function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    DOM.game.timerDisplay.textContent = "00:00";
    timerInterval = setInterval(function() {
      const elapsed = Math.floor((Date.now() - levelStartTime) / 1000);
      const m = String(Math.floor(elapsed / 60)).padStart(2, "0");
      const s = String(elapsed % 60).padStart(2, "0");
      DOM.game.timerDisplay.textContent = `${m}:${s}`;
    }, 1000);
  }

  function setupStageCharacters(level) {
    const progress = BoksiEngine.Storage.getProgress();
    selectedSkin = progress.selectedSkin || "architect";

    let charsHtml = "";
    level.characters.forEach((c, idx) => {
      const isBoksi = c.isMain;
      const faceSvg = isBoksi 
        ? BoksiEngine.Avatar.getFaceSvg(selectedSkin) 
        : BoksiEngine.Avatar.getFriendFaceSvg();
      const customClass = isBoksi ? "boksi" : `char-${idx + 1}`;

      charsHtml += `
        <div id="${c.id}" class="char-box ${customClass}" style="${c.style || ''}">
          ${faceSvg}
          <span class="char-name">${c.name}</span>
        </div>
      `;
    });

    DOM.game.interactiveArea.className = "stage-interactive-area container";
    DOM.game.interactiveArea.style.cssText = level.container.initialStyle;
    // Tanpa spasi putih antar kubus: spasi akan terender sebagai celah 4px antar elemen inline dan merusak pencocokan dengan siluet
    DOM.game.interactiveArea.innerHTML = charsHtml.replace(/>\s+</g, "><");
  }

  function renderTargetSilhouettes(targets) {
    // Hapus siluet sebelumnya
    DOM.game.interactiveArea.querySelectorAll(".target-silhouette").forEach(s => s.remove());

    targets.forEach(t => {
      // Jika target berstatus display none, tidak perlu gambar kotak siluet
      if (t.display === "none") return;

      const silhouetteEl = document.createElement("div");
      silhouetteEl.className = "target-silhouette";
      silhouetteEl.style.left = `${t.left}px`;
      silhouetteEl.style.top = `${t.top}px`;
      silhouetteEl.style.width = `${t.width}px`;
      silhouetteEl.style.height = `${t.height}px`;
      silhouetteEl.textContent = t.name;
      DOM.game.interactiveArea.appendChild(silhouetteEl);
    });
  }

  // Properti yang dikenali game: gabungan semua properti di data level, ditambah beberapa yang wajar dicoba
  const PROPERTI_BOLEH = (function() {
    const set = new Set(["bottom", "margin", "margin-top", "margin-left", "margin-bottom", "margin-right", "justify-items", "justify-self", "order"]);
    BOKSI_LEVELS.forEach(function(l) {
      l.rulesConfig.forEach(r => r.properties.forEach(p => set.add(p.name)));
      l.solusi.forEach(sl => sl.rules.forEach(r => set.add(r.prop)));
    });
    return set;
  })();

  // Pecah teks CSS menjadi blok { pemilih, deklarasi[] } dan daftar galat sintaks, lengkap dengan nomor baris
  function uraiCss(teks) {
    const bersih = teks.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, " ")); // komentar jadi spasi, baris tetap
    const barisKe = i => bersih.slice(0, i).split("\n").length;
    const blok = [], galat = [];
    const re = /([^{}]+)\{([^{}]*)\}/g;
    let m, terakhir = 0, sisa = "";

    while ((m = re.exec(bersih)) !== null) {
      sisa += bersih.slice(terakhir, m.index);
      terakhir = re.lastIndex;
      const awalBadan = m.index + m[1].length + 1;
      const deklarasi = [];
      let pos = 0;
      m[2].split(";").forEach(function(bagian) {
        const awal = pos;
        pos += bagian.length + 1;
        if (!bagian.trim()) return;
        const noBaris = barisKe(awalBadan + awal + (bagian.length - bagian.trimStart().length));
        const k = bagian.indexOf(":");
        if (k < 0) { galat.push({ baris: noBaris, pesan: 'tanda ":" belum ada.' }); return; }
        deklarasi.push({ prop: bagian.slice(0, k).trim().toLowerCase(), nilai: bagian.slice(k + 1).trim(), baris: noBaris });
      });
      blok.push({ pemilih: m[1].trim(), deklarasi: deklarasi, baris: barisKe(m.index + (m[1].length - m[1].trimStart().length)) });
    }
    sisa += bersih.slice(terakhir);
    if (sisa.trim()) galat.push({ baris: barisKe(terakhir), pesan: "ada teks di luar aturan, atau kurung kurawal belum ditutup." });
    return { blok: blok, galat: galat };
  }

  // Terapkan isi editor ke panggung: reset ke gaya awal level, lalu jalankan tiap aturan berurutan
  function terapkanEditor(tanpaAnimasi) {
    if (!currentLevel || !editorEl) return;
    DOM.game.evalBanner.className = "eval-status-banner";
    const area = DOM.game.interactiveArea;

    // Catat posisi kubus saat ini (termasuk yang sedang bergeser), lalu hentikan animasi lama
    const kubus = Array.from(area.querySelectorAll(".char-box"));
    const sebelum = new Map(kubus.map(el => [el, el.getBoundingClientRect()]));
    kubus.forEach(el => el.getAnimations().forEach(an => an.cancel()));

    area.style.cssText = currentLevel.container.initialStyle;
    currentLevel.characters.forEach(function(c) {
      const el = area.querySelector("#" + c.id);
      if (el) el.style.cssText = c.style || "";
    });

    const hasil = uraiCss(editorEl.value);
    const galat = hasil.galat.slice();
    hasil.blok.forEach(function(b) {
      let target = [];
      try {
        target = [area].concat(Array.from(area.querySelectorAll(b.pemilih)))
          .filter(el => el === area ? area.matches(b.pemilih) : el.classList.contains("char-box"));
      } catch (e) {
        galat.push({ baris: b.baris, pesan: 'selektor "' + b.pemilih + '" tidak valid.' });
        return;
      }
      if (!target.length) galat.push({ baris: b.baris, pesan: 'selektor "' + b.pemilih + '" tidak cocok dengan elemen mana pun.' });

      b.deklarasi.forEach(function(d) {
        if (!PROPERTI_BOLEH.has(d.prop)) { galat.push({ baris: d.baris, pesan: 'properti "' + d.prop + '" tidak tersedia.' }); return; }
        if (d.nilai.indexOf(":") >= 0) { galat.push({ baris: d.baris, pesan: 'tanda ";" belum ada.' }); return; }
        if (!CSS.supports(d.prop, d.nilai)) { galat.push({ baris: d.baris, pesan: 'nilai "' + d.nilai + '" tidak valid untuk ' + d.prop + "." }); return; }
        target.forEach(el => el.style.setProperty(d.prop, d.nilai));
      });
    });

    // Kubus meluncur dari posisi lama ke posisi baru agar perubahan akibat kode terlihat
    if (!tanpaAnimasi && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      kubus.forEach(function(el) {
        const lama = sebelum.get(el), baru = el.getBoundingClientRect();
        if (!lama.width || !baru.width) return;
        const dx = lama.left - baru.left, dy = lama.top - baru.top;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
        el.animate([{ transform: "translate(" + dx + "px, " + dy + "px)" }, { transform: "none" }],
                   { duration: 250, easing: "cubic-bezier(0.4, 0, 0.2, 1)" });
      });
    }

    galat.sort((x, y) => x.baris - y.baris);
    const daftar = document.getElementById("editor-msg");
    daftar.textContent = "";
    galat.slice(0, 3).forEach(function(g) {
      const li = document.createElement("li");
      li.textContent = "Baris " + g.baris + ": " + g.pesan;
      daftar.appendChild(li);
    });
  }

  // Warna sintaks dan nomor baris
  function perbaruiEditor() {
    const v = editorEl.value;
    const aman = v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    document.getElementById("ed-hl").innerHTML = aman.replace(
      /(\/\*[\s\S]*?\*\/)|([^{}]+?)(?=\{)|([a-zA-Z-]+)(\s*:\s*)([^;{}]*)(;?)/g,
      function(_, kom, pem, prop, titik, nilai, kp) {
        if (kom) return '<span class="sx-com">' + kom + "</span>";
        if (pem !== undefined) return '<span class="sx-sel">' + pem + "</span>";
        return '<span class="sx-prop">' + prop + "</span>" + titik + '<span class="sx-val">' + nilai + "</span>" + kp;
      }) + "\n";
    const n = Math.max(8, v.split("\n").length);
    document.getElementById("ed-gutter").textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n");
  }

  function buildEditor(level) {
    // Kerangka awal: satu blok kosong untuk setiap selektor yang dipakai level ini
    const pemilih = [];
    level.rulesConfig.forEach(function(r) {
      const sel = r.targetSelector || ((/\(([^)]+)\)/.exec(r.targetLabel) || [])[1]) || ".container";
      if (pemilih.indexOf(sel) < 0) pemilih.push(sel);
    });
    const awal = pemilih.map(sel => sel + " {\n  \n}").join("\n\n") + "\n";

    DOM.game.ruleBuilderArea.innerHTML = `
      <h3 class="rule-builder-title">Editor CSS</h3>
      <div class="code-editor">
        <div class="ed-tab">style.css</div>
        <div class="ed-frame">
          <div class="ed-gutter" id="ed-gutter" aria-hidden="true"></div>
          <div class="ed-body">
            <pre class="ed-hl" id="ed-hl" aria-hidden="true"></pre>
            <textarea id="css-editor" class="ed-input" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" wrap="off"
                      aria-label="Editor CSS" aria-describedby="editor-msg editor-tip"></textarea>
          </div>
        </div>
      </div>
      <ul id="editor-msg" class="editor-msg" role="status" aria-live="polite"></ul>
      <p id="editor-tip" class="editor-tip">Tab untuk indentasi. Tekan Esc lalu Tab untuk keluar dari editor.</p>`;

    document.getElementById("game-guide-area").innerHTML = `
<details class="panduan"${level.id <= 3 ? " open" : ""}>
        <summary>Panduan menulis CSS</summary>
        <div class="panduan-body">
          <pre class="anatomi"><span class="sx-sel">selektor</span> {
  <span class="sx-prop">properti</span>: <span class="sx-val">nilai</span>;
}</pre>
          <ol class="langkah">
            <li><b>Selektor</b> menunjuk elemen yang diatur. Sudah disiapkan di editor.</li>
            <li><b>Properti</b> adalah sifat yang diubah, <b>nilai</b> adalah pilihannya. Pisahkan dengan titik dua, akhiri dengan titik koma.</li>
            <li>Tulis aturan di antara kurung kurawal. Boksi bergeser setiap kali kodenya benar.</li>
            <li>Bandingkan posisi Boksi dengan siluet. Ubah nilainya sampai keduanya sama.</li>
            <li>Tekan Periksa. Belum paham propertinya? Buka Baca materi.</li>
          </ol>
          <p class="topik">Topik level ini: ${level.title}</p>
        </div>
      </details>`;

    editorEl = document.getElementById("css-editor");
    editorEl.value = awal;
    const kursor = awal.indexOf("{\n  ") + 4;
    editorEl.setSelectionRange(kursor, kursor);

    function sisip(teks) {
      if (!document.execCommand("insertText", false, teks)) { // execCommand menjaga riwayat undo
        editorEl.setRangeText(teks, editorEl.selectionStart, editorEl.selectionEnd, "end");
        editorEl.dispatchEvent(new Event("input"));
      }
    }

    let tabAktif = true;
    editorEl.addEventListener("focus", function() { tabAktif = true; });
    editorEl.addEventListener("keydown", function(e) {
      if (e.key === "Escape") { tabAktif = false; return; }
      if (e.key === "Tab" && tabAktif && !e.shiftKey) { e.preventDefault(); sisip("  "); return; }
      if (e.key === "Enter") {
        e.preventDefault();
        const v = editorEl.value, mulai = editorEl.selectionStart;
        const awalBaris = v.lastIndexOf("\n", mulai - 1) + 1;
        const jorok = /^[ \t]*/.exec(v.slice(awalBaris, mulai))[0];
        sisip("\n" + jorok + (v.charAt(mulai - 1) === "{" ? "  " : ""));
      }
      if (e.key !== "Tab" && e.key !== "Shift") tabAktif = true;
    });
    editorEl.addEventListener("input", function() {
      perbaruiEditor();
      clearTimeout(editorTimer);
      editorTimer = setTimeout(terapkanEditor, 150);
    });
    editorEl.addEventListener("scroll", function() {
      const hl = document.getElementById("ed-hl");
      hl.scrollTop = editorEl.scrollTop;
      hl.scrollLeft = editorEl.scrollLeft;
      document.getElementById("ed-gutter").scrollTop = editorEl.scrollTop;
    });

    perbaruiEditor();
    terapkanEditor(true);
  }

  // =========================================================================
  // 6. Tombol Periksa (Validasi Tanpa Bocoran Jawaban)
  // =========================================================================
  function handleCheckSolution() {
    terapkanEditor(true); // pastikan panggung memakai isi editor terbaru, tanpa animasi agar posisi terukur akurat
    attemptsCount++;
    DOM.game.attemptDisplay.textContent = `Percobaan ${attemptsCount}`;

    const isMatch = BoksiEngine.Evaluator.checkMatch(DOM.game.interactiveArea, currentTargets);

    if (isMatch) {
      // Sukses
      DOM.game.evalBanner.className = "eval-status-banner match";
      DOM.game.evalBanner.innerHTML = '<svg class="icon"><use href="#i-check"/></svg><span>Sesuai</span>';
      
      const timeSpent = Math.floor((Date.now() - levelStartTime) / 1000);
      const grup = kelompokDariLevel(currentLevelId);
      const grupSudahSelesai = kelompokSelesai(BoksiEngine.Storage.getProgress(), grup);
      const bintang = hitungBintang(attemptsCount);
      BoksiEngine.Storage.saveLevelSuccess(currentLevelId, {
        attempts: attemptsCount,
        timeSeconds: timeSpent,
        stars: bintang
      });
      const lencanaBaru = !grupSudahSelesai && kelompokSelesai(BoksiEngine.Storage.getProgress(), grup) ? grup : null;

      setTimeout(function() {
        openCongratsModal(timeSpent, bintang, lencanaBaru);
      }, 700);
    } else {
      // Belum Sesuai
      DOM.game.evalBanner.className = "eval-status-banner not-match";
      DOM.game.evalBanner.innerHTML = '<svg class="icon"><use href="#i-x"/></svg><span>Belum sesuai</span>';
    }
  }

  function openCongratsModal(timeSpent, bintang, lencanaBaru) {
    if (timerInterval) clearInterval(timerInterval);

    DOM.modals.congratsTitle.textContent = currentLevelId === 13 ? "Boksi tiba di Menara Layout" : `Level ${currentLevelId} selesai`;
    DOM.modals.congratsMessage.textContent = `Waktu ${timeSpent} detik, ${attemptsCount} percobaan.`;
    document.getElementById("modal-congrats-boksi").innerHTML = `<span class="char-box boksi">${BoksiEngine.Avatar.getFaceSvg(selectedSkin)}</span>`;
    document.getElementById("modal-congrats-stars").innerHTML = ikonBintang(bintang, "besar");
    const catatan = document.getElementById("modal-congrats-badge");
    catatan.textContent = lencanaBaru ? `Lencana ${lencanaBaru.nama} diraih. ${lencanaBaru.bab} selesai.` : "";
    catatan.hidden = !lencanaBaru;

    if (currentLevelId < 13) {
      DOM.modals.congratsNext.textContent = "Kembali ke peta";
      DOM.modals.congratsNext.onclick = function() {
        DOM.modals.congrats.classList.remove("open");
        window.location.hash = "#map";
      };
    } else {
      DOM.modals.congratsNext.textContent = "Buka sertifikat";
      DOM.modals.congratsNext.onclick = function() {
        DOM.modals.congrats.classList.remove("open");
        window.location.hash = "#certificate";
      };
    }

    DOM.modals.congrats.classList.add("open");
    DOM.modals.congratsNext.focus();
    rayakan();
  }

  // =========================================================================
  // 7. Modal Baca Materi (Apa ini?, Cara kerja, Awas, mirip!)
  // =========================================================================
  function openLessonModal() {
    if (!currentLevel || !currentLevel.miniLesson) return;

    DOM.modals.lessonTitle.textContent = currentLevel.title;
    DOM.modals.lessonWhat.textContent = currentLevel.miniLesson.what;
    DOM.modals.lessonHow.textContent = currentLevel.miniLesson.how;
    DOM.modals.lessonWarning.textContent = currentLevel.miniLesson.warning;

    DOM.modals.lesson.classList.add("open");
    DOM.modals.lessonOk.focus();
  }

  // =========================================================================
  // 8. Layar Ringkasan Riset & Salin Teks
  // =========================================================================
  function renderSummaryTable() {
    const progress = BoksiEngine.Storage.getProgress();
    let rowsHtml = "";

    BOKSI_LEVELS.forEach(lvl => {
      const stats = progress.levelStats[lvl.id];
      const isDone = stats && stats.completed;

      rowsHtml += `
        <tr>
          <td data-label="Level"><strong>${lvl.id}</strong></td>
          <td data-label="Topik">${lvl.title}</td>
          <td data-label="Sintaks"><code>${lvl.syntax}</code></td>
          <td data-label="Status">${isDone ? '<span class="status-done">Selesai</span>' : '<span class="muted">Belum</span>'}</td>
          <td data-label="Bintang">${isDone ? ikonBintang(bintangLevel(stats), "kecil") : "-"}</td>
          <td data-label="Waktu" class="num">${stats ? stats.timeSeconds + " detik" : "-"}</td>
          <td data-label="Percobaan" class="num">${stats ? stats.attempts + "x" : "-"}</td>
        </tr>
      `;
    });

    DOM.summary.tableBody.innerHTML = rowsHtml;
  }

  function copySummaryPlainText() {
    const progress = BoksiEngine.Storage.getProgress();
    let text = "=== DATA RISET PEMBELAJARAN BOKSI CSS LAYOUT ===\n";
    text += `Tanggal: ${new Date().toLocaleDateString('id-ID')}\n`;
    text += `Level Terbuka: ${progress.unlockedLevel} / 13\n\n`;
    text += "Level | Materi | Status | Waktu | Percobaan\n";
    text += "------------------------------------------------\n";

    BOKSI_LEVELS.forEach(lvl => {
      const stats = progress.levelStats[lvl.id];
      const status = stats && stats.completed ? "Selesai" : "Belum";
      const time = stats ? stats.timeSeconds + "s" : "-";
      const att = stats ? stats.attempts + "x" : "-";
      text += `Lvl ${lvl.id} | ${lvl.title} | ${status} | ${time} | ${att}\n`;
    });

    salinTeks(text, "Ringkasan disalin.");
  }

  // =========================================================================
  // 9. Sertifikat Kelulusan Cetak (Printable Certificate)
  // =========================================================================
  function prepareCertificate() {
    DOM.certificate.date.textContent = new Date().toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
    DOM.certificate.code.textContent = `BOKSI-VERIFIED-${Math.floor(100000 + Math.random() * 900000)}`;

    document.getElementById("cert-zones").innerHTML =
      BOKSI_LEVELS.map(l => `<li>${l.id}. ${l.title}</li>`).join("");

    DOM.certificate.btnPrint.onclick = function() {
      window.print();
    };
    DOM.certificate.btnBackMap.onclick = function() {
      window.location.hash = "#map";
    };
  }

  // =========================================================================
  // 10. Inisialisasi Event Listener Global & Tema
  // =========================================================================
  function initEvents() {
    initLandingPage();
    initCharacterSelection();

    // Kontrol Game
    DOM.game.btnBackMap.addEventListener("click", () => { window.location.hash = "#map"; });
    DOM.game.btnLesson.addEventListener("click", openLessonModal);
    DOM.game.btnCheck.addEventListener("click", handleCheckSolution);

    // Modal Lesson
    DOM.modals.lessonClose.addEventListener("click", () => { DOM.modals.lesson.classList.remove("open"); });
    DOM.modals.lessonOk.addEventListener("click", () => { DOM.modals.lesson.classList.remove("open"); });

    // Ringkasan
    DOM.summary.btnCopy.addEventListener("click", copySummaryPlainText);
    DOM.summary.btnBackMap.addEventListener("click", () => { window.location.hash = "#map"; });
    DOM.map.btnSummary.addEventListener("click", () => { window.location.hash = "#summary"; });
    // Menu hamburger: pengaturan, tema, reset progres
    const menuBtn = document.getElementById("menu-btn");
    const menuPanel = document.getElementById("menu-panel");
    function tutupMenu(kembalikanFokus) {
      menuPanel.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "Buka menu");
      if (kembalikanFokus) menuBtn.focus();
    }
    menuBtn.addEventListener("click", function() {
      const buka = !menuPanel.classList.contains("open");
      menuPanel.classList.toggle("open", buka);
      menuBtn.setAttribute("aria-expanded", buka ? "true" : "false");
      menuBtn.setAttribute("aria-label", buka ? "Tutup menu" : "Buka menu");
    });
    document.addEventListener("click", function(e) {
      if (!menuPanel.classList.contains("open")) return;
      const didalamMenu = menuPanel.contains(e.target) || menuBtn.contains(e.target);
      if (!didalamMenu || e.target.closest("a.menu-item")) tutupMenu(false);
    });
    document.addEventListener("keydown", function(e) {
      if (e.key === "Escape" && menuPanel.classList.contains("open")) tutupMenu(true);
    });

    document.getElementById("btn-reset-progress").addEventListener("click", function() {
      tutupMenu(false);
      if (confirm("Hapus semua progres di perangkat ini? Waktu dan percobaan tiap level ikut terhapus.")) {
        BoksiEngine.Storage.resetProgress();
        walkerLevel = null;
        toast("Progres dihapus.");
        const sudahDiPeta = DOM.screens.map.classList.contains("active");
        window.location.hash = "#map";
        if (sudahDiPeta) renderAdventureMap();
      }
    });

    // Tema terang / gelap. Kelas dipasang di <html>; tema awal dipasang skrip kecil di <head>.
    function setTema(gelap) {
      document.documentElement.classList.toggle("theme-dark", gelap);
      DOM.nav.btnThemeToggle.setAttribute("aria-checked", gelap ? "true" : "false");
      try { localStorage.setItem("codebrick_theme", gelap ? "dark" : "light"); } catch (e) {}
    }
    DOM.nav.btnThemeToggle.addEventListener("click", () => setTema(!document.documentElement.classList.contains("theme-dark")));
    DOM.nav.btnThemeToggle.setAttribute("aria-checked", document.documentElement.classList.contains("theme-dark") ? "true" : "false");

    // Logo di header memakai wajah Boksi
    DOM.nav.brandLogo.innerHTML = BoksiEngine.Avatar.getFaceSvg("classic");

    // Escape atau klik latar menutup dialog
    document.addEventListener("keydown", function(e) {
      if (e.key === "Escape") document.querySelectorAll(".modal-backdrop.open").forEach(m => m.classList.remove("open"));
    });
    DOM.modals.lesson.addEventListener("click", function(e) {
      if (e.target === DOM.modals.lesson) DOM.modals.lesson.classList.remove("open");
    });

    // Hitung ulang siluet dan posisi Boksi saat ukuran jendela berubah
    let timerUkuran = null;
    window.addEventListener("resize", function() {
      clearTimeout(timerUkuran);
      timerUkuran = setTimeout(function() {
        if (walkerLevel && DOM.screens.map.classList.contains("active")) letakkanWalker(walkerLevel, false);
        refreshTargets();
      }, 150);
    });
  }

  // Inisialisasi saat dokumen siap
  document.addEventListener("DOMContentLoaded", function() {
    initEvents();
    window.addEventListener("hashchange", handleHashRoute);
    handleHashRoute();
  });

})(typeof window !== "undefined" ? window : globalThis);
