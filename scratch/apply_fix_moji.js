const fs = require('fs');

const WIN1252_REV = {
  0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85,
  0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A,
  0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92,
  0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
  0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C,
  0x017E: 0x9E, 0x0178: 0x9F
};
function canByte(cp) { return cp <= 0xFF || WIN1252_REV[cp] !== undefined; }
function toByte(cp) { return cp <= 0xFF ? cp : WIN1252_REV[cp]; }

function fixMojibake(str) {
  let out = '';
  let i = 0;
  while (i < str.length) {
    const cp = str.codePointAt(i);
    if (cp >= 0xC2 && cp <= 0xFF && canByte(cp)) {
      let bytes = [];
      let j = i;
      while (j < str.length) {
        const c = str.codePointAt(j);
        if (c >= 0x80 && canByte(c)) {
          bytes.push(toByte(c));
          j += c > 0xFFFF ? 2 : 1;
        } else {
          break;
        }
      }
      if (bytes.length >= 2) {
        const decoded = Buffer.from(bytes).toString('utf8');
        if (!decoded.includes('\uFFFD') && decoded !== str.slice(i, j)) {
          out += decoded;
          i = j;
          continue;
        }
      }
    }
    const chLen = cp > 0xFFFF ? 2 : 1;
    out += str.slice(i, i + chLen);
    i += chLen;
  }
  return out;
}

['home.html', 'dashboard.html'].forEach(f => {
  const orig = fs.readFileSync(f, 'utf8');
  const fixed = fixMojibake(orig);
  if (orig !== fixed) {
    fs.writeFileSync(f, fixed, 'utf8');
    console.log('FIXED:', f);
  } else {
    console.log('NO CHANGE:', f);
  }
  // Verify remaining suspicious tokens
  const check = fixed.match(/(?:Ã[\x80-\xBF]|Â[\x80-\xBF\u00A0-\u00BF]|â[\x80-\xBF\u20AC-\u2122]|ð[\x9F\u0178]|ï¸)/g) || [];
  console.log('Remaining mojibake in ' + f + ':', check.length, check.slice(0, 10).join(' '));
});
