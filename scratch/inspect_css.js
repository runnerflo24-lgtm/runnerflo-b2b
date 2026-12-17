const fs = require('fs');
const files = ['home.html','ai-select.html','dashboard.html','invite.html','Agent Workspace.html'];
files.forEach(f => {
  const html = fs.readFileSync(f,'utf8');
  const tw = [...new Set(html.match(/\b(?:bg|text|border|from|via|to|ring|shadow|fill|stroke|accent)-(?:purple|violet|indigo|fuchsia|lavender)[a-z0-9\-\/]*\b/gi)||[])];
  const links = [...new Set(html.match(/<(?:link|script)[^>]+(?:href|src)=["'][^"']+["']/gi)||[])].filter(s=>!s.includes('fonts.googleapis'));
  const named = [...new Set(html.match(/\b(?:purple|rebeccapurple|blueviolet|mediumpurple|darkviolet|violet|indigo|lavender|fuchsia)\b/gi)||[])];
  const hsls = [...new Set(html.match(/hsla?\([^)]+\)/gi)||[])];
  console.log('=== ' + f + ' ===');
  if(tw.length) console.log('  Tailwind:', tw.join(', '));
  if(named.length) console.log('  Named/words:', named.join(', '));
  if(hsls.length) console.log('  HSL:', hsls.join(', '));
  console.log('  External:', links.join(' | '));
});
