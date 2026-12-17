const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '..', 'Agent Workspace.html');
let html = fs.readFileSync(FILE, 'utf8');
let applied = 0;
let failed = [];

function replace(label, oldStr, newStr) {
  if (html.includes(oldStr)) {
    html = html.split(oldStr).join(newStr);
    console.log('OK: ' + label);
    applied++;
  } else {
    console.log('MISS: ' + label);
    failed.push(label);
  }
}

// CRLF-aware replacements — file uses \r\n line endings
const CRLF = '\r\n';

// ── PATCH C: updateWave — add early-return for Diskusi mode ──────────────────
replace(
  'updateWave early-return for Diskusi mode',
  'function updateWave(pct, title, sub) {\r\n    liveGenStatus.pct = pct;',
  'function updateWave(pct, title, sub) {\r\n    // Diskusi Arsitektur mode: skip wave animation entirely\r\n    if (typeof state !== \'undefined\' && state.engineMode === \'totalum\') {\r\n      var wHide = $(\'#waveLoading\');\r\n      if (wHide) { wHide.classList.add(\'done\'); wHide.style.display = \'none\'; }\r\n      var frShow = $(\'#wsLiveFrame\');\r\n      if (frShow) { frShow.style.opacity = \'1\'; frShow.style.pointerEvents = \'auto\'; }\r\n      return;\r\n    }\r\n    liveGenStatus.pct = pct;'
);

// ── PATCH D: skip launchTotalumInfrastructure in Diskusi mode ────────────────
replace(
  'skip launchTotalum in Diskusi mode',
  '          // Now pass the generated UI/UX to Totalum for infrastructure\r\n          launchTotalumInfrastructure(geminiRes.htmlCode);\r\n          return;',
  '          // Now pass the generated UI/UX to Totalum for infrastructure\r\n          // Diskusi Arsitektur mode: skip infrastructure launch, show result directly\r\n          if (state.engineMode === \'totalum\') {\r\n            updateWave(100, \'Diskusi selesai\', \'\');\r\n            finishWave();\r\n            return;\r\n          }\r\n          launchTotalumInfrastructure(geminiRes.htmlCode);\r\n          return;'
);

// ── PATCH E: "Deep Agent" in comment inside runTotalumAgent ─────────────────
replace(
  'Deep Agent label in LangSmith comment',
  '// ── If EXISTING project: Edit via LangSmith Deep Agent (Gemini) — NO Totalum credits needed ───',
  '// ── If EXISTING project: Edit via Runnerflo Manage Agent (Gemini) ───'
);

// ── PATCH F: "LangSmith Deep Agent" string in steps array ───────────────────
replace(
  'LangSmith Deep Agent label in steps',
  `'Menghubungi LangSmith Deep Agent...'`,
  `'Menghubungi Runnerflo Manage Agent...'`
);
// Also try with double quote
replace(
  'LangSmith Deep Agent label in steps (dq)',
  `"Menghubungi LangSmith Deep Agent..."`,
  `"Menghubungi Runnerflo Manage Agent..."`
);

// ── PATCH G: Composio Tool Integration in fallback steps array ───────────────
replace(
  'Composio Tool Integration label',
  `'Composio Tool Integration'`,
  `'Runnerflo Tool Integration'`
);
replace(
  'Composio Tool Integration label (dq)',
  `"Composio Tool Integration"`,
  `"Runnerflo Tool Integration"`
);

// ── PATCH H: greet() action box — border color highlight ────────────────────
// The action box in greet() starts the RF clarify box. Let's search for exact string in the HTML output
// It uses single-quotes internally and is part of a JS string
// Search for a unique portion of that action box
replace(
  'greet() action box border color',
  `border:1.5px solid #6366f1`,
  `border:1.5px solid #10b981`
);

// ── PATCH I: "LangSmith" remaining occurrences in visible UI ─────────────────
replace(
  'LangSmith visible label 1',
  'LangSmith Deep Agent',
  'Runnerflo Manage Agent'
);
replace(
  'LangSmith visible label 2',
  'LangSmith deep agent',
  'Runnerflo Manage Agent'
);

// ── Write output ─────────────────────────────────────────────────────────────
fs.writeFileSync(FILE, html, 'utf8');
console.log('\nDone. ' + applied + ' patches applied.');
if (failed.length) {
  console.log(failed.length + ' NOT FOUND (may already be patched):');
  failed.forEach(function(f){ console.log('   - ' + f); });
}
