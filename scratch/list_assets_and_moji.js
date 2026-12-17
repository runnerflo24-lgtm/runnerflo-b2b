const fs = require('fs');
const home = fs.readFileSync('home.html', 'utf8');

// Extract all .game-box items (cat, src, url, title)
const boxRe = /<div class="game-box"[^>]*data-cat="([^"]*)"[^>]*data-src="([^"]*)"[^>]*data-url="([^"]*)"[^>]*>([\s\S]*?)<\/div>\s*(?=<div class="game-box"|<\/div>)/g;
// Better: parse each game-box tag and find title-bar inside next 500 chars
const tagRe = /<div class="game-box"([^>]*)>/g;
let m;
console.log('=== ALL .game-box ITEMS IN home.html ===');
while ((m = tagRe.exec(home)) !== null) {
  const attrs = m[1];
  const cat = (attrs.match(/data-cat="([^"]*)"/) || [])[1] || '';
  const src = (attrs.match(/data-src="([^"]*)"/) || [])[1] || '';
  const url = (attrs.match(/data-url="([^"]*)"/) || [])[1] || '';
  const chunk = home.slice(m.index, m.index + 600);
  const title = ((chunk.match(/<div class="game-box-title-bar">([\s\S]*?)<\/div>/) || [])[1] || '').replace(/<[^>]+>/g, '').trim();
  const tag = ((chunk.match(/<div class="game-box-tag">([\s\S]*?)<\/div>/) || [])[1] || '').replace(/<[^>]+>/g, '').trim();
  console.log(`[${cat}] ${tag} | ${title} => src: ${src} | url: ${url}`);
}

// Also find ALL <iframe src=...> or data-src=... across home.html
const allSrcs = [...new Set((home.match(/(?:src|data-src|data-url)="([^"]*\.html[^"]*)"/gi) || []))];
console.log('\n=== ALL .html src/data-src/data-url IN home.html ===');
allSrcs.forEach(s => console.log(' ', s));

// Also inspect dashboard.html mojibake lines
const dash = fs.readFileSync('dashboard.html', 'utf8');
const mojiRe = /(?:Ã[\x80-\xBF]|Â[\x80-\xBF\u00A0-\u00BF]|â[^\x00-\x7F]{1,2}|ð[\x9F\u0178][^\x00-\x7F]{1,3}|ï¸)/g;
console.log('\n=== MOJIBAKE IN dashboard.html ===');
dash.split(/\r?\n/).forEach((line, idx) => {
  if (mojiRe.test(line)) {
    mojiRe.lastIndex = 0;
    console.log(`L${idx+1}: ${line.trim().slice(0, 180)}`);
  }
});
