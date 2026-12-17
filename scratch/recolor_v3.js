const fs = require('fs');
const path = require('path');
const BASE = path.join(__dirname, '..');

const REPLACEMENTS = [
  // Remaining purple/indigo RGBA values -> catalog blue rgba(0,83,226,...) / dark slate rgba(15,23,42,...)
  [/rgba\(\s*91\s*,\s*61\s*,\s*245\s*,/gi, 'rgba(0, 83, 226,'],
  [/rgba\(\s*40\s*,\s*30\s*,\s*90\s*,/gi, 'rgba(15, 23, 42,'],
  [/rgba\(\s*82\s*,\s*35\s*,\s*219\s*,/gi, 'rgba(0, 62, 168,'],
  [/rgba\(\s*101\s*,\s*52\s*,\s*242\s*,/gi, 'rgba(0, 83, 226,'],
  [/rgba\(\s*99\s*,\s*102\s*,\s*241\s*,/gi, 'rgba(37, 99, 235,'],
  [/rgba\(\s*79\s*,\s*70\s*,\s*229\s*,/gi, 'rgba(0, 83, 226,'],
  [/rgba\(\s*139\s*,\s*92\s*,\s*246\s*,/gi, 'rgba(29, 78, 216,'],
  [/rgba\(\s*234\s*,\s*230\s*,\s*251\s*,/gi, 'rgba(239, 246, 255,'],

  // Subtle purple/lavender hex tints & borders -> catalog slate/blue tints
  [/#eeedf5/gi, '#e2e8f0'],
  [/#efeffa/gi, '#eff6ff'],
  [/#f0f0f8/gi, '#e2e8f0'],
  [/#efebff/gi, '#eff6ff'],
  [/#f4f3fb/gi, '#f1f5f9'],
  [/#f8f7fc/gi, '#f8fafc'],
  [/#f7f7fc/gi, '#f8fafc'],
  [/#f4f5fa/gi, '#f1f5f9'],
  [/#e0e7ff/gi, '#dbeafe'],
  [/#818cf8/gi, '#60a5fa'],
  [/#3448c5/gi, '#0053e2'],
  [/#0a0d29/gi, '#0f172a'],

  // Dark purple-tinted surface neutrals in Agent Workspace -> clean slate darks
  [/#14131f/gi, '#0f172a'],
  [/#12111c/gi, '#0f172a'],
  [/#1b1a29/gi, '#1e293b'],
  [/#2c2a40/gi, '#334155'],
  [/#0c0b14/gi, '#06080f'],
  [/#67657f/gi, '#64748b'],
  [/#a09eb8/gi, '#94a3b8'],

  // Subtle purple-gray inks in dashboard/invite/home -> catalog slate
  [/#171726/gi, '#0f172a'],
  [/#5a5b6e/gi, '#475569'],
  [/#8e90a6/gi, '#64748b'],
  [/#55526c/gi, '#475569'],
  [/#5f5c78/gi, '#475569'],
  [/#6f6c85/gi, '#64748b'],
  [/#4a4761/gi, '#334155'],

  // Tailwind indigo utility classes in Agent Workspace JS/HTML
  [/\bbg-indigo-50\b/g, 'bg-blue-50'],
  [/\btext-indigo-600\b/g, 'text-blue-600'],
];

const FILES = ['home.html', 'ai-select.html', 'dashboard.html', 'invite.html', 'Agent Workspace.html'];

FILES.forEach(fname => {
  const fpath = path.join(BASE, fname);
  let html = fs.readFileSync(fpath, 'utf8');
  const orig = html;
  for (const [re, rep] of REPLACEMENTS) {
    html = html.replace(re, rep);
  }
  if (html !== orig) {
    fs.writeFileSync(fpath, html, 'utf8');
    console.log('UPDATED:', fname);
  } else {
    console.log('NO CHANGE:', fname);
  }
});
