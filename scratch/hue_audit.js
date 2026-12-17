const fs = require('fs');

function hexToHsl(hex) {
  hex = hex.replace('#','');
  if(hex.length===3) hex = hex.split('').map(c=>c+c).join('');
  if(hex.length!==6) return null;
  const r=parseInt(hex.slice(0,2),16)/255;
  const g=parseInt(hex.slice(2,4),16)/255;
  const b=parseInt(hex.slice(4,6),16)/255;
  const max=Math.max(r,g,b), min=Math.min(r,g,b);
  let h,s,l=(max+min)/2;
  if(max===min){h=s=0;}else{
    const d=max-min;
    s=l>0.5?d/(2-max-min):d/(max+min);
    switch(max){case r:h=((g-b)/d+(g<b?6:0))/6;break;case g:h=((b-r)/d+2)/6;break;case b:h=((r-g)/d+4)/6;break;}
  }
  return {h:Math.round(h*360),s:Math.round(s*100),l:Math.round(l*100)};
}

['home.html','ai-select.html','dashboard.html','invite.html','Agent Workspace.html'].forEach(f => {
  const html = fs.readFileSync(f, 'utf8');
  const all = [...new Set((html.match(/#[0-9a-fA-F]{3,6}\b/g)||[]).map(c=>c.toLowerCase()))];
  console.log('\n=== ' + f + ' (hue 225-320) ===');
  all.forEach(c => {
    const hsl = hexToHsl(c);
    if(hsl && hsl.h >= 225 && hsl.h <= 320 && hsl.s > 8) {
      console.log(`  ${c.padEnd(8)} H=${hsl.h} S=${hsl.s}% L=${hsl.l}%`);
    }
  });
});
