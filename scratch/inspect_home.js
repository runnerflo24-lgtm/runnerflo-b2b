const fs = require('fs');

function inspect(file) {
  const html = fs.readFileSync(file, 'utf8');
  const mojiRe = /(?:Ã[\x80-\xBF]|Â[\x80-\xBF\u00A0-\u00BF]|â[^\x00-\x7F]{1,2}|ð[\x9F\u0178][^\x00-\x7F]{1,3}|ï¸)/g;
  const lines = html.split(/\r?\n/);
  console.log('\n=== MOJIBAKE IN ' + file + ' ===');
  lines.forEach((line, idx) => {
    const m = line.match(mojiRe);
    if (m) {
      console.log(`L${idx+1} [${m.join(', ')}]: ${line.trim().slice(0, 180)}`);
    }
  });
}

inspect('home.html');
inspect('dashboard.html');

const home = fs.readFileSync('home.html', 'utf8');
const idxAll = home.indexOf('All Assets');
if (idxAll !== -1) {
  console.log('\n=== Context around All Assets in home.html ===');
  console.log(home.slice(Math.max(0, idxAll - 200), idxAll + 4000));
}
const idxNarasi = home.indexOf('Narasi AI');
if (idxNarasi !== -1) {
  console.log('\n=== Context around Narasi AI in home.html ===');
  console.log(home.slice(Math.max(0, idxNarasi - 500), idxNarasi + 2500));
}
