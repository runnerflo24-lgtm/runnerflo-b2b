const fs = require('fs');
const targets = ['ai-select.html','invite.html','home.html','dashboard.html','Agent Workspace.html'];
const purpleRe = /#(5646e0|6366f1|7c3aed|8b5cf6|6d28d9|4f46e5|a855f7|9333ea|7e22ce|4c1d95|6534f2|5223db|6c3df4|7c5cff|b7b0f4|d9e4fa|e9e6fd)/gi;
const blueRe   = /#(0053e2|003ea8|2563eb|0047c7|0b47c4|1d4ed8|93c5fd|dbeafe|eff6ff)/gi;

targets.forEach(function(f) {
  const html = fs.readFileSync(f,'utf8');
  const purples = [...new Set((html.match(purpleRe)||[]).map(c=>c.toLowerCase()))];
  const blues   = [...new Set((html.match(blueRe)||[]).map(c=>c.toLowerCase()))];
  console.log(f);
  console.log('  Remaining purple: ' + (purples.join(', ')||'NONE OK'));
  console.log('  Blue accents:     ' + (blues.join(', ')||'(none)'));
});
