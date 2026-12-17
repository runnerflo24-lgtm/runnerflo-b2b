const fs = require('fs');

function checkFile(f, patterns) {
  const html = fs.readFileSync(f, 'utf8');
  console.log('\n================ ' + f + ' ================');
  patterns.forEach(p => {
    const re = new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'), 'gi');
    let m, c = 0;
    while ((m = re.exec(html)) !== null && c < 3) {
      const ctx = html.substring(Math.max(0, m.index - 60), m.index + 80).replace(/\r?\n/g, ' ').replace(/\s+/g, ' ');
      console.log('  [' + p + '] ->', ctx);
      c++;
    }
  });
}

checkFile('home.html', ['#eeedf5', 'rgba(91,61,245', 'rgba(40,30,90', 'hsl("']);
checkFile('ai-select.html', ['#00a', '#f4f4f7', 'hsl(']);
checkFile('dashboard.html', ['#171726', '#efeffa', '#f0f0f8', 'rgba(82, 35, 219', 'rgba(101, 52, 242', 'VIOLET', 'purple']);
checkFile('invite.html', ['#171726', '#efebff', 'rgba(82,35,219', 'rgba(101,52,242', 'rgba(234,230,251']);
checkFile('Agent Workspace.html', ['rgba(99,102,241', 'rgba(79,70,229', 'rgba(139,92,246', 'bg-indigo-50', 'text-indigo-600', '#14131f', '#2c2a40']);
