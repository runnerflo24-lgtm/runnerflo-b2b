/**
 * Runnerflo color migration: purple → blue (matching /catalog)
 * Catalog palette:
 *   --brand: #0053e2  (primary blue)
 *   --brand-dark: #003ea8
 *   --brand-soft: #eff6ff
 *   #2563eb  (medium blue)
 *   #0047c7, #0b47c4 (deeper blue)
 *   #93c5fd  (light blue tint)
 *   #dbeafe  (soft blue bg)
 *   #bfdbfe  (lighter soft blue)
 */

const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..');

// Color map: [regex pattern, replacement] — order matters (most specific first)
// Case-insensitive replacements
const COLOR_MAP = [
  // === PURPLE VARIANTS → BLUE ===
  // Deep purples → brand-dark #003ea8
  [/#5223[dD][bB]/g,    '#003ea8'],
  [/#7c3aed/gi,         '#003ea8'],
  [/#8[bB]5[cC][fF]6/g, '#1d4ed8'],

  // Primary purples → brand #0053e2
  [/#5646e0/gi,         '#0053e2'],
  [/#6534[fF]2/g,       '#0053e2'],
  [/#6[cC]3[dD][fF]4/g, '#0053e2'],
  [/#4[fF]46e5/g,       '#0053e2'],
  [/#6366[fF]1/g,       '#2563eb'],

  // Vibrant accent
  [/#7[cC]5[cC][fF]{2}/g, '#2563eb'],

  // Soft purple tints → soft blue tints
  [/#[bB]7[bB]0[fF]4/g, '#93c5fd'],
  [/#[dD]9[eE]4[fF][aA]/g, '#dbeafe'],
  [/#[eE]9[eE]6[fF][dD]/g, '#eff6ff'],

  // === CSS VARIABLE NAMES (rail-purple → rail-blue) ===
  [/--rail-purple-deep/g, '--rail-blue-deep'],
  [/--rail-purple/g,      '--rail-blue'],
  [/rail-purple-deep/g,   'rail-blue-deep'],
  [/rail-purple/g,        'rail-blue'],

  // Any remaining tile-purple
  [/--tile-purple/g,      '--tile-blue'],
  [/tile-purple/g,        'tile-blue'],

  // "vio" variable (home.html uses --vio for violet)
  [/--vio:\s*#7[cC]5[cC][fF]{2}/g, '--vio: #2563eb'],

  // === HOME.HTML DARK THEME: replace green accent (#c8ff3e) only if NOT already green
  // Home uses --acc:#c8ff3e (lime/yellow-green) — keep this, only change purples
];

const FILES = [
  'ai-select.html',
  'invite.html',
  'home.html',
  'dashboard.html',
  'Agent Workspace.html',
];

let totalChanges = 0;

FILES.forEach(function(fname) {
  const fpath = path.join(BASE, fname);
  let html = fs.readFileSync(fpath, 'utf8');
  const original = html;

  COLOR_MAP.forEach(function([pattern, replacement]) {
    html = html.replace(pattern, replacement);
  });

  const diff = html.length - original.length;
  const changed = html !== original;
  if (changed) {
    fs.writeFileSync(fpath, html, 'utf8');
    console.log('OK: ' + fname + ' (Δ ' + diff + ' chars)');
    totalChanges++;
  } else {
    console.log('NO CHANGE: ' + fname);
  }
});

console.log('\nDone. ' + totalChanges + '/' + FILES.length + ' files modified.');
