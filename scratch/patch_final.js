const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '..', 'Agent Workspace.html');
let html = fs.readFileSync(FILE, 'utf8');
let applied = 0;
let failed = [];

function replace(label, oldStr, newStr) {
  if (html.includes(oldStr)) {
    html = html.split(oldStr).join(newStr);
    console.log('✅ ' + label);
    applied++;
  } else {
    console.log('❌ NOT FOUND: ' + label);
    failed.push(label);
  }
}

// ── PATCH A: greet() welcome message ─────────────────────────────────────────
replace(
  'greet() welcome text',
  `'Halo! Selamat datang di **Runnerflo Autonomous Studio** 🚀\\n\\nSaya **Deep Agent Consultant** yang akan membantu merancang dan membangun platform digital bernilai tinggi untuk Anda.\\n\\nSebelum kita merakit kode, Anda ingin membangun platform di **jalur mana**?'`,
  `'Halo! Selamat datang di **Runnerflo · Diskusi Arsitektur Bisnis** 🚀\\n\\nSelama masa penyiapan ±7 hari kerja, Anda dapat berdiskusi langsung dengan **Runnerflo AI** (Gemini & Claude) mengenai arsitektur toko ekspor global Anda.\\n\\nMulailah dengan memilih topik diskusi di bawah, atau ketik pertanyaan langsung:'`
);

// ── PATCH B: greet() action box — replace Jalur 1/2 buttons with Diskusi chips
replace(
  'greet() action box content',
  `<div class=\\"rf-clarify-box\\" style=\\"background:var(--panel);border:1.5px solid #6366f1;border-radius:12px;padding:16px;margin-top:10`,
  `<div class=\\"rf-clarify-box\\" style=\\"background:var(--panel);border:1.5px solid #10b981;border-radius:12px;padding:16px;margin-top:10`
);

// ── PATCH C: updateWave — add early-return for Diskusi mode ──────────────────
replace(
  'updateWave early-return for Diskusi mode',
  `function updateWave(pct, title, sub) {
    liveGenStatus.pct = pct;
    liveGenStatus.title = title;
    liveGenStatus.sub = sub;`,
  `function updateWave(pct, title, sub) {
    // Diskusi Arsitektur mode: skip wave animation entirely
    if (typeof state !== 'undefined' && state.engineMode === 'totalum') {
      var wHide = $('#waveLoading');
      if (wHide) { wHide.classList.add('done'); wHide.style.display = 'none'; }
      var frShow = $('#wsLiveFrame');
      if (frShow) { frShow.style.opacity = '1'; frShow.style.pointerEvents = 'auto'; }
      return;
    }
    liveGenStatus.pct = pct;
    liveGenStatus.title = title;
    liveGenStatus.sub = sub;`
);

// ── PATCH D: skip launchTotalumInfrastructure in Diskusi mode ────────────────
replace(
  'skip launchTotalum in Diskusi mode',
  `          // Now pass the generated UI/UX to Totalum for infrastructure
          launchTotalumInfrastructure(geminiRes.htmlCode);
          return;`,
  `          // Now pass the generated UI/UX to Totalum for infrastructure
          // Diskusi Arsitektur mode: skip infrastructure launch, show result directly in iframe
          if (state.engineMode === 'totalum') {
            updateWave(100, 'Diskusi selesai', '');
            finishWave();
            return;
          }
          launchTotalumInfrastructure(geminiRes.htmlCode);
          return;`
);

// ── PATCH E: "Deep Agent Consultant" remaining in greet action HTML ───────────
replace(
  'Deep Agent Consultant label in action HTML',
  'Deep Agent Consultant',
  'Runnerflo AI Advisor'
);

// ── PATCH F: Comment label for launchTotalum helper ─────────────────────────
replace(
  'launchTotalum comment branding',
  `// Helper: launch Totalum infrastructure (DB, Hosting, Stripe Connect)`,
  `// Helper: launch Runnerflo infrastructure (Domain, Cloud, Stripe Connect)`
);

// ── PATCH G: fallback steps array labels (vendor strings) ───────────────────
replace(
  'fallback steps vendor label - LangSmith',
  `'Menghubungi LangSmith Deep Agent...'`,
  `'Menghubungi Runnerflo Manage Agent...'`
);
replace(
  'fallback steps vendor label - Composio',
  `'Composio Tool Integration'`,
  `'Runnerflo Tool Integration'`
);

// ── Write output ─────────────────────────────────────────────────────────────
fs.writeFileSync(FILE, html, 'utf8');
console.log(`\n✅ Done. ${applied} patches applied.`);
if (failed.length) {
  console.log(`⚠️  ${failed.length} NOT FOUND (may already be patched):`);
  failed.forEach(f => console.log('   - ' + f));
}
