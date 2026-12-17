const fs = require('fs');
const path = require('path');

// Reverse Windows-1252-interpreted UTF-8 back to UTF-8 safely
const WIN1252_REV = {
  0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85,
  0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A,
  0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92,
  0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
  0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C,
  0x017E: 0x9E, 0x0178: 0x9F
};

function canByte(cp) {
  return cp <= 0xFF || WIN1252_REV[cp] !== undefined;
}
function toByte(cp) {
  return cp <= 0xFF ? cp : WIN1252_REV[cp];
}

// Recover runs of non-ASCII chars that form valid multi-byte UTF-8 when interpreted as Win1252
function fixMojibake(str) {
  let out = '';
  let i = 0;
  while (i < str.length) {
    const cp = str.codePointAt(i);
    // Only consider potential mojibake starting chars (Latin-1/Win1252 lead byte >= 0xC2: Ã, Â, ä, å, â, ð, ï, etc.)
    if (cp >= 0xC2 && cp <= 0xFF && canByte(cp)) {
      // Collect contiguous byte-representable run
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
        const buf = Buffer.from(bytes);
        const decoded = buf.toString('utf8');
        // Check that it decoded cleanly without replacement char U+FFFD and actually shortened/changed into valid unicode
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

['home.html', 'dashboard.html', 'invite.html', 'ai-select.html', 'Agent Workspace.html', 'catalog.html'].forEach(f => {
  const orig = fs.readFileSync(f, 'utf8');
  const fixed = fixMojibake(orig);
  if (orig !== fixed) {
    console.log('\n=== WOULD FIX ' + f + ' ===');
    const origLines = orig.split(/\r?\n/);
    const fixLines = fixed.split(/\r?\n/);
    let diffCount = 0;
    origLines.forEach((l, idx) => {
      if (l !== fixLines[idx]) {
        diffCount++;
        if (diffCount <= 40) {
          console.log(`L${idx+1} OLD: ${l.trim().slice(0, 140)}`);
          console.log(`L${idx+1} NEW: ${fixLines[idx].trim().slice(0, 140)}`);
        }
      }
    });
    console.log('Total changed lines in ' + f + ':', diffCount);
  } else {
    console.log('CLEAN (no mojibake):', f);
  }
});
