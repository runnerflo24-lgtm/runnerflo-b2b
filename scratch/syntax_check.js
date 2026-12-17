const fs = require('fs');
const vm = require('vm');

const files = ['home.html', 'dashboard.html', 'Agent Workspace.html'];
let allOk = true;

files.forEach(function(f) {
  try {
    const html = fs.readFileSync(f, 'utf8');
    const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
    let m;
    let blockIdx = 0;
    let fileOk = true;
    while ((m = scriptRe.exec(html)) !== null) {
      const src = m[1];
      if (!src || src.trim().length < 5) { blockIdx++; continue; }
      // Skip external src scripts (they have empty bodies but may have attributes)
      if (/<script\b[^>]*src=/i.test(m[0])) { blockIdx++; continue; }
      try {
        new vm.Script(src, { filename: f + '#script' + blockIdx });
      } catch(e) {
        console.log('ERR ' + f + ' block #' + blockIdx + ': ' + e.message.substring(0,120));
        fileOk = false;
        allOk = false;
      }
      blockIdx++;
    }
    if (fileOk) console.log('OK: ' + f + ' (' + blockIdx + ' script blocks)');
  } catch(err) {
    console.log('READ ERR ' + f + ': ' + err.message);
    allOk = false;
  }
});

if (allOk) {
  console.log('\nAll files pass syntax check.');
} else {
  console.log('\nSome files have syntax errors — fix before deploying!');
  process.exit(1);
}
