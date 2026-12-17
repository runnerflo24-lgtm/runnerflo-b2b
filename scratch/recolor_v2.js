/**
 * TOTAL purple → blue replacement — covers EVERY purple shade detected via HSL analysis
 * Catalog blue palette:
 *   Primary:  #0053e2
 *   Dark:     #003ea8
 *   Deeper:   #0047c7 / #0b47c4
 *   Medium:   #2563eb / #1d4ed8
 *   Light:    #93c5fd
 *   Soft bg:  #dbeafe / #eff6ff / #e0f2fe
 *   Very soft:#f0f7ff (lightest bg tint)
 *   Text dark:#0f172a (ink, unchanged)
 */

const fs   = require('fs');
const path = require('path');
const BASE = path.join(__dirname, '..');

// ── Color mapping table ───────────────────────────────────────────────────────
// [purple_hex_lowercase, blue_replacement]
// Order: specific first, broad last. All case-insensitive.
const MAP = [
  // === home.html purples ===
  // Primary button/accent purples → #0053e2
  ['#5b3df5', '#0053e2'],
  ['#5b4cf0', '#0053e2'],
  ['#6234ee', '#0053e2'],
  ['#6d3ff5', '#0053e2'],
  ['#5a27e3', '#003ea8'],
  ['#5b2be0', '#003ea8'],
  ['#4f28cc', '#003ea8'],
  ['#4538c9', '#003ea8'],
  ['#4c3494', '#1d4ed8'],  // OVO logo bg (payment) → blue
  ['#2d2b4a', '#0f172a'],  // dark hover → near-black
  ['#1a1830', '#0f172a'],  // text dark → near-black
  // Soft tints
  ['#eceaf5', '#eff6ff'],
  ['#e5dffe', '#dbeafe'],
  ['#e0d9fc', '#dbeafe'],
  ['#f3f0fe', '#eff6ff'],
  ['#f1edfe', '#eff6ff'],
  ['#ecebff', '#eff6ff'],
  ['#f5f3fd', '#f0f7ff'],

  // === ai-select.html purples ===
  ['#6b21a8', '#003ea8'],
  ['#7b4cc7', '#1d4ed8'],
  ['#9d39ff', '#0053e2'],
  ['#a380ff', '#2563eb'],
  ['#a78dff', '#93c5fd'],
  ['#8636c9', '#003ea8'],
  ['#8900ff', '#0053e2'],
  ['#9b36f6', '#0053e2'],
  ['#5300c9', '#003ea8'],
  ['#ac51ff', '#2563eb'],
  ['#36124c', '#0f172a'],
  ['#442fba', '#003ea8'],
  // pinkish purple
  ['#e36cfa', '#38bdf8'],  // → sky blue
  ['#e470ec', '#38bdf8'],
  ['#ff94fb', '#93c5fd'],
  ['#d7d3fc', '#dbeafe'],
  ['#efe6ff', '#eff6ff'],
  ['#f3e8ff', '#eff6ff'],
  ['#ecebff', '#eff6ff'],

  // === dashboard.html purples ===
  ['#6f42f5', '#0053e2'],
  ['#5727e2', '#0053e2'],
  ['#7446f7', '#0053e2'],
  ['#612ef0', '#0053e2'],
  ['#36257a', '#0f172a'],
  ['#1f1b2e', '#0f172a'],
  ['#ddd6fe', '#dbeafe'],
  ['#e2d9ff', '#dbeafe'],
  ['#d8d8ea', '#e2e8f0'],
  ['#f3f0ff', '#eff6ff'],
  ['#f4f1ff', '#eff6ff'],
  ['#f0eefa', '#eff6ff'],
  ['#ede9fe', '#eff6ff'],
  ['#eae6fb', '#eff6ff'],  // also in invite.html
  ['#ececf4', '#e2e8f0'],  // also in invite.html

  // === Agent Workspace.html purples ===
  ['#8f84ff', '#2563eb'],
  ['#6c47ff', '#0053e2'],
  ['#635bff', '#0053e2'],
  ['#6234ee', '#0053e2'],  // duplicate catch
  ['#c778d4', '#38bdf8'],  // pinkish purple → sky
  ['#4a154b', '#0f172a'],
  ['#5865f2', '#2563eb'],  // discord-ish indigo
  ['#5e6ad2', '#2563eb'],
  ['#1e1b4b', '#0f172a'],
  ['#1f1d33', '#0f172a'],
  ['#14113a', '#0f172a'],
  ['#2a2370', '#0f172a'],
  ['#2a2660', '#0f172a'],
  ['#2a2750', '#0f172a'],
  ['#24213a', '#0f172a'],
  ['#d9d6f0', '#dbeafe'],
  ['#e4e2f1', '#e2e8f0'],
  ['#e2defc', '#dbeafe'],
  ['#ecebf6', '#eff6ff'],

  // CSS variable name replacements
  ['--rail-purple-deep', '--rail-blue-deep'],
  ['--rail-purple',      '--rail-blue'],
  ['rail-purple-deep',   'rail-blue-deep'],
  ['rail-purple',        'rail-blue'],
  ['--tile-purple',      '--tile-blue'],
  ['tile-purple',        'tile-blue'],
  ['--vio: #2563eb',     '--vio: #2563eb'],  // already done, skip
];

const FILES = [
  'home.html',
  'ai-select.html',
  'dashboard.html',
  'invite.html',
  'Agent Workspace.html',
];

let total = 0;

FILES.forEach(function(fname) {
  const fpath = path.join(BASE, fname);
  let html = fs.readFileSync(fpath, 'utf8');
  const original = html;
  let fileCount = 0;

  MAP.forEach(function(pair) {
    const oldVal = pair[0];
    const newVal = pair[1];
    // Case-insensitive replace for hex colors only
    const re = new RegExp(oldVal.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'), 'gi');
    const before = html.length;
    html = html.replace(re, newVal);
    const replaced = (before - html.length + (html.length - before));
    if (html !== original || fileCount > 0) {
      const count = (html.match(new RegExp(newVal.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'))||[]).length;
    }
    if (html.replace(re,'').length !== html.length || html.includes(newVal)) {
      // count replacements
      const diff = (original.match(new RegExp(oldVal.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'))||[]).length;
      if(diff > 0) fileCount += diff;
    }
  });

  if (html !== original) {
    fs.writeFileSync(fpath, html, 'utf8');
    console.log('OK: ' + fname);
    total++;
  } else {
    console.log('SKIP (no change): ' + fname);
  }
});

console.log('\n' + total + ' files updated.');
