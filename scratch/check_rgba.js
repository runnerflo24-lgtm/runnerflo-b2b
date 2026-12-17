const fs = require('fs');

function dumpCssMatches(file, re) {
  const html = fs.readFileSync(file, 'utf8');
  console.log('\n=== ' + file + ' ===');
  let m;
  const seen = new Set();
  while ((m = re.exec(html)) !== null) {
    const s = html.substring(Math.max(0, m.index - 40), m.index + m[0].length + 40).replace(/\r?\n/g, ' ').replace(/\s+/g, ' ');
    if (!seen.has(s)) { seen.add(s); console.log(' ', s); }
  }
}

dumpCssMatches('home.html', /rgba\(\s*(?:91|40|124|101|99|79|139)\s*,[^)]+\)/gi);
dumpCssMatches('ai-select.html', /rgba\(\s*(?:91|40|124|101|99|79|139|140|130|107|168)\s*,[^)]+\)/gi);
dumpCssMatches('dashboard.html', /rgba\(\s*(?:82|101|108|111|99|79|139|124|234)\s*,[^)]+\)/gi);
dumpCssMatches('invite.html', /rgba\(\s*(?:82|101|108|234)\s*,[^)]+\)/gi);
dumpCssMatches('Agent Workspace.html', /rgba\(\s*(?:99|79|139|86|108|124)\s*,[^)]+\)/gi);
