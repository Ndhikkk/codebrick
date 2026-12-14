/**
 * Boksi - Mesin Inti Permainan (engine.js)
 * Mengelola:
 * 1. Penyimpanan Progres Aman (localStorage + fallback in-memory)
 * 2. Generator & Parser Kode Simpan (Save Code) untuk transfer progres
 * 3. Rendering Panggung Blueprint & Siluet Target
 * 4. Hidden Reference Iframe untuk evaluasi geometri objektif
 * 5. Evaluator getBoundingClientRect (toleransi 1px) + visibility & display
 * 6. Generator Sertifikat dengan kode verifikasi unik
 * 
 * Ditulis bersih & sederhana untuk persiapan sidang skripsi Pendidikan Informatika.
 */

(function(window) {
  "use strict";

  const STORAGE_KEY = "boksi_css_layout_progress_v2";

  // Cadangan memori lokal jika localStorage diblokir peramban
  let memoryStorage = {
    unlockedLevel: 1,
    selectedSkin: "architect",
    levelStats: {}
  };

  // =========================================================================
  // 1. StorageManager: Pengelola Progres & Kode Simpan (Save Code)
  // =========================================================================
  const StorageManager = {
    getProgress: function() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            unlockedLevel: parsed.unlockedLevel || 1,
            selectedSkin: parsed.selectedSkin || "architect",
            levelStats: parsed.levelStats || {}
          };
        }
      } catch (e) {
        console.warn("StorageManager: localStorage tidak tersedia, beralih ke memori.", e);
      }
      return memoryStorage;
    },

    saveLevelSuccess: function(levelId, stats) {
      const current = this.getProgress();
      const existing = current.levelStats[levelId] || { attempts: 0, timeSeconds: 0 };

      current.levelStats[levelId] = {
        completed: true,
        timeSeconds: stats.timeSeconds || existing.timeSeconds || 0,
        attempts: (existing.attempts || 0) + (stats.attempts || 1),
        stars: Math.max(existing.stars || 0, stats.stars || 0),
        completedAt: new Date().toISOString()
      };

      // Buka level berikutnya hingga maksimal level 13
      if (levelId >= current.unlockedLevel && levelId < 13) {
        current.unlockedLevel = levelId + 1;
      }

      memoryStorage = current;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
      } catch (e) {
        console.warn("StorageManager: Gagal menyimpan progres.", e);
      }
      return current;
    },

    saveSelectedSkin: function(skinId) {
      const current = this.getProgress();
      current.selectedSkin = skinId;
      memoryStorage = current;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
      } catch (e) {}
    },

    resetProgress: function() {
      memoryStorage = {
        unlockedLevel: 1,
        selectedSkin: "architect",
        levelStats: {}
      };
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (e) {}
      return memoryStorage;
    },

    /**
     * Menghasilkan teks ringkas Kode Simpan untuk dipindahkan antar perangkat
     */
    generateSaveCode: function() {
      const progress = this.getProgress();
      const payload = {
        u: progress.unlockedLevel,
        s: progress.selectedSkin,
        l: Object.keys(progress.levelStats).map(id => [parseInt(id, 10), progress.levelStats[id].attempts, progress.levelStats[id].timeSeconds])
      };
      try {
        const jsonStr = JSON.stringify(payload);
        // Base64 encoding aman untuk string pendek
        const b64 = btoa(unescape(encodeURIComponent(jsonStr)));
        return `BOKSI-${b64}`;
      } catch (e) {
        return `BOKSI-L${progress.unlockedLevel}`;
      }
    },

    /**
     * Memulihkan data progres dari teks Kode Simpan
     */
    restoreFromSaveCode: function(codeStr) {
      if (!codeStr || !codeStr.startsWith("BOKSI-")) {
        return { success: false, message: "Format kode simpan tidak valid." };
      }

      try {
        const b64 = codeStr.replace("BOKSI-", "").trim();
        const jsonStr = decodeURIComponent(escape(atob(b64)));
        const data = JSON.parse(jsonStr);

        const restored = {
          unlockedLevel: Math.min(13, Math.max(1, data.u || 1)),
          selectedSkin: data.s || "architect",
          levelStats: {}
        };

        if (Array.isArray(data.l)) {
          data.l.forEach(item => {
            restored.levelStats[item[0]] = {
              completed: true,
              attempts: item[1] || 1,
              timeSeconds: item[2] || 0
            };
          });
        }

        memoryStorage = restored;
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(restored));
        return { success: true, progress: restored };
      } catch (e) {
        return { success: false, message: "Kode simpan rusak atau tidak dapat dibaca." };
      }
    }
  };

  // =========================================================================
  // 2. Evaluator: Pengujian Geometri Presisi getBoundingClientRect
  // =========================================================================
  const Evaluator = {
    refIframe: null,

    init: function(hiddenIframeElement) {
      this.refIframe = hiddenIframeElement;
      if (this.refIframe) {
        this.refIframe.setAttribute("sandbox", "allow-same-origin");
      }
    },

    /**
     * Merender solusi acuan di hidden iframe lalu mengambil data koordinat siluet
     */
    /**
     * Pasang sekumpulan aturan ({prop, value}) ke panggung. Keadaan awal level dipulihkan lebih dulu,
     * lalu tiap properti dipasang pada elemen yang dipilih selektor aturannya (.container, #char-1, .char-box).
     */
    applyRules: function(areaEl, level, rules) {
      areaEl.style.cssText = level.container.initialStyle;
      level.characters.forEach(function(c) {
        const el = areaEl.querySelector("#" + c.id);
        if (el) el.style.cssText = c.style || "";
      });
      rules.forEach(function(r) {
        const rc = level.rulesConfig.find(x => x.properties.some(p => p.name === r.prop)) || level.rulesConfig[0];
        const sel = rc.targetSelector || ".container";
        [areaEl].concat(Array.from(areaEl.querySelectorAll(sel)))
          .filter(el => el === areaEl ? areaEl.matches(sel) : el.classList.contains("char-box"))
          .forEach(el => el.style.setProperty(r.prop, r.value));
      });
    },

    computeTargetSilhouettes: function(level, callback, stageWidth) {
      if (!this.refIframe) return;

      // Iframe acuan harus selebar panggung live, supaya posisi (center, kanan, grid) sama
      this.refIframe.style.width = (stageWidth || 1000) + "px";

      const doc = this.refIframe.contentDocument || (this.refIframe.contentWindow && this.refIframe.contentWindow.document);
      if (!doc) return;

      // Acuan = keadaan awal level + solusi, dipasang dengan mekanisme selektor yang sama seperti editor
      let charsHtml = "";
      level.characters.forEach(c => {
        // Struktur isi sama dengan kubus di panggung (ikon + nama), karena garis dasar inline-flex mengikuti isi pertamanya
        charsHtml += `<div id="${c.id}" class="char-box" style="${c.style || ""}"><svg class="char-face" viewBox="0 0 40 40"></svg><span class="char-name">${c.name}</span></div>`;
      });

      const fullHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { width: 100%; font-family: sans-serif; }
            /* Meniru .stage-interactive-area dan .char-box milik panggung live */
            .container { position: relative; border: 1px solid transparent; min-height: 240px; padding: 16px; }
            .char-box { overflow: hidden; display: inline-flex; flex-direction: column; align-items: center; justify-content: center; width: 70px; height: 70px; border: 2px solid transparent; position: relative; }
            .char-box { font-size: 16px; font-weight: 700; line-height: 1.1; }
            .char-face { width: 34px; height: 34px; }
          </style>
        </head>
        <body>
          <div class="container" id="ref-container">${charsHtml}</div>
        </body>
        </html>
      `;

      doc.open();
      doc.write(fullHtml);
      doc.close();

      // Tunggu layout engine selesai merender
      setTimeout(() => {
        const containerEl = doc.getElementById("ref-container");
        if (!containerEl) return;
        BoksiEngine.Evaluator.applyRules(containerEl, level, level.solusi[0].rules);
        const containerRect = containerEl.getBoundingClientRect();

        const targets = [];
        level.characters.forEach(c => {
          const charEl = doc.getElementById(c.id);
          if (charEl) {
            const rect = charEl.getBoundingClientRect();
            const computed = doc.defaultView.getComputedStyle(charEl);
            targets.push({
              id: c.id,
              name: c.name,
              // Posisi relatif terhadap kontainer panggung
              left: Math.round(rect.left - containerRect.left),
              top: Math.round(rect.top - containerRect.top),
              width: Math.round(rect.width),
              height: Math.round(rect.height),
              display: computed.display,
              visibility: computed.visibility
            });
          }
        });

        if (callback) callback(targets);
      }, 50);
    },

    /**
     * Membandingkan panggung live siswa terhadap data acuan siluet target
     * Toleransi pergeseran: 1 piksel
     */
    checkMatch: function(liveContainerEl, targetSilhouettes) {
      if (!liveContainerEl || !targetSilhouettes || targetSilhouettes.length === 0) {
        return false;
      }

      const containerRect = liveContainerEl.getBoundingClientRect();

      for (let i = 0; i < targetSilhouettes.length; i++) {
        const target = targetSilhouettes[i];
        const liveCharEl = liveContainerEl.querySelector(`#${target.id}`);

        if (!liveCharEl) {
          // Jika elemen dihilangkan dari DOM, cocok hanya jika target display: none
          if (target.display !== "none") return false;
          continue;
        }

        const computed = window.getComputedStyle(liveCharEl);

        // 1. Periksa kesesuaian display & visibility
        if (target.display === "none") {
          if (computed.display !== "none") return false;
          continue; // Jika sama-sama none, lewati pengecekan koordinat fisik
        }

        if (computed.display !== target.display) return false;
        if (computed.visibility !== target.visibility) return false;

        // 2. Periksa koordinat dan dimensi fisik (toleransi 1px)
        const liveRect = liveCharEl.getBoundingClientRect();
        const liveLeft = Math.round(liveRect.left - containerRect.left);
        const liveTop = Math.round(liveRect.top - containerRect.top);
        const liveWidth = Math.round(liveRect.width);
        const liveHeight = Math.round(liveRect.height);

        const diffX = Math.abs(liveLeft - target.left);
        const diffY = Math.abs(liveTop - target.top);
        const diffW = Math.abs(liveWidth - target.width);
        const diffH = Math.abs(liveHeight - target.height);

        // Toleransi perbedaan maksimal 1px
        if (diffX > 1 || diffY > 1 || diffW > 1 || diffH > 1) {
          return false;
        }
      }

      return true;
    }
  };

  // =========================================================================
  // 3. Avatar: Generator Karakter SVG Bersih (3 Skin Boksi)
  // =========================================================================
  const Avatar = {
    /**
     * Menghasilkan SVG wajah karakter Boksi sesuai skin yang dipilih
     */
    getFaceSvg: function(skinId) {
      if (skinId === "helmet") {
        // Skin: Boksi Helm Proyek
        return `
          <svg class="char-face" viewBox="0 0 40 40">
            <!-- Helm Proyek Oranye -->
            <path d="M6 18 Q20 4 34 18 Z" fill="#f97316" stroke="#c2410c" stroke-width="1.5"/>
            <rect x="4" y="17" width="32" height="3" rx="1.5" fill="#ea580c"/>
            <!-- Mata Ramah -->
            <circle cx="14" cy="24" r="2.5" fill="#713f12"/>
            <circle cx="26" cy="24" r="2.5" fill="#713f12"/>
            <!-- Senyum -->
            <path d="M16 29 Q20 33 24 29" stroke="#713f12" stroke-width="2" fill="none" stroke-linecap="round"/>
          </svg>
        `;
      } else if (skinId === "glasses") {
        // Skin: Boksi Kacamata Arsitek
        return `
          <svg class="char-face" viewBox="0 0 40 40">
            <!-- Kacamata Bingkai Bulat Arsitek -->
            <circle cx="14" cy="18" r="5" stroke="#1e293b" stroke-width="2" fill="rgba(255,255,255,0.4)"/>
            <circle cx="26" cy="18" r="5" stroke="#1e293b" stroke-width="2" fill="rgba(255,255,255,0.4)"/>
            <line x1="19" y1="18" x2="21" y2="18" stroke="#1e293b" stroke-width="2"/>
            <circle cx="14" cy="18" r="2" fill="#713f12"/>
            <circle cx="26" cy="18" r="2" fill="#713f12"/>
            <!-- Senyum Tenang -->
            <path d="M16 27 Q20 30 24 27" stroke="#713f12" stroke-width="2" fill="none" stroke-linecap="round"/>
          </svg>
        `;
      } else {
        // Skin: Boksi Klasik (Default)
        return `
          <svg class="char-face" viewBox="0 0 40 40">
            <!-- Mata Kubus Lucu -->
            <rect x="11" y="14" width="5" height="7" rx="2" fill="#713f12"/>
            <rect x="24" y="14" width="5" height="7" rx="2" fill="#713f12"/>
            <!-- Rona Pipi Merah Muda -->
            <circle cx="8" cy="23" r="2.5" fill="#f43f5e" opacity="0.5"/>
            <circle cx="32" cy="23" r="2.5" fill="#f43f5e" opacity="0.5"/>
            <!-- Senyum Ceria -->
            <path d="M15 25 Q20 31 25 25" stroke="#713f12" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          </svg>
        `;
      }
    },

    getFriendFaceSvg: function() {
      return `
        <svg class="char-face" viewBox="0 0 40 40">
          <circle cx="14" cy="18" r="2.5" fill="#0f172a"/>
          <circle cx="26" cy="18" r="2.5" fill="#0f172a"/>
          <path d="M16 26 Q20 29 24 26" stroke="#0f172a" stroke-width="2" fill="none" stroke-linecap="round"/>
        </svg>
      `;
    }
  };

  // Ekspor Modul ke window / globalThis
  const engineExport = {
    Storage: StorageManager,
    Evaluator: Evaluator,
    Avatar: Avatar
  };

  if (typeof window !== "undefined") {
    window.BoksiEngine = engineExport;
  }
  if (typeof globalThis !== "undefined") {
    globalThis.BoksiEngine = engineExport;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = engineExport;
  }

})(typeof window !== "undefined" ? window : globalThis);
