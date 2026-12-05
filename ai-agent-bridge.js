(() => {
  const getParam = (key) => {
    try {
      return new URLSearchParams(window.location.search).get(key) || '';
    } catch {
      return '';
    }
  };

  const getInitialPrompt = () => {
    const fromUrl = getParam('prompt') || getParam('q');
    if (fromUrl.trim()) return fromUrl.trim();
    try {
      if (typeof window.name === 'string' && window.name.startsWith('RF_PROMPT:')) {
        const payload = window.name.slice('RF_PROMPT:'.length);
        window.name = '';
        if (payload.trim()) return payload.trim();
      }
    } catch {}
    try {
      const stored = sessionStorage.getItem('rf_pending_prompt') || '';
      if (stored) sessionStorage.removeItem('rf_pending_prompt');
      if (stored.trim()) return stored.trim();
    } catch {}
    return '';
  };

  const getChatTextarea = () =>
    document.querySelector('textarea#in') ||
    document.querySelector('textarea#inp') ||
    document.querySelector('textarea#input') ||
    document.querySelector('textarea#q') ||
    document.querySelector('textarea');

  const replaceTrailingText = (el, newText) => {
    if (!el) return;
    for (let i = el.childNodes.length - 1; i >= 0; i--) {
      const n = el.childNodes[i];
      if (n.nodeType === 3 && n.textContent.trim()) {
        n.textContent = (n.textContent.startsWith(' ') ? ' ' : '') + newText;
        return;
      }
    }
    el.appendChild(document.createTextNode(newText));
  };

  const injectThemeOverride = (cssText) => {
    let style = document.getElementById('rf-context-theme');
    if (!style) {
      style = document.createElement('style');
      style.id = 'rf-context-theme';
      document.head.appendChild(style);
    }
    style.textContent = cssText;
  };

  const setTextareaPrompt = (promptText) => {
    const textarea = getChatTextarea();
    if (!textarea) return;
    textarea.value = promptText;
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    textarea.focus();
  };

  const applyDomainContext = (ctx) => {
    if (!ctx) return;
    const aiName = /\bAI$/i.test(ctx.brand) ? ctx.brand : `${ctx.brand} AI`;
    const accent = ctx.accent || '#3b82f6';
    const cards = Array.isArray(ctx.cards) ? ctx.cards : [];
    const projects = Array.isArray(ctx.projects) ? ctx.projects : [];
    const roles = Array.isArray(ctx.roles) ? ctx.roles : [];

    document.title =
      ctx.tagline && ctx.tagline.toLowerCase().startsWith(ctx.brand.toLowerCase())
        ? ctx.tagline
        : `${ctx.brand} — ${ctx.tagline || 'AI Workspace'}`;

    // 1. Lumo layout (#dock + #mp + #pj)
    if (document.querySelector('#dock') && document.querySelector('#mp')) {
      const darkCss = ctx.isDark
        ? `html,body,.app,main{background:#0b101b!important;color:#f1f5f9!important}
           aside{background:#0f172a!important;border-color:#1e293b!important;color:#e2e8f0!important}
           .it,.chip,.cmp,.pop,#q,.sec .ib,.fc{background:#151d2e!important;color:#e2e8f0!important;border-color:#273248!important}
           .it:hover,.chip:hover{border-color:${accent}!important;background:#1b253b!important}
           #hero p,.lb,.sec,#in::placeholder{color:#94a3b8!important}
           .user{background:linear-gradient(90deg,#172033,#1e293b)!important;color:#f1f5f9!important}
           #upg{background:#0f172a!important;color:#f8fafc!important}
           .ub{background:#1e293b!important;color:#f8fafc!important}`
        : '';
      injectThemeOverride(
        `:root{--ac:${accent}!important}
         #hero h1{background:linear-gradient(90deg,${accent},${accent}cc)!important;-webkit-background-clip:text!important;background-clip:text!important;color:transparent!important}
         .send.on{background:${accent}!important}
         ${darkCss}`,
      );

      replaceTrailingText(document.querySelector('aside .logo'), ctx.shortBrand);
      const h1 = document.querySelector('#hero h1');
      if (h1) h1.textContent = aiName;
      const p = document.querySelector('#hero p');
      if (p) p.textContent = ctx.description;
      const inp = document.querySelector('textarea#in');
      if (inp) inp.placeholder = ctx.placeholder;
      const up = document.querySelector('#up');
      if (up) up.textContent = `${ctx.shortBrand} Pro`;
      const sys = document.querySelector('#sys');
      if (sys && ctx.systemPrompt) {
        sys.value = ctx.systemPrompt;
        sys.dispatchEvent(new Event('change', { bubbles: true }));
      }

      document.querySelectorAll('#pj button[data-p]').forEach((btn, idx) => {
        if (!projects[idx]) return;
        const g = btn.querySelector('.g');
        if (g) g.textContent = projects[idx];
      });

      const chipsWrap = document.querySelector('.chips');
      if (chipsWrap && cards.length) {
        chipsWrap.innerHTML = '';
        cards.slice(0, 4).forEach((c) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'chip';
          btn.textContent = `✦ ${c.title}`;
          btn.onclick = () => setTextareaPrompt(c.prompt);
          chipsWrap.appendChild(btn);
        });
      }
      return;
    }

    // 2. Nara layout (#stage + #plist + textarea#inp)
    if (document.querySelector('#stage') && document.querySelector('#plist')) {
      document.documentElement.dataset.theme = ctx.isDark ? 'dark' : 'light';
      document.querySelectorAll('.theme button').forEach((b) => {
        b.classList.toggle('on', b.dataset.t === (ctx.isDark ? 'dark' : 'light'));
      });
      injectThemeOverride(
        `:root{--btn:${accent}!important;--user:${accent}!important;--userink:#ffffff!important}
         .logo i{background:linear-gradient(135deg,${accent},${accent}aa)!important}`,
      );

      replaceTrailingText(document.querySelector('aside .logo'), ctx.shortBrand);
      const titleEl = document.querySelector('#title');
      if (titleEl) titleEl.textContent = aiName;
      const wh1 = document.querySelector('.welcome h1');
      if (wh1) wh1.textContent = aiName;
      const wp = document.querySelector('.welcome p');
      if (wp) wp.textContent = ctx.description;
      const inp = document.querySelector('textarea#inp');
      if (inp) inp.placeholder = ctx.placeholder;
      const foot = document.querySelector('.foot');
      if (foot) foot.textContent = `${aiName} · Powered by Runnerflo.`;
      const sSys = document.querySelector('#s-sys');
      if (sSys && ctx.systemPrompt) sSys.value = ctx.systemPrompt;

      const cardColors = ['#fde7c8', '#d6ecff', '#d9f5d0', '#fbd5e8'];
      const cardIcons = ['✦', '◈', '⚡', '⌘'];
      document.querySelectorAll('.welcome .cards .card').forEach((card, idx) => {
        const item = cards[idx];
        if (!item) return;
        card.innerHTML = `<b style="background:${cardColors[idx % 4]};color:#111827">${cardIcons[idx % 4]}</b><span>${item.title}</span><em>＋</em>`;
        card.onclick = () => setTextareaPrompt(item.prompt);
      });

      const promptsBtn = document.querySelector('#prompts');
      const pop = document.querySelector('#pop');
      if (promptsBtn && pop && cards.length) {
        promptsBtn.onclick = (e) => {
          e.stopPropagation();
          pop.innerHTML = '';
          cards.slice(0, 5).forEach((c) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = `${c.title}: ${c.desc}`;
            b.onclick = () => {
              pop.classList.remove('show');
              setTextareaPrompt(c.prompt);
            };
            pop.appendChild(b);
          });
          pop.classList.toggle('show');
        };
      }
      return;
    }

    // 3. Narasi layout (#win + #suggest + textarea#input)
    if (document.querySelector('#win') && document.querySelector('#suggest')) {
      const darkCss = ctx.isDark
        ? `:root{--bg:#0d101b;--card:#151b2b;--ink:#eef2ff;--muted:#94a3b8;--line:#253047;--brand-soft:${accent}26}`
        : `:root{--brand-soft:${accent}1a}`;
      injectThemeOverride(
        `${darkCss}
         :root{--brand:${accent}!important;--user:${accent}!important}`,
      );

      replaceTrailingText(document.querySelector('#menuBtn'), ctx.shortBrand);
      const navLinks = document.querySelectorAll('header nav a');
      const navLabels = [projects[0] || 'Workspace', projects[1] || 'Flows', 'API Docs'];
      navLinks.forEach((a, i) => {
        if (navLabels[i]) a.textContent = navLabels[i];
      });
      const h1 = document.querySelector('#hero h1');
      if (h1) h1.textContent = `Chat with ${aiName}`;
      const hp = document.querySelector('#hero p');
      if (hp) hp.textContent = ctx.description;
      const sh2 = document.querySelector('#suggest h2');
      if (sh2) sh2.textContent = `Suggested ${ctx.brand} prompts`;
      const inp = document.querySelector('textarea#input');
      if (inp) inp.placeholder = ctx.placeholder;

      const chipsEl = document.querySelector('#chips');
      if (chipsEl && cards.length) {
        chipsEl.innerHTML = '';
        cards.slice(0, 5).forEach((c) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'chip';
          btn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg><span>${c.title}</span>`;
          btn.onclick = () => setTextareaPrompt(c.prompt);
          chipsEl.appendChild(btn);
        });
      }
      return;
    }

    // 4. Nova layout (#cards + select#role + textarea#q)
    if (document.querySelector('#cards') && document.querySelector('select#role')) {
      document.documentElement.setAttribute('data-theme', ctx.isDark ? 'dark' : 'light');
      injectThemeOverride(
        `:root{--brand:${accent}!important;--brand-soft:${accent}22!important}`,
      );

      const topH1 = document.querySelector('.top h1');
      if (topH1) topH1.textContent = `${aiName} — ${projects[0] || 'Workspace'}`;
      const helloSpan = document.querySelector('.hello span');
      if (helloSpan) helloSpan.textContent = `Hi, I'm ${aiName}. Ready for ${projects.join(' & ').toLowerCase() || ctx.tagline}.`;

      const roleSel = document.querySelector('select#role');
      if (roleSel && roles.length) {
        roleSel.innerHTML = roles.map((r) => `<option value="${r}">${r}</option>`).join('');
      }
      const emptyH2 = document.querySelector('.empty h2');
      if (emptyH2) emptyH2.textContent = aiName;
      const emptyP = document.querySelector('.empty p');
      if (emptyP) emptyP.textContent = ctx.description;
      const qInp = document.querySelector('textarea#q');
      if (qInp) qInp.placeholder = ctx.placeholder;

      document.querySelectorAll('#cards .card').forEach((card, idx) => {
        const item = cards[idx];
        if (!item) return;
        const b = card.querySelector('b');
        const sm = card.querySelector('small');
        if (b) b.textContent = item.title;
        if (sm) sm.textContent = item.desc;
        card.onclick = () => setTextareaPrompt(item.prompt);
      });
      return;
    }

    // 5. Lumi layout (#sugWrap + #modelBtn + textarea#input)
    if (document.querySelector('#sugWrap') && document.querySelector('#modelBtn')) {
      document.documentElement.dataset.theme = ctx.isDark ? 'dark' : 'light';
      injectThemeOverride(
        `:root{--acc:${accent}!important;--accsoft:${accent}22!important}
         .brand .logo,.send,.orb{background:linear-gradient(135deg,${accent}bb,${accent})!important}`,
      );

      replaceTrailingText(document.querySelector('aside .brand'), ctx.shortBrand);
      const modelName = document.querySelector('#modelName');
      if (modelName) modelName.textContent = `${ctx.shortBrand} Pro`;
      const homeH1 = document.querySelector('.home h1');
      if (homeH1) homeH1.innerHTML = `<span>${aiName}</span><br> ${ctx.tagline}`;
      const homeP = document.querySelector('.home p');
      if (homeP) homeP.textContent = ctx.description;
      const inp = document.querySelector('textarea#input');
      if (inp) inp.placeholder = ctx.placeholder;
      const footSpan = document.querySelector('.foot span');
      if (footSpan) footSpan.textContent = `${aiName} · Powered by Runnerflo.`;

      document.querySelectorAll('#sugWrap .sug button').forEach((btn, idx) => {
        const item = cards[idx];
        if (!item) return;
        const b = btn.querySelector('b');
        const sm = btn.querySelector('small');
        if (b) b.textContent = item.title;
        if (sm) sm.textContent = item.desc;
        btn.onclick = () => setTextareaPrompt(item.prompt);
      });
    }
  };

  const resolveContext = async () => {
    if (window.__RF_LANDING_CONTEXT__) return window.__RF_LANDING_CONTEXT__;
    const tplKey = getParam('template');
    if (!tplKey) return null;
    try {
      const res = await fetch('/landing-contexts.json');
      if (!res.ok) return null;
      const map = await res.json();
      return map[tplKey] || map[`edtech-${tplKey}`] || null;
    } catch {
      return null;
    }
  };

  const applyBridge = async () => {
    const ctx = await resolveContext();
    if (ctx) {
      applyDomainContext(ctx);
    }

    const prompt = getInitialPrompt();
    if (prompt) {
      setTextareaPrompt(prompt);
    }

    const ret = getParam('return');
    const backUrl = ret && ret.startsWith('/') ? ret : '';
    if (backUrl && !document.getElementById('rf-agent-back-pill')) {
      const a = document.createElement('a');
      a.id = 'rf-agent-back-pill';
      a.href = backUrl;
      a.textContent = ctx ? `← Kembali ke ${ctx.shortBrand}` : '← Kembali ke Landing Page';
      a.style.cssText = [
        'position:fixed',
        'top:10px',
        'left:50%',
        'transform:translateX(-50%)',
        'z-index:9999',
        'display:inline-flex',
        'align-items:center',
        'gap:6px',
        'padding:6px 12px',
        'border-radius:999px',
        'background:rgba(15,23,42,0.88)',
        'color:#fff',
        'font:600 11.5px/1 ui-sans-serif,system-ui,sans-serif',
        'text-decoration:none',
        'box-shadow:0 8px 24px rgba(15,23,42,0.22)',
        'backdrop-filter:blur(8px)',
      ].join(';');
      document.body.appendChild(a);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { void applyBridge(); }, { once: true });
  } else {
    void applyBridge();
  }
})();
