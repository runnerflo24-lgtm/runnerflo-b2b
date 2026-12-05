/* Contextual palettes for the standalone template WYSIWYG. */
(function () {
  'use strict';

  var path = window.location.pathname.toLowerCase();
  var title = (document.title || '').toLowerCase();
  var family = path.indexOf('mentava') >= 0 || document.querySelector('.hero-title') ? 'mentava'
    : path.indexOf('lumeo') >= 0 || document.querySelector('.hero-top') ? 'lumeo'
      : path.indexOf('vantiro') >= 0 || document.querySelector('.hero-copy') ? 'vantiro'
        : path.indexOf('skillforge') >= 0 || document.querySelector('.hero-bg') ? 'skillforge'
          : path.indexOf('talentpulse') >= 0 || title.indexOf('talentpulse') >= 0 || document.querySelector('#hero-carousel') ? 'talentpulse' : 'kyvora';

  var schemes = [
    ['Asli', '#087e8b', '#29b6a6', '#f2faf9', '#123338', '#e1f1ef', '#567276', '#c9e1de', '#07545f', '#0c8991'],
    ['Samudra', '#087e8b', '#29b6a6', '#f2faf9', '#123338', '#e1f1ef', '#567276', '#c9e1de', '#07545f', '#0c8991'],
    ['Hutan', '#527a48', '#91ad62', '#f6f8f0', '#263525', '#e9efdf', '#687260', '#d6dfca', '#29442e', '#65804b'],
    ['Lavender', '#7657bd', '#a28be8', '#f8f6fc', '#2d2540', '#eee9f7', '#746b83', '#ded6ed', '#46336d', '#7960ae'],
    ['Coral', '#d94f61', '#f28b73', '#fff7f4', '#3c2526', '#f8e8e3', '#886c68', '#ecd5cf', '#7f3341', '#c8676a'],
    ['Madu', '#a86814', '#e0a83b', '#fffaf0', '#342b1e', '#f4ead4', '#82745b', '#e6d8b9', '#725018', '#bd8731'],
    ['Biru langit', '#3478c8', '#65b2df', '#f3f8ff', '#1d2c40', '#e4eef9', '#63758b', '#d0dfef', '#28548a', '#3988b6'],
    ['Mint', '#168568', '#57c5a0', '#f1faf6', '#17352c', '#ddf1e8', '#5f7b70', '#c6e3d6', '#17634d', '#30977c'],
    ['Berry', '#a33e83', '#d276ae', '#fff5fb', '#392536', '#f4e3ef', '#856c80', '#e8d1e2', '#71305f', '#a64f8b'],
    ['Lemon', '#75851c', '#b9ca36', '#fbfced', '#30351d', '#eff1d2', '#777b52', '#dfe3b5', '#59631a', '#8b9828']
  ];
  var original = {
    kyvora: ['#e5382e', '#ff6a3d', '#0d0d0d', '#f4f4f4', '#181818', '#a1a1aa', '#303038', '#0a0a0a', '#334155'],
    skillforge: ['#e53935', '#ff4d4d', '#0c0c0e', '#f4f4f4', '#17171b', '#a1a1aa', '#303038', '#0a0a0c', '#26262c'],
    talentpulse: ['#dfff38', '#cbef23', '#f2f0e9', '#18201a', '#e8e5db', '#636c65', '#ddd9cd', '#e8e5db', '#dfff38'],
    mentava: ['#de4b24', '#e0a35c', '#f5f2ec', '#15130f', '#efebe3', '#96917f', '#e1dcd1', '#0c0b10', '#7a3a2a'],
    lumeo: ['#ff6a3d', '#e0a35c', '#ffffff', '#1c1c1c', '#f4f4f2', '#4a4a4a', '#e2e0db', '#1f5e57', '#c9603f'],
    vantiro: ['#d6fd6f', '#e2fe9a', '#f2f2f2', '#131313', '#f6f6f6', '#666666', '#dddddd', '#1c86d2', '#46a9ee']
  };
  var isDark = family === 'kyvora' || family === 'skillforge';
  var base = original[family] || original.kyvora;
  var palettes = schemes.map(function (s, i) {
    if (i === 0) return { name: 'Asli', accent: base[0], accent2: base[1], bg: base[2], fg: base[3], surface: base[4], muted: base[5], line: base[6], hero: base[7], heroEnd: base[8] };
    return { name: s[0], accent: s[1], accent2: s[2], bg: isDark ? ({ Samudra: '#0c2024', Hutan: '#172018', Lavender: '#1b1725', Coral: '#26191b', Madu: '#241d12', 'Biru langit': '#121d2b', Mint: '#10231d', Berry: '#251724', Arang: '#15191e', Lemon: '#20220f' }[s[0]]) : s[3], fg: isDark ? '#f4f4f4' : s[4], surface: isDark ? '#202630' : s[5], muted: isDark ? '#a1a1aa' : s[6], line: isDark ? '#39414c' : s[7], hero: s[8], heroEnd: s[9] };
  });

  function heroSelector() {
    return { kyvora: '.hero', vantiro: '.hero', mentava: '.hero-banner', lumeo: '.hero-banner', skillforge: '.hero-bg', talentpulse: 'body > section' }[family] || '.hero';
  }
  var hero = document.querySelector(heroSelector());
  if (family === 'talentpulse' && hero && !hero.querySelector('h1')) hero = document.querySelector('h1')?.closest('section') || hero;
  if (!hero) return;
  hero.setAttribute('data-rf-palette-hero', 'true');
  hero.setAttribute('data-rf-layout-hero', 'true');
  if (family === 'kyvora') { var kb=document.querySelector('.hero-body'); if(kb)kb.setAttribute('data-rf-layout-copy','true'); }
  if (family === 'vantiro') { var vc=document.querySelector('.hero-copy'); if(vc)vc.setAttribute('data-rf-layout-copy','true'); }
  if (family === 'mentava') { var mt=document.querySelector('.hero-title'); if(mt)mt.setAttribute('data-rf-layout-title','true'); }
  if (family === 'lumeo') { var lt=document.querySelector('.hero-top'); if(lt)lt.setAttribute('data-rf-layout-top','true'); }
  if (family === 'skillforge') { var sf=hero.querySelectorAll(':scope > div'); for(var si=0;si<sf.length;si++){if(sf[si].classList.contains('max-w-7xl')){if(!hero.querySelector('[data-rf-layout-copy]'))sf[si].setAttribute('data-rf-layout-copy','true');else sf[si].setAttribute('data-rf-layout-footer','true');}} }
  if (family === 'talentpulse' && hero) { var tp=hero.querySelector('.max-w-4xl'); if(tp)tp.setAttribute('data-rf-layout-copy','true'); var car=hero.querySelector('#hero-carousel'); if(car)(car.parentElement||car).setAttribute('data-rf-layout-gallery','true'); }

  var layoutNames = {
    kyvora:['Bawaan','Kiri bawah','Tengah bawah','Kanan bawah','Kiri + visual','Kanan + visual','Kiri atas','Tengah atas','Kolom editorial','Judul lebar'],
    vantiro:['Bawaan','Kiri editorial','Kanan editorial','Copy kiri, arena kanan','Copy kanan, arena kiri','Bawah kiri dramatis','Atas kiri ringkas','Tengah tinggi','Kolom kiri sempit','Bawah tengah lebar'],
    skillforge:['Bawaan','Kiri bertumpuk','Kanan bertumpuk','Split kiri','Split kanan','Tengah ringkas','Kiri bawah','Kanan bawah','Judul lebar','Kartu copy kiri'],
    talentpulse:['Bawaan','Copy kiri, galeri kanan','Copy kanan, galeri kiri','Editorial, galeri bawah','Tengah ringkas','Judul lebar kiri','Galeri lebar tengah','Badge dan copy kiri','Galeri kiri, copy kanan','CTA tengah'],
    mentava:['Bawaan','Judul rata kiri','Judul bertumpuk tengah','Copy banner kiri','Copy banner kanan','Pills vertikal','Copy di bawah','Mentor kanan, copy kiri','Kolom editorial','Banner kompak'],
    lumeo:['Bawaan','Judul kiri, founder kanan','Judul dan founder bertumpuk','Heading kiri, kartu kanan','Heading kanan, kartu kiri','Kartu rata tengah','Heading tengah','Founder kiri, judul kanan','Banner split seimbang','Showcase kompak']
  };
  function layoutCss(i) {
    if (!i) return '';
    var copy='[data-rf-layout-copy]', gallery='[data-rf-layout-gallery]', heroSel='[data-rf-layout-hero]';
    if(family==='kyvora') return '.hero[data-rf-layout-hero] .hero-body{'+[
      '', 'margin:0 auto 0 5vw!important;text-align:left!important;max-width:650px!important', 'margin:0 auto!important;text-align:center!important;max-width:900px!important', 'margin:0 5vw 0 auto!important;text-align:right!important;max-width:650px!important', 'width:48%!important;margin:0 auto 0 5vw!important;text-align:left!important', 'width:48%!important;margin:0 5vw 0 auto!important;text-align:right!important', 'padding-top:12vh!important;margin:0 auto auto 5vw!important;text-align:left!important', 'padding-top:10vh!important;margin:0 auto auto!important;text-align:center!important', 'width:40%!important;margin:0 auto 8vh 5vw!important;text-align:left!important', 'width:90%!important;margin:0 auto!important;text-align:center!important'
    ][i]+'}';
    if(family==='vantiro') return '[data-rf-layout-hero] .hero-copy{'+[
      '', 'margin:0 auto 0 5vw!important;text-align:left!important;padding-top:145px!important', 'margin:0 5vw 0 auto!important;text-align:right!important;padding-top:145px!important', 'width:48%!important;margin-left:4vw!important;text-align:left!important', 'width:48%!important;margin-left:auto!important;margin-right:4vw!important;text-align:right!important', 'margin: auto auto 115px 5vw!important;text-align:left!important', 'margin:0 auto auto 5vw!important;padding-top:120px!important;text-align:left!important', 'margin:0 auto auto!important;padding-top:105px!important;text-align:center!important', 'width:40%!important;margin:0 auto 0 6vw!important;text-align:left!important', 'margin:0 auto!important;padding-top:205px!important;text-align:center!important'
    ][i]+'}'+(i===3||i===5||i===8?'.stage .ring{left:72%!important}':i===4?'.stage .ring{left:28%!important}':'');
    if(family==='skillforge') { var targets=[copy,copy,copy,copy,copy,copy,copy,copy,copy,copy]; var css=[
      '', 'margin:0 auto 0 0!important;text-align:left!important;max-width:56vw!important', 'margin:0 0 0 auto!important;text-align:right!important;max-width:56vw!important', 'grid-column:1!important;grid-row:1!important;margin:0!important;text-align:left!important', 'grid-column:2!important;grid-row:1!important;margin:0 0 0 auto!important;text-align:right!important', 'margin:0 auto!important;text-align:center!important;max-width:780px!important', 'margin-top:5vh!important;margin-right:auto!important;text-align:left!important;max-width:58vw!important', 'margin-top:5vh!important;margin-left:auto!important;text-align:right!important;max-width:58vw!important', 'max-width:100%!important;text-align:left!important', 'margin:0!important;padding:28px!important;max-width:620px!important;text-align:left!important;border-radius:24px!important;background:rgba(10,10,12,.62)!important'
    ]; var result=heroSel+' '+targets[i]+'{'+css[i]+'}'; if(i===3||i===4)result+=heroSel+'{display:grid!important;grid-template-columns:1fr 1fr!important;align-items:center!important}'+heroSel+' [data-rf-layout-footer]{grid-column:1/-1!important;grid-row:2!important}'; if(i===6||i===7)result+=heroSel+' [data-rf-layout-footer]{margin-top:auto!important}';return result; }
    if(family==='talentpulse') { var rules=[
      '', heroSel+'{display:grid!important;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)!important;align-items:center!important;gap:3vw!important;text-align:left!important}'+copy+'{grid-column:1!important;text-align:left!important;margin:0!important}'+gallery+'{grid-column:2!important;margin:0!important}',
      heroSel+'{display:grid!important;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr)!important;align-items:center!important;gap:3vw!important}'+copy+'{grid-column:2!important;grid-row:1!important;text-align:left!important;margin:0!important}'+gallery+'{grid-column:1!important;grid-row:1!important;margin:0!important}',
      heroSel+'{text-align:left!important}'+copy+'{margin:0 auto 0 0!important;text-align:left!important;max-width:58vw!important}'+gallery+'{max-width:none!important;margin-top:7vh!important}',
      heroSel+'{text-align:center!important;padding-top:3vh!important;padding-bottom:4vh!important}'+copy+'{max-width:760px!important;margin:0 auto!important}'+gallery+'{margin-top:5vh!important}',
      heroSel+'{text-align:left!important}'+copy+'{max-width:100%!important;margin:0!important}'+copy+' h1{max-width:100%!important;text-align:left!important}'+gallery+'{margin-top:5vh!important}',
      heroSel+'{text-align:center!important}'+copy+'{margin:0 auto!important;max-width:900px!important}'+gallery+'{max-width:100%!important;margin-top:8vh!important}',
      heroSel+'{text-align:left!important}'+copy+'{margin:0 auto 0 0!important;text-align:left!important}'+gallery+'{margin-top:5vh!important}',
      heroSel+'{display:grid!important;grid-template-columns:1fr 1fr!important;align-items:center!important;gap:2vw!important}'+gallery+'{grid-column:1!important;grid-row:1!important}'+copy+'{grid-column:2!important;grid-row:1!important;margin:0!important;text-align:left!important}',
      heroSel+'{text-align:center!important}'+copy+'{margin:0 auto!important;max-width:850px!important}'+copy+' .pt-4{justify-content:center!important}'+gallery+'{margin-top:6vh!important}'
    ]; return rules[i]; }
    if(family==='mentava') return [ '', '.hero-title{flex-direction:column!important;align-items:flex-start!important}.hero-title h1{text-align:left!important}', '.hero-title{justify-content:center!important;text-align:center!important}.hero-banner{text-align:center!important}.hero-mid{margin:auto!important}', '[data-rf-layout-hero]{align-items:flex-start!important;text-align:left!important}.hero-mid{margin-left:0!important;margin-right:auto!important}', '[data-rf-layout-hero]{align-items:flex-end!important;text-align:right!important}.hero-mid{margin-left:auto!important;margin-right:0!important}.hero-bottom{flex-direction:row-reverse!important}', '[data-rf-layout-hero]{display:grid!important;grid-template-columns:180px 1fr!important}.hero-pills{grid-row:1/-1!important;flex-direction:column!important}.hero-mid{grid-column:2!important}', '[data-rf-layout-hero]{justify-content:flex-end!important}.hero-mid{order:2!important;margin-top:auto!important}.hero-bottom{margin-top:30px!important}', '[data-rf-layout-hero]{display:grid!important;grid-template-columns:1.2fr .8fr!important}.hero-pills{grid-column:1/-1!important}.hero-mid{grid-column:1!important}.hero-bottom{grid-column:2!important;grid-row:2/4!important}', '.hero-title{justify-content:flex-start!important;gap:3vw!important}.hero-banner{min-height:470px!important}', '[data-rf-layout-hero]{min-height:420px!important;padding:22px!important}.hero-mid{padding-top:18px!important}' ][i];
    if(family==='lumeo') return [ '', '[data-rf-layout-top]{align-items:center!important}.hero-top .brand-title{margin-right:auto!important}', '[data-rf-layout-top]{flex-direction:column!important;align-items:flex-start!important;gap:24px!important}.hero-top>div:last-child{display:flex!important;gap:20px!important}', '[data-rf-layout-hero]{display:grid!important;grid-template-columns:1fr .8fr!important;grid-template-rows:auto 1fr!important}.hero-avatars,.avatars-row{grid-column:1/-1!important}.hero-heading{grid-column:1!important;grid-row:2!important}.hero-cards{grid-column:2!important;grid-row:2!important;flex-direction:column!important}', '[data-rf-layout-hero]{display:grid!important;grid-template-columns:.8fr 1fr!important;grid-template-rows:auto 1fr!important}.avatars-row{grid-column:1/-1!important}.hero-heading{grid-column:2!important;grid-row:2!important}.hero-cards{grid-column:1!important;grid-row:2!important;flex-direction:column!important}', '[data-rf-layout-hero]{align-items:center!important;text-align:center!important}.hero-heading,.avatars-row{margin-left:auto!important;margin-right:auto!important}.hero-cards{justify-content:center!important}', '[data-rf-layout-hero]{align-items:flex-start!important}.hero-heading{margin-left:auto!important;text-align:right!important;max-width:620px!important}.hero-social{left:32px!important;right:auto!important}', '[data-rf-layout-top]{justify-content:center!important;text-align:center!important}.hero-top .brand-title{margin:0 auto!important}.hero-top>div:last-child{margin:0 auto!important}', '[data-rf-layout-top]{flex-direction:row-reverse!important;align-items:center!important}.hero-top .brand-title{text-align:right!important}', '[data-rf-layout-hero]{display:grid!important;grid-template-columns:1fr 1fr!important;gap:18px!important}.avatars-row{grid-column:1!important}.hero-heading{grid-column:1!important}.hero-cards{grid-column:2!important;grid-row:1/3!important;flex-direction:column!important}' ][i];
    return '';
  }
  var layoutStyle=document.createElement('style');layoutStyle.id='__rf_layout_composition_style__';document.head.appendChild(layoutStyle);

  var paletteStyle = document.createElement('style');
  paletteStyle.id = '__rf_color_composition_style__';
  document.head.appendChild(paletteStyle);
  var picker = document.createElement('div');
  picker.id = '__rf_color_composition_picker__';
  picker.innerHTML = '<div class="rfcp-title">Kustomisasi hero <span>Perubahan berlaku pada pratinjau</span></div><div class="rfcp-tabs"><button type="button" data-tab="colors" aria-pressed="true">Warna</button><button type="button" data-tab="layouts" aria-pressed="false">Layout</button></div><div class="rfcp-grid" data-panel="colors"></div><div class="rfcp-grid rfcp-layout-grid" data-panel="layouts" hidden></div>';
  var grid = picker.querySelector('[data-panel="colors"]'), layoutGrid=picker.querySelector('[data-panel="layouts"]');
  var layoutIndex=0;
  function applyLayout(index){layoutIndex=index;layoutStyle.textContent=layoutCss(index);layoutGrid.querySelectorAll('button[data-layout]').forEach(function(b){b.setAttribute('aria-pressed',String(Number(b.dataset.layout)===index));});}
  var active = 0, hideTimer = 0;
  function apply(p, index) {
    if (index === 0) paletteStyle.textContent = '';
    else {
      var a=p.accent,a2=p.accent2,bg=p.bg,fg=p.fg,s=p.surface,m=p.muted,l=p.line,h=p.hero,he=p.heroEnd;
      var vars='--accent:'+a+'!important;--accent-orange:'+a+'!important;--brand-red:'+a+'!important;--brand-accent:'+a+'!important;--brandYellow:'+a+'!important;--bg:'+bg+'!important;--bg-soft:'+s+'!important;--fg:'+fg+'!important;--ink:'+fg+'!important;--ink-soft:'+m+'!important;--muted:'+m+'!important;--card:'+s+'!important;--soft:'+s+'!important;--line:'+l+'!important;--grey-bg:'+bg+'!important;--white:'+bg+'!important;--brandBg:'+bg+'!important;--brandCardBg:'+s+'!important;--brandDark:'+fg+'!important;--brandDarkCard:'+s+'!important;--brandYellowHover:'+a2+'!important;--brandTextMuted:'+m+'!important;--brand-border:'+l+'!important;--lime:'+a+'!important;--lime-soft:'+a2+'!important;--g1:'+s+'!important;--g2:'+bg+'!important;--mute:'+m+'!important;--blue:'+a+'!important;--gold:'+a2+'!important';
      var css=':root{'+vars+'}html[data-theme],html:not([data-theme="light"]){'+vars+'}body{background-color:'+bg+'!important;color:'+fg+'!important}.button-primary,.btn-primary,.cta-btn,.cta{background:'+a+'!important;color:#fff!important}';
      if(family==='kyvora')css+='.hero{background-color:'+h+'!important}.hero::before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(125deg,'+a+','+a2+');mix-blend-mode:color;opacity:.8}.hero-body,.hero nav{position:relative;z-index:3}.nav .cta,.btn.lime,.plan.pop .btn,.plan .pill{background:'+a+'!important;color:#fff!important}';
      if(family==='vantiro')css+='.hero{background-color:'+h+'!important}.hero::before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(120deg,'+a+','+a2+');mix-blend-mode:color;opacity:.88}.hero-copy{z-index:4!important}.nav{z-index:6!important}.rated{z-index:4!important}.nav .cta,.btn.lime,.btn.primary{background:'+a+'!important;color:#fff!important}';
      if(family==='mentava')css+='.hero-banner{background:radial-gradient(70% 90% at 80% 10%,'+a2+' 0%,transparent 65%),linear-gradient(125deg,'+h+','+he+')!important}.hero-mid h2{color:#fff!important}.pill-btn,.contact-card .avatar-init{background:'+a+'!important;color:#fff!important}';
      if(family==='lumeo')css+='.hero-banner{background:linear-gradient(120deg,'+h+' 0%,'+a+' 52%,'+he+' 100%)!important}.hero-heading{color:#fff!important}.hero-card{border-color:'+l+'}.hero-social span{background:'+a+'!important}';
      if(family==='skillforge')css+='.hero-bg{background-color:'+h+'!important;background-image:linear-gradient(135deg,rgba(0,0,0,.68),rgba(0,0,0,.82)),linear-gradient(120deg,'+h+','+a2+'),url("https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=2000")!important;background-blend-mode:normal,screen,normal}[class~="bg-brand-red"]{background:'+a+'!important}[class~="text-brand-accent"]{color:'+a2+'!important}';
      if(family==='talentpulse')css+='header{background:'+bg+'!important;color:'+fg+'!important}[class~="bg-brandYellow"]{background:'+a+'!important}[class~="text-brandYellow"]{color:'+a+'!important}[class~="bg-brandDark"]{background:'+fg+'!important}[class~="text-brandDark"]{color:'+fg+'!important}[class~="bg-brandCardBg"],[class~="bg-brandDarkCard"]{background:'+s+'!important}[class~="text-brandTextMuted"]{color:'+m+'!important}[data-rf-palette-hero]{background:'+s+'!important;color:'+fg+'!important}';
      paletteStyle.textContent=css;
    }
    grid.querySelectorAll('button[data-palette]').forEach(function (button) { button.setAttribute('aria-pressed', String(Number(button.dataset.palette) === index)); });
  }
  palettes.forEach(function (p, index) {
    var button=document.createElement('button');button.type='button';button.dataset.palette=String(index);button.setAttribute('aria-label','Pakai komposisi '+p.name);button.setAttribute('aria-pressed',String(index===0));
    button.innerHTML='<i><b style="background:'+p.accent+'"></b><b style="background:'+p.hero+'"></b><b style="background:'+p.bg+'"></b></i><span>'+p.name+'</span>';
    button.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();apply(p,index);});grid.appendChild(button);
  });
  (layoutNames[family]||layoutNames.kyvora).forEach(function(name,index){var b=document.createElement('button');b.type='button';b.dataset.layout=String(index);b.setAttribute('aria-label','Pakai layout '+name);b.setAttribute('aria-pressed',String(index===0));b.innerHTML='<span class="rfcp-layout-number">'+String(index+1).padStart(2,'0')+'</span><span>'+name+'</span>';b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();applyLayout(index);});layoutGrid.appendChild(b);});
  picker.querySelectorAll('[data-tab]').forEach(function(tab){tab.addEventListener('click',function(){var show=tab.dataset.tab==='layouts';picker.querySelectorAll('[data-tab]').forEach(function(t){t.setAttribute('aria-pressed',String(t===tab));});grid.hidden=show;layoutGrid.hidden=!show;});});
  var uiStyle=document.createElement('style');uiStyle.id='__rf_color_composition_ui_style__';uiStyle.textContent='#__rf_color_composition_picker__{position:fixed;z-index:2147483646;width:min(330px,calc(100vw - 24px));max-height:min(78vh,590px);overflow:auto;padding:12px;border:1px solid rgba(120,130,145,.35);border-radius:14px;background:rgba(18,22,28,.97);color:#f8fafc;box-shadow:0 12px 36px rgba(0,0,0,.32);font:12px/1.4 system-ui,sans-serif;backdrop-filter:blur(12px);display:none}#__rf_color_composition_picker__.visible{display:block}#__rf_color_composition_picker__ .rfcp-title{font-weight:700;margin:0 0 9px}#__rf_color_composition_picker__ .rfcp-title span{display:block;color:#9ca3af;font-size:10px;font-weight:400}#__rf_color_composition_picker__ .rfcp-tabs{display:flex;gap:6px;margin-bottom:9px}#__rf_color_composition_picker__ .rfcp-tabs button{flex:1}#__rf_color_composition_picker__ .rfcp-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}#__rf_color_composition_picker__ .rfcp-layout-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#__rf_color_composition_picker__ [hidden]{display:none!important}#__rf_color_composition_picker__ button{min-width:0;padding:6px 4px;border:1px solid #39414c;border-radius:8px;background:#202630;color:#e5e7eb;font:10px/1.25 system-ui,sans-serif;cursor:pointer}#__rf_color_composition_picker__ button[aria-pressed=true]{border-color:#83e0ba;box-shadow:0 0 0 1px #83e0ba}#__rf_color_composition_picker__ button i{display:flex;justify-content:center;margin:0 auto 4px}#__rf_color_composition_picker__ button i b{width:11px;height:11px;border:1px solid #ffffff55;border-radius:50%;margin-left:-2px}#__rf_color_composition_picker__ button span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#__rf_color_composition_picker__ .rfcp-layout-grid button{text-align:left;display:flex;align-items:center;gap:7px;min-height:32px}#__rf_color_composition_picker__ .rfcp-layout-number{color:#83e0ba;font-weight:700}[data-rf-palette-hero]:hover{outline:2px solid #83e0ba!important;outline-offset:2px}';
  document.head.appendChild(uiStyle);document.body.appendChild(picker);
  function show(){if(document.body.classList.contains('rf-clean-preview'))return;window.clearTimeout(hideTimer);picker.classList.add('visible');var r=hero.getBoundingClientRect(),w=picker.offsetWidth||330,h=picker.offsetHeight||260;picker.style.left=Math.max(10,Math.min(window.innerWidth-w-10,r.right-w-12))+'px';picker.style.right='auto';picker.style.top=Math.max(10,Math.min(window.innerHeight-h-10,r.top+12))+'px';}
  function hide(){window.clearTimeout(hideTimer);hideTimer=window.setTimeout(function(){if(picker.dataset.inside!=='1')picker.classList.remove('visible');},420);}
  document.addEventListener('mouseover',function(e){if(hero.contains(e.target))show();else if(!picker.contains(e.target))hide();},true);
  picker.addEventListener('mouseenter',function(){picker.dataset.inside='1';window.clearTimeout(hideTimer);});picker.addEventListener('mouseleave',function(){delete picker.dataset.inside;hide();});
})();
