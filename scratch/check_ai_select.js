const fs = require('fs');
['ai-select.html', 'home.html'].forEach(f => {
  const html = fs.readFileSync(f, 'utf8');
  console.log('\n=== ' + f + ' :root & CSS accents ===');
  const style = html.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
  if (style) {
    console.log(style[1].slice(0, 1200));
  }
  console.log('\n=== ' + f + ' JS hsl / colors ===');
  const idx = html.indexOf('hsl(');
  if (idx !== -1) console.log(html.slice(Math.max(0, idx - 250), idx + 500));
});
