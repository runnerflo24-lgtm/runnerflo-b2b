/**
 * Runnerflo Universal Inline WYSIWYG Engine (Webflow & Odoo Style)
 * Automatically enables direct visual editing on any template.
 * Includes Image/Logo replacement via R2 and Cloud Publishing to R2 & D1.
 */
(function() {
  'use strict';

  // Do not load on thumbnail preview iframes (< 500px width)
  if (window.self !== window.top && window.innerWidth < 500) {
    return;
  }

  // Load the contextual color picker used by the standalone template editor.
  if (!document.getElementById('__rf_color_composition_loader__')) {
    var runtimeSrc = document.currentScript && document.currentScript.src;
    if (runtimeSrc) {
      var paletteScript = document.createElement('script');
      paletteScript.id = '__rf_color_composition_loader__';
      paletteScript.src = new URL('color-compositions.js?v=layout-10-v1', runtimeSrc).href;
      document.head.appendChild(paletteScript);
    }
  }

  // Inject Google Fonts
  if (!document.getElementById('rf-google-fonts')) {
    var gf = document.createElement('link');
    gf.id = 'rf-google-fonts';
    gf.rel = 'stylesheet';
    gf.href = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&family=Merriweather:wght@400;700&family=Montserrat:wght@400;600;800&family=Oswald:wght@500;700&family=Outfit:wght@400;600;800&family=Playfair+Display:wght@500;700;900&family=Plus+Jakarta+Sans:wght@500;700;800&family=Poppins:wght@400;500;600;700;800&family=Roboto:wght@400;500;700&family=Space+Grotesk:wght@500;700&family=Bebas+Neue&display=swap';
    document.head.appendChild(gf);
  }

  // Inject CSS styles
  if (!document.getElementById('rf-wysiwyg-styles')) {
    var style = document.createElement('style');
    style.id = 'rf-wysiwyg-styles';
    style.textContent = `
      .rf-editable-hover {
        outline: 2px dashed #6366f1 !important;
        outline-offset: 3px !important;
        cursor: text !important;
      }
      .rf-editable-active {
        outline: 2px solid #4f46e5 !important;
        outline-offset: 3px !important;
        box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.25) !important;
        caret-color: #4f46e5 !important;
      }
      .rf-clean-preview .rf-editable-hover,
      .rf-clean-preview .rf-editable-active {
        outline: none !important;
        box-shadow: none !important;
      }

      #rf-wysiwyg-bar {
        position: fixed;
        z-index: 2147483647;
        background: #0f172a;
        color: #f8fafc;
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 12px;
        box-shadow: 0 20px 40px -8px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(99, 102, 241, 0.3);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 12px;
        line-height: 1.4;
        padding: 6px 10px;
        display: none;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        user-select: none;
        max-width: 95vw;
        backdrop-filter: blur(12px);
      }
      #rf-wysiwyg-bar.active { display: flex; }
      #rf-wysiwyg-bar * { box-sizing: border-box; }
      .rf-bar-drag-handle {
        cursor: grab;
        padding: 3px 6px;
        color: #64748b;
        display: flex;
        align-items: center;
        border-radius: 4px;
      }
      .rf-bar-drag-handle:hover { color: #cbd5e1; background: #1e293b; }
      .rf-bar-tag {
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        color: #818cf8;
        background: rgba(99, 102, 241, 0.15);
        padding: 2px 6px;
        border-radius: 4px;
        letter-spacing: 0.5px;
      }
      .rf-bar-sep {
        width: 1px;
        height: 20px;
        background: #334155;
        margin: 0 2px;
      }
      .rf-bar-select {
        background: #1e293b;
        color: #f8fafc;
        border: 1px solid #334155;
        border-radius: 6px;
        padding: 4px 6px;
        font-size: 11.5px;
        cursor: pointer;
        outline: none;
      }
      .rf-bar-select:focus { border-color: #6366f1; }
      .rf-bar-btn {
        background: #1e293b;
        color: #cbd5e1;
        border: 1px solid #334155;
        border-radius: 6px;
        padding: 4px 7px;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 26px;
        height: 26px;
        transition: all 0.12s ease;
      }
      .rf-bar-btn:hover {
        background: #334155;
        color: #fff;
        border-color: #64748b;
      }
      .rf-bar-btn.active {
        background: #4f46e5;
        color: #fff;
        border-color: #6366f1;
      }
      .rf-bar-btn-img {
        background: #064e3b;
        color: #a7f3d0;
        border-color: #059669;
      }
      .rf-bar-btn-img:hover {
        background: #047857;
        color: #fff;
      }
      .rf-color-wrap {
        display: flex;
        align-items: center;
        gap: 4px;
        background: #1e293b;
        border: 1px solid #334155;
        border-radius: 6px;
        padding: 2px 5px;
        cursor: pointer;
      }
      .rf-color-wrap input[type="color"] {
        appearance: none;
        -webkit-appearance: none;
        border: none;
        width: 18px;
        height: 18px;
        border-radius: 4px;
        cursor: pointer;
        background: none;
        padding: 0;
      }
      .rf-color-wrap input[type="color"]::-webkit-color-swatch-wrapper { padding: 0; }
      .rf-color-wrap input[type="color"]::-webkit-color-swatch {
        border: 1px solid rgba(255,255,255,0.2);
        border-radius: 3px;
      }
      .rf-color-label { font-size: 10px; color: #94a3b8; font-weight: 600; }
      .rf-shift-group {
        display: flex;
        align-items: center;
        gap: 2px;
        background: #1e293b;
        border-radius: 6px;
        padding: 2px;
      }
      .rf-shift-btn {
        background: transparent;
        border: none;
        color: #94a3b8;
        font-size: 11px;
        cursor: pointer;
        padding: 2px 5px;
        border-radius: 4px;
      }
      .rf-shift-btn:hover { background: #334155; color: #fff; }

      #rf-dock {
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 2147483646;
        background: rgba(15, 23, 42, 0.94);
        backdrop-filter: blur(14px);
        color: #f8fafc;
        border: 1px solid rgba(99, 102, 241, 0.4);
        border-radius: 30px;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        padding: 6px 14px;
        display: flex;
        align-items: center;
        gap: 8px;
        user-select: none;
        font-size: 12px;
      }
      #rf-dock .rf-dock-badge {
        display: flex;
        align-items: center;
        gap: 6px;
        font-weight: 600;
        color: #818cf8;
        margin-right: 4px;
      }
      #rf-dock .rf-dock-badge i {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #22c55e;
        display: inline-block;
        box-shadow: 0 0 8px #22c55e;
      }
      #rf-dock button {
        background: #1e293b;
        color: #cbd5e1;
        border: 1px solid #334155;
        border-radius: 20px;
        padding: 5px 12px;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        transition: all 0.15s ease;
      }
      #rf-dock button:hover {
        background: #334155;
        color: #fff;
        border-color: #64748b;
      }
      #rf-dock button.rf-btn-cloud {
        background: linear-gradient(135deg, #059669, #10b981);
        color: #fff;
        border-color: transparent;
        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.35);
      }
      #rf-dock button.rf-btn-cloud:hover {
        background: linear-gradient(135deg, #047857, #059669);
      }
      #rf-dock button.rf-btn-save {
        background: linear-gradient(135deg, #4f46e5, #6366f1);
        color: #fff;
        border-color: transparent;
        box-shadow: 0 4px 12px rgba(99, 102, 241, 0.35);
      }
      #rf-dock button.rf-btn-save:hover {
        background: linear-gradient(135deg, #4338ca, #4f46e5);
      }

      /* Cloud Modal */
      #rf-cloud-modal {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        background: rgba(0, 0, 0, 0.75);
        backdrop-filter: blur(8px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 20px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      #rf-cloud-modal.active { display: flex; }
      .rf-modal-card {
        background: #0f172a;
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 16px;
        padding: 24px;
        width: 100%;
        max-width: 480px;
        color: #f8fafc;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(99, 102, 241, 0.3);
      }
      .rf-modal-card h3 { margin: 0 0 8px; font-size: 18px; font-weight: 700; color: #fff; }
      .rf-modal-card p { margin: 0 0 16px; font-size: 12px; color: #94a3b8; line-height: 1.5; }
      .rf-modal-field { margin-bottom: 14px; }
      .rf-modal-field label { display: block; font-size: 11px; font-weight: 600; color: #cbd5e1; margin-bottom: 5px; text-transform: uppercase; letter-spacing: 0.5px; }
      .rf-modal-field input { width: 100%; background: #1e293b; border: 1px solid #334155; border-radius: 8px; padding: 8px 12px; color: #f8fafc; font-size: 13px; outline: none; box-sizing: border-box; }
      .rf-modal-field input:focus { border-color: #6366f1; }
      .rf-modal-actions { display: flex; align-items: center; justify-content: flex-end; gap: 10px; margin-top: 20px; }
      .rf-modal-btn { padding: 8px 16px; border-radius: 8px; font-size: 12.5px; font-weight: 600; cursor: pointer; border: none; }
      .rf-modal-btn-cancel { background: #1e293b; color: #cbd5e1; }
      .rf-modal-btn-cancel:hover { background: #334155; }
      .rf-modal-btn-submit { background: linear-gradient(135deg, #059669, #10b981); color: #fff; }
    `;
    document.head.appendChild(style);
  }

  // Inject DOM elements if not already present
  if (!document.getElementById('rf-wysiwyg-bar')) {
    var bar = document.createElement('div');
    bar.id = 'rf-wysiwyg-bar';
    bar.innerHTML = `
      <div class="rf-bar-drag-handle" title="Geser toolbar">⠿</div>
      <div class="rf-bar-tag" id="rf-bar-tagname">TEXT</div>
      <div class="rf-bar-sep"></div>
      <button class="rf-bar-btn rf-bar-btn-img" id="rf-btn-img-replace" title="Ganti Gambar / Logo dari File">
        <span>🖼️ Ganti Logo/Gambar</span>
      </button>
      <input type="file" id="rf-img-file-input" accept="image/*" style="display:none;" />
      <select class="rf-bar-select" id="rf-font-family" title="Jenis Font">
        <option value="">Font Asli (Default)</option>
        <option value="'Inter', sans-serif">Inter</option>
        <option value="'Poppins', sans-serif">Poppins</option>
        <option value="'Roboto', sans-serif">Roboto</option>
        <option value="'Playfair Display', serif">Playfair Display</option>
        <option value="'Montserrat', sans-serif">Montserrat</option>
        <option value="'Plus Jakarta Sans', sans-serif">Plus Jakarta Sans</option>
        <option value="'Outfit', sans-serif">Outfit</option>
        <option value="'Space Grotesk', sans-serif">Space Grotesk</option>
        <option value="'DM Sans', sans-serif">DM Sans</option>
        <option value="'Oswald', sans-serif">Oswald</option>
        <option value="'Bebas Neue', sans-serif">Bebas Neue</option>
        <option value="'Merriweather', serif">Merriweather</option>
        <option value="'JetBrains Mono', monospace">JetBrains Mono</option>
      </select>
      <button class="rf-bar-btn" id="rf-size-dec" title="Perkecil Ukuran">A-</button>
      <span id="rf-size-display" style="font-size:11px; font-weight:700; min-width:26px; text-align:center;">16</span>
      <button class="rf-bar-btn" id="rf-size-inc" title="Perbesar Ukuran">A+</button>
      <select class="rf-bar-select" id="rf-font-weight" title="Ketebalan Font">
        <option value="300">300 Light</option>
        <option value="400">400 Regular</option>
        <option value="500">500 Medium</option>
        <option value="600">600 SemiBold</option>
        <option value="700">700 Bold</option>
        <option value="800">800 ExtraBold</option>
        <option value="900">900 Black</option>
      </select>
      <div class="rf-bar-sep"></div>
      <button class="rf-bar-btn" id="rf-btn-bold" title="Tebal (Bold)"><b>B</b></button>
      <button class="rf-bar-btn" id="rf-btn-italic" title="Miring (Italic)"><i>I</i></button>
      <button class="rf-bar-btn" id="rf-btn-underline" title="Garis Bawah (Underline)"><u>U</u></button>
      <button class="rf-bar-btn" id="rf-btn-case" title="Ubah Huruf Besar/Kecil">TT</button>
      <button class="rf-bar-btn" id="rf-align-left" title="Rata Kiri">⫷</button>
      <button class="rf-bar-btn" id="rf-align-center" title="Rata Tengah">≡</button>
      <button class="rf-bar-btn" id="rf-align-right" title="Rata Kanan">⫸</button>
      <div class="rf-bar-sep"></div>
      <div class="rf-color-wrap" title="Warna Teks">
        <span class="rf-color-label">Teks</span>
        <input type="color" id="rf-text-color" value="#ffffff" />
      </div>
      <div class="rf-color-wrap" title="Warna Latar Belakang (Background)">
        <span class="rf-color-label">BG</span>
        <input type="color" id="rf-bg-color" value="#000000" />
      </div>
      <div class="rf-bar-sep"></div>
      <div class="rf-shift-group" title="Geser Elemen (Margin Shift)">
        <span style="font-size:10px; color:#94a3b8; font-weight:600; padding:0 3px;">Geser:</span>
        <button class="rf-shift-btn" id="rf-shift-up" title="Geser ke Atas">▲</button>
        <button class="rf-shift-btn" id="rf-shift-down" title="Geser ke Bawah">▼</button>
        <button class="rf-shift-btn" id="rf-shift-left" title="Geser ke Kiri">◄</button>
        <button class="rf-shift-btn" id="rf-shift-right" title="Geser ke Kanan">►</button>
      </div>
      <button class="rf-bar-btn" id="rf-btn-dup" title="Duplikasi Elemen" style="color:#38bdf8;">⧉</button>
      <button class="rf-bar-btn" id="rf-btn-del" title="Hapus Elemen" style="color:#f87171;">✕</button>
    `;
    document.body.appendChild(bar);

    var dock = document.createElement('div');
    dock.id = 'rf-dock';
    dock.innerHTML = `
      <div class="rf-dock-badge">
        <i></i>
        <span>WYSIWYG Aktif</span>
      </div>
      <button type="button" id="rf-toggle-preview" title="Sembunyikan toolbar & border untuk pratinjau bersih">
        <span>👁️ Pratinjau Bersih</span>
      </button>
      <button type="button" class="rf-btn-cloud" id="rf-btn-publish" title="Simpan ke Cloudflare R2 & D1 untuk live website multitenant">
        <span>🚀 Simpan & Deploy Cloud</span>
      </button>
      <button type="button" class="rf-btn-save" id="rf-download-html" title="Unduh file HTML lengkap dengan semua editan Anda">
        <span>💾 Unduh .HTML</span>
      </button>
    `;
    document.body.appendChild(dock);

    var modal = document.createElement('div');
    modal.id = 'rf-cloud-modal';
    modal.innerHTML = `
      <div class="rf-modal-card">
        <h3>🚀 Simpan & Publikasikan ke Cloud</h3>
        <p>Halaman akan disimpan ke <strong>Cloudflare R2</strong> (Unlimited HTML) dan dicatat di <strong>Cloudflare D1</strong> untuk sistem multitenansi.</p>
        <div class="rf-modal-field">
          <label>Nama / Judul Halaman</label>
          <input type="text" id="rf-modal-title" placeholder="Contoh: TOEFL iBT Exam Simulator" />
        </div>
        <div class="rf-modal-field">
          <label>URL Slug (Path Publik)</label>
          <input type="text" id="rf-modal-slug" placeholder="Contoh: toefl-simulasi-2026" />
        </div>
        <div class="rf-modal-field">
          <label>Tenant ID (Organisasi / Sekolah / SaaS)</label>
          <input type="text" id="rf-modal-tenant" value="default_tenant" placeholder="Contoh: tenant_sekolahku" />
        </div>
        <div id="rf-modal-status" style="font-size:12px; margin-top:8px; display:none;"></div>
        <div class="rf-modal-actions">
          <button type="button" class="rf-modal-btn rf-modal-btn-cancel" id="rf-modal-cancel">Batal</button>
          <button type="button" class="rf-modal-btn rf-modal-btn-submit" id="rf-modal-submit">Publikasikan Sekarang</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    initWysiwygEvents(bar, dock, modal);
  }

  function initWysiwygEvents(bar, dock, modal) {
    var activeEl = null;
    var isCleanPreview = false;

    var tagDisplay = document.getElementById('rf-bar-tagname');
    var fontSelect = document.getElementById('rf-font-family');
    var sizeDec = document.getElementById('rf-size-dec');
    var sizeInc = document.getElementById('rf-size-inc');
    var sizeDisplay = document.getElementById('rf-size-display');
    var weightSelect = document.getElementById('rf-font-weight');
    var btnBold = document.getElementById('rf-btn-bold');
    var btnItalic = document.getElementById('rf-btn-italic');
    var btnUnderline = document.getElementById('rf-btn-underline');
    var btnCase = document.getElementById('rf-btn-case');
    var alignLeft = document.getElementById('rf-align-left');
    var alignCenter = document.getElementById('rf-align-center');
    var alignRight = document.getElementById('rf-align-right');
    var textColorInput = document.getElementById('rf-text-color');
    var bgColorInput = document.getElementById('rf-bg-color');
    var shiftUp = document.getElementById('rf-shift-up');
    var shiftDown = document.getElementById('rf-shift-down');
    var shiftLeft = document.getElementById('rf-shift-left');
    var shiftRight = document.getElementById('rf-shift-right');
    var btnDup = document.getElementById('rf-btn-dup');
    var btnDel = document.getElementById('rf-btn-del');
    var btnImgReplace = document.getElementById('rf-btn-img-replace');
    var imgFileInput = document.getElementById('rf-img-file-input');
    var btnTogglePreview = document.getElementById('rf-toggle-preview');
    var btnPublish = document.getElementById('rf-btn-publish');
    var btnDownload = document.getElementById('rf-download-html');

    var modalTitle = document.getElementById('rf-modal-title');
    var modalSlug = document.getElementById('rf-modal-slug');
    var modalTenant = document.getElementById('rf-modal-tenant');
    var modalCancel = document.getElementById('rf-modal-cancel');
    var modalSubmit = document.getElementById('rf-modal-submit');
    var modalStatus = document.getElementById('rf-modal-status');

    function isHeroChatUi(el) {
      return !!(el && el.closest && el.closest('#runnerflo-hero-chat, .rf-hero-chat, [data-rf-hero-chat], .game-ai-composer'));
    }

    function isEditorUi(el) {
      return el && (el === bar || el === dock || el === modal || bar.contains(el) || dock.contains(el) || modal.contains(el) || el.id === '__rf_color_composition_picker__' || !!el.closest('#__rf_color_composition_picker__') || isHeroChatUi(el));
    }

    function rgbToHex(col) {
      if (!col || col === 'transparent' || col === 'rgba(0, 0, 0, 0)') return '#000000';
      if (col.indexOf('#') === 0) return col;
      var m = col.match(/\\d+/g);
      if (!m || m.length < 3) return '#000000';
      var r = parseInt(m[0]).toString(16).padStart(2, '0');
      var g = parseInt(m[1]).toString(16).padStart(2, '0');
      var b = parseInt(m[2]).toString(16).padStart(2, '0');
      return '#' + r + g + b;
    }

    function updateToolbarState() {
      if (!activeEl) {
        bar.classList.remove('active');
        return;
      }
      bar.classList.add('active');
      tagDisplay.textContent = activeEl.tagName.toLowerCase();

      var isImg = activeEl.tagName === 'IMG' || activeEl.querySelector('img') || window.getComputedStyle(activeEl).backgroundImage !== 'none';
      if (isImg) {
        btnImgReplace.style.background = '#059669';
        btnImgReplace.style.color = '#fff';
      } else {
        btnImgReplace.style.background = '#064e3b';
        btnImgReplace.style.color = '#a7f3d0';
      }

      var cs = window.getComputedStyle(activeEl);
      var fs = Math.round(parseFloat(cs.fontSize) || 16);
      sizeDisplay.textContent = fs;
      weightSelect.value = cs.fontWeight || '400';

      var isB = parseInt(cs.fontWeight) >= 600 || cs.fontWeight === 'bold';
      btnBold.classList.toggle('active', isB);
      btnItalic.classList.toggle('active', cs.fontStyle === 'italic');
      btnUnderline.classList.toggle('active', cs.textDecoration.indexOf('underline') !== -1);

      alignLeft.classList.toggle('active', cs.textAlign === 'left' || cs.textAlign === 'start');
      alignCenter.classList.toggle('active', cs.textAlign === 'center');
      alignRight.classList.toggle('active', cs.textAlign === 'right' || cs.textAlign === 'end');

      textColorInput.value = rgbToHex(cs.color);
      bgColorInput.value = rgbToHex(cs.backgroundColor);

      positionToolbar();
    }

    function positionToolbar() {
      if (!activeEl) return;
      var rect = activeEl.getBoundingClientRect();
      var barRect = bar.getBoundingClientRect();

      var top = rect.top - barRect.height - 12;
      if (top < 10) top = rect.bottom + 12;
      if (top + barRect.height > window.innerHeight - 10) top = 10;

      var left = rect.left;
      if (left + barRect.width > window.innerWidth - 10) left = window.innerWidth - barRect.width - 10;
      if (left < 10) left = 10;

      bar.style.top = top + 'px';
      bar.style.left = left + 'px';
    }

    function selectElement(el) {
      if (activeEl && activeEl !== el) {
        activeEl.classList.remove('rf-editable-active');
        activeEl.removeAttribute('contenteditable');
      }
      activeEl = el;
      if (activeEl) {
        activeEl.classList.add('rf-editable-active');
        if (activeEl.tagName !== 'IMG') {
          activeEl.setAttribute('contenteditable', 'true');
        }
        updateToolbarState();
      } else {
        bar.classList.remove('active');
      }
    }

    var EDIT_TAGS = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'SPAN', 'A', 'BUTTON', 'LI', 'LABEL', 'B', 'STRONG', 'EM', 'I', 'SMALL', 'DIV', 'ARTICLE', 'SECTION', 'IMG'];

    function findEditableTarget(e) {
      var el = e.target;
      while (el && el !== document.body && el !== document.documentElement) {
        if (isEditorUi(el)) return null;
        if (EDIT_TAGS.indexOf(el.tagName) !== -1) return el;
        el = el.parentElement;
      }
      return null;
    }

    document.addEventListener('mouseover', function(e) {
      if (isCleanPreview) return;
      var target = findEditableTarget(e);
      if (target && target !== activeEl) target.classList.add('rf-editable-hover');
    }, true);

    document.addEventListener('mouseout', function(e) {
      var target = findEditableTarget(e);
      if (target) target.classList.remove('rf-editable-hover');
    }, true);

    document.addEventListener('click', function(e) {
      if (isCleanPreview) return;
      if (isEditorUi(e.target)) return;

      var target = findEditableTarget(e);
      if (target) {
        if (target.tagName === 'A' || target.tagName === 'BUTTON') e.preventDefault();
        selectElement(target);
      } else {
        selectElement(null);
      }
    }, true);

    var isDragging = false, dragStartX = 0, dragStartY = 0, barStartX = 0, barStartY = 0;
    var dragHandle = bar.querySelector('.rf-bar-drag-handle');
    dragHandle.addEventListener('mousedown', function(e) {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      var rect = bar.getBoundingClientRect();
      barStartX = rect.left;
      barStartY = rect.top;
      e.preventDefault();
    });
    document.addEventListener('mousemove', function(e) {
      if (!isDragging) return;
      var dx = e.clientX - dragStartX;
      var dy = e.clientY - dragStartY;
      bar.style.left = (barStartX + dx) + 'px';
      bar.style.top = (barStartY + dy) + 'px';
    });
    document.addEventListener('mouseup', function() { isDragging = false; });

    // Image file upload
    btnImgReplace.addEventListener('click', function() { imgFileInput.click(); });
    imgFileInput.addEventListener('change', function() {
      if (!activeEl || !this.files || !this.files[0]) return;
      var file = this.files[0];
      var reader = new FileReader();

      reader.onload = function(evt) {
        var dataUrl = evt.target.result;
        if (activeEl.tagName === 'IMG') {
          activeEl.src = dataUrl;
        } else {
          var inner = activeEl.querySelector('img');
          if (inner) inner.src = dataUrl;
          else {
            activeEl.style.backgroundImage = 'url(' + dataUrl + ')';
            activeEl.style.backgroundSize = 'cover';
          }
        }

        var fd = new FormData();
        fd.append('file', file);
        fd.append('type', 'image');
        fd.append('tenant', localStorage.getItem('rf_tenant_id') || 'default');

        fetch('https://runnerflo-gateway.runnerflo.workers.dev/v1/assets/upload', {
          method: 'POST',
          body: fd
        }).then(function(r) { return r.json(); })
          .then(function(res) {
            if (res && res.url) {
              if (activeEl.tagName === 'IMG') activeEl.src = res.url;
              else {
                var inner2 = activeEl.querySelector('img');
                if (inner2) inner2.src = res.url;
                else activeEl.style.backgroundImage = 'url(' + res.url + ')';
              }
            }
          }).catch(function(err) {
            console.warn('R2 upload failed, dataUrl preserved:', err);
          });
      };
      reader.readAsDataURL(file);
      this.value = '';
    });

    fontSelect.addEventListener('change', function() {
      if (!activeEl) return;
      activeEl.style.fontFamily = this.value || '';
      positionToolbar();
    });
    sizeDec.addEventListener('click', function() {
      if (!activeEl) return;
      var cur = Math.max(10, Math.round(parseFloat(window.getComputedStyle(activeEl).fontSize) || 16) - 2);
      activeEl.style.fontSize = cur + 'px';
      sizeDisplay.textContent = cur;
      positionToolbar();
    });
    sizeInc.addEventListener('click', function() {
      if (!activeEl) return;
      var cur = Math.round(parseFloat(window.getComputedStyle(activeEl).fontSize) || 16) + 2;
      activeEl.style.fontSize = cur + 'px';
      sizeDisplay.textContent = cur;
      positionToolbar();
    });
    weightSelect.addEventListener('change', function() {
      if (!activeEl) return;
      activeEl.style.fontWeight = this.value;
    });
    btnBold.addEventListener('click', function() {
      if (!activeEl) return;
      var isB = parseInt(window.getComputedStyle(activeEl).fontWeight) >= 600;
      activeEl.style.fontWeight = isB ? 'normal' : 'bold';
      this.classList.toggle('active', !isB);
    });
    btnItalic.addEventListener('click', function() {
      if (!activeEl) return;
      var isI = window.getComputedStyle(activeEl).fontStyle === 'italic';
      activeEl.style.fontStyle = isI ? 'normal' : 'italic';
      this.classList.toggle('active', !isI);
    });
    btnUnderline.addEventListener('click', function() {
      if (!activeEl) return;
      var isU = window.getComputedStyle(activeEl).textDecoration.indexOf('underline') !== -1;
      activeEl.style.textDecoration = isU ? 'none' : 'underline';
      this.classList.toggle('active', !isU);
    });
    btnCase.addEventListener('click', function() {
      if (!activeEl) return;
      var cur = window.getComputedStyle(activeEl).textTransform;
      if (cur === 'uppercase') activeEl.style.textTransform = 'lowercase';
      else if (cur === 'lowercase') activeEl.style.textTransform = 'capitalize';
      else if (cur === 'capitalize') activeEl.style.textTransform = 'none';
      else activeEl.style.textTransform = 'uppercase';
    });
    alignLeft.addEventListener('click', function() {
      if (!activeEl) return;
      activeEl.style.textAlign = 'left';
      updateToolbarState();
    });
    alignCenter.addEventListener('click', function() {
      if (!activeEl) return;
      activeEl.style.textAlign = 'center';
      updateToolbarState();
    });
    alignRight.addEventListener('click', function() {
      if (!activeEl) return;
      activeEl.style.textAlign = 'right';
      updateToolbarState();
    });
    textColorInput.addEventListener('input', function() {
      if (!activeEl) return;
      activeEl.style.color = this.value;
    });
    bgColorInput.addEventListener('input', function() {
      if (!activeEl) return;
      activeEl.style.backgroundColor = this.value;
    });

    function adjustMargin(prop, delta) {
      if (!activeEl) return;
      var cur = parseFloat(window.getComputedStyle(activeEl)[prop]) || 0;
      activeEl.style[prop] = (cur + delta) + 'px';
      positionToolbar();
    }
    shiftUp.addEventListener('click', function() { adjustMargin('marginTop', -6); });
    shiftDown.addEventListener('click', function() { adjustMargin('marginTop', 6); });
    shiftLeft.addEventListener('click', function() { adjustMargin('marginLeft', -6); });
    shiftRight.addEventListener('click', function() { adjustMargin('marginLeft', 6); });

    btnDup.addEventListener('click', function() {
      if (!activeEl || !activeEl.parentElement) return;
      var clone = activeEl.cloneNode(true);
      clone.classList.remove('rf-editable-active', 'rf-editable-hover');
      clone.removeAttribute('contenteditable');
      activeEl.parentElement.insertBefore(clone, activeEl.nextSibling);
      selectElement(clone);
    });
    btnDel.addEventListener('click', function() {
      if (!activeEl) return;
      if (confirm('Hapus elemen ini?')) {
        activeEl.remove();
        selectElement(null);
      }
    });

    btnTogglePreview.addEventListener('click', function() {
      isCleanPreview = !isCleanPreview;
      document.body.classList.toggle('rf-clean-preview', isCleanPreview);
      if (isCleanPreview) {
        selectElement(null);
        btnTogglePreview.innerHTML = '<span>✏️ Mode Edit</span>';
        btnTogglePreview.style.background = '#4f46e5';
        btnTogglePreview.style.color = '#fff';
      } else {
        btnTogglePreview.innerHTML = '<span>👁️ Pratinjau Bersih</span>';
        btnTogglePreview.style.background = '';
        btnTogglePreview.style.color = '';
      }
    });

    function getCleanHtmlString() {
      var docClone = document.documentElement.cloneNode(true);
      var toRemove = docClone.querySelectorAll('#rf-wysiwyg-styles, #rf-wysiwyg-bar, #rf-dock, #rf-cloud-modal, #rf-wysiwyg-runtime, #__rf_color_composition_loader__, #__rf_color_composition_picker__, #__rf_color_composition_ui_style__');
      toRemove.forEach(function(el) { el.remove(); });
      docClone.querySelectorAll('.rf-editable-active, .rf-editable-hover').forEach(function(el) {
        el.classList.remove('rf-editable-active', 'rf-editable-hover');
        el.removeAttribute('contenteditable');
      });
      return '<!DOCTYPE html>\\n' + docClone.outerHTML;
    }

    // Cloud Publish to R2 & D1
    btnPublish.addEventListener('click', function() {
      selectElement(null);
      var curTitle = document.title || 'Landing Page Ujian';
      var defaultSlug = curTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'ujian-cbt-' + Date.now();
      modalTitle.value = curTitle;
      modalSlug.value = defaultSlug;
      modalTenant.value = localStorage.getItem('rf_tenant_id') || 'default_tenant';
      modalStatus.style.display = 'none';
      modalSubmit.disabled = false;
      modalSubmit.textContent = 'Publikasikan Sekarang';
      modal.classList.add('active');
    });

    modalCancel.addEventListener('click', function() { modal.classList.remove('active'); });

    modalSubmit.addEventListener('click', function() {
      var title = modalTitle.value.trim() || 'Landing Page Ujian';
      var slug = modalSlug.value.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
      var tenantId = modalTenant.value.trim() || 'default_tenant';

      if (!slug) { alert('Silakan masukkan slug URL'); return; }

      localStorage.setItem('rf_tenant_id', tenantId);

      modalSubmit.disabled = true;
      modalSubmit.textContent = 'Menyimpan ke Cloud R2 & D1...';
      modalStatus.style.display = 'block';
      modalStatus.style.color = '#38bdf8';
      modalStatus.textContent = 'Mengunggah HTML ke Cloudflare R2...';

      var cleanHtml = getCleanHtmlString();

      fetch('https://runnerflo-gateway.runnerflo.workers.dev/v1/sites/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenant_id: tenantId,
          slug: slug,
          title: title,
          template_id: 'custom',
          html_content: cleanHtml
        })
      }).then(function(r) { return r.json(); })
        .then(function(res) {
          if (res && res.status === 'SUCCESS' && res.site) {
            var liveUrl = res.site.live_url;
            modalStatus.style.color = '#4ade80';
            modalStatus.innerHTML = '✅ <strong>Berhasil dipublikasikan!</strong><br><a href="' + liveUrl + '" target="_blank" style="color:#60a5fa;text-decoration:underline;word-break:break-all;">' + liveUrl + '</a>';
            modalSubmit.textContent = 'Selesai ✓';

            try {
              var history = JSON.parse(localStorage.getItem('rf_tenant_projects') || '[]');
              var existingIdx = history.findIndex(function(p) { return p.tenant_id === tenantId && p.slug === slug; });
              var projItem = {
                id: res.site.id,
                tenant_id: tenantId,
                slug: slug,
                title: title,
                live_url: liveUrl,
                r2_key: res.site.r2_key,
                updated_at: new Date().toISOString()
              };
              if (existingIdx >= 0) history[existingIdx] = projItem;
              else history.unshift(projItem);
              localStorage.setItem('rf_tenant_projects', JSON.stringify(history));
            } catch(e) {}

            setTimeout(function() { modal.classList.remove('active'); }, 3000);
          } else {
            modalStatus.style.color = '#f87171';
            modalStatus.textContent = 'Gagal menyimpan: ' + (res.error || 'Server error');
            modalSubmit.disabled = false;
            modalSubmit.textContent = 'Coba Lagi';
          }
        }).catch(function(err) {
          modalStatus.style.color = '#f87171';
          modalStatus.textContent = 'Gagal terhubung ke gateway: ' + err.message;
          modalSubmit.disabled = false;
          modalSubmit.textContent = 'Coba Lagi';
        });
    });

    btnDownload.addEventListener('click', function() {
      selectElement(null);
      var cleanHtml = getCleanHtmlString();
      var blob = new Blob([cleanHtml], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = (document.title || 'template').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-edited.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function() { URL.revokeObjectURL(url); }, 2000);
    });
  }
})();
