(() => {
  const CHAT_ID = 'runnerflo-hero-chat';

  const AGENTS = {
    lumo: { id: 'lumo', name: 'Lumo UI', role: 'Minimal Workspace Chat', url: '/ai-agents/lumo.html' },
    nara: { id: 'nara', name: 'Nara UI', role: '3-Column Project Chat', url: '/ai-agents/nara-chat.html' },
    'nara-chat': { id: 'nara', name: 'Nara UI', role: '3-Column Project Chat', url: '/ai-agents/nara-chat.html' },
    narasi: { id: 'narasi', name: 'Narasi UI', role: 'Focused Center Orb Chat', url: '/ai-agents/narasi.html' },
    nova: { id: 'nova', name: 'Nova UI', role: 'Command Console Chat', url: '/ai-agents/nova-chat.html' },
    'nova-chat': { id: 'nova', name: 'Nova UI', role: 'Command Console Chat', url: '/ai-agents/nova-chat.html' },
    lumi: { id: 'lumi', name: 'Lumi UI', role: 'Soft Canvas Chat', url: '/ai-agents/lumi.html' },
  };

  const inferTemplateId = () => {
    try {
      if (window.__RF_PAIRED_AGENT__?.fromTemplateId) {
        return window.__RF_PAIRED_AGENT__.fromTemplateId;
      }
      const params = new URLSearchParams(window.location.search);
      const explicit = params.get('template');
      if (explicit) return explicit;
      const path = window.location.pathname || '';
      const rawSlug = decodeURIComponent(path.split('/').pop() || '').replace(/\.html$/i, '');
      if (path.includes('/edtech-templates/') && rawSlug) {
        return `edtech-${rawSlug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
      }
      if (rawSlug) return rawSlug;
    } catch {}
    return '';
  };

  const resolvePairedAgent = (slot) => {
    const winAgent = window.__RF_PAIRED_AGENT__;
    if (winAgent && (winAgent.url || winAgent.id)) {
      const base = AGENTS[(winAgent.id || '').toLowerCase()] || {};
      return {
        id: winAgent.id || base.id || 'custom',
        name: winAgent.name || base.name || 'SaaS AI Workspace',
        role: winAgent.role || base.role || '',
        url: winAgent.url || base.url,
        origin: winAgent.origin || '',
        embeddedHtml: winAgent.embeddedHtml || '',
        context: winAgent.context || null,
      };
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const qAgent = (params.get('agent') || params.get('ai') || '').toLowerCase().trim();
      if (qAgent && AGENTS[qAgent]) return AGENTS[qAgent];
    } catch {}

    const attrId = (slot?.getAttribute('data-agent') || '').toLowerCase().trim();
    if (attrId && AGENTS[attrId]) return AGENTS[attrId];

    const attrUrl = slot?.getAttribute('data-agent-url');
    if (attrUrl) {
      return {
        id: attrId || 'custom',
        name: slot.getAttribute('data-agent-name') || 'SaaS AI Workspace',
        role: slot.getAttribute('data-agent-role') || '',
        url: attrUrl,
      };
    }

    return null;
  };

  const launchPairedAgent = (agent, promptText, templateId) => {
    const text = (promptText || '').trim();
    try {
      if (text) sessionStorage.setItem('rf_pending_prompt', text);
      else sessionStorage.removeItem('rf_pending_prompt');
    } catch {}

    if (agent.embeddedHtml && window.location.protocol === 'file:') {
      try {
        window.name = text ? `RF_PROMPT:${text}` : '';
        const binary = atob(agent.embeddedHtml);
        const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
        const decoded = new TextDecoder().decode(bytes);
        document.open();
        document.write(decoded);
        document.close();
        return;
      } catch {}
    }

    const fallbackOrigin =
      agent.origin ||
      (window.location.origin &&
      window.location.origin !== 'null' &&
      !window.location.protocol.startsWith('blob')
        ? window.location.origin
        : 'https://runnerflo-edtech-studio.pages.dev');

    const dest = new URL(agent.url, fallbackOrigin);
    if (templateId) dest.searchParams.set('template', templateId);
    if (text) dest.searchParams.set('prompt', text);
    if (
      window.location.origin &&
      window.location.origin !== 'null' &&
      !window.location.protocol.startsWith('blob') &&
      window.location.pathname
    ) {
      dest.searchParams.set('return', window.location.pathname + window.location.search);
    }
    window.location.href = dest.toString();
  };

  const injectStyles = () => {
    if (document.getElementById(`${CHAT_ID}-styles`)) return;
    const style = document.createElement('style');
    style.id = `${CHAT_ID}-styles`;
    style.textContent = `
      [data-rf-hero-chat]{width:100%;display:block;box-sizing:border-box}
      .rf-hero-chat{position:relative;z-index:20;width:min(var(--rf-chat-max,720px),100%);margin:24px auto 0;box-sizing:border-box;text-align:left;font-family:ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#172033}
      .rf-hero-chat--left{margin-left:0;margin-right:auto}
      .rf-hero-chat--floating{position:absolute;z-index:30;left:50%;bottom:24px;transform:translateX(-50%);width:min(760px,calc(100% - 40px));margin:0}
      .rf-hero-chat__panel{min-height:108px;padding:14px 16px 12px;border:2px solid rgba(15,23,42,.10);border-radius:22px;background:rgba(255,255,255,.96);box-shadow:0 18px 46px rgba(15,23,42,.16),0 0 0 4px rgba(148,163,184,.16);backdrop-filter:blur(14px);transition:border-color .2s ease,box-shadow .2s ease}
      .rf-hero-chat__panel:focus-within{border-color:rgba(59,130,246,.55);box-shadow:0 20px 50px rgba(15,23,42,.20),0 0 0 4px rgba(59,130,246,.18)}
      .rf-hero-chat--compact .rf-hero-chat__panel{min-height:88px;padding:12px 14px 10px;border-radius:18px}
      .rf-hero-chat--dark{color:#f8fafc}
      .rf-hero-chat--dark .rf-hero-chat__panel{border-color:rgba(255,255,255,.18);background:rgba(15,23,42,.82);box-shadow:0 20px 52px rgba(0,0,0,.42),0 0 0 1px rgba(255,255,255,.08)}
      .rf-hero-chat--dark .rf-hero-chat__panel:focus-within{border-color:rgba(99,102,241,.65);box-shadow:0 22px 54px rgba(0,0,0,.5),0 0 0 3px rgba(99,102,241,.24)}
      .rf-hero-chat textarea{display:block;width:100%;min-height:46px;padding:0;resize:none;border:0;outline:0;background:transparent;color:inherit;font:500 14.5px/1.45 inherit;box-sizing:border-box}
      .rf-hero-chat--compact textarea{min-height:32px;font-size:14px}
      .rf-hero-chat textarea::placeholder{color:#64748b}
      .rf-hero-chat--dark textarea::placeholder{color:#94a3b8}
      .rf-hero-chat__actions{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px}.rf-hero-chat__left,.rf-hero-chat__right{display:flex;align-items:center;gap:8px;min-width:0}
      .rf-hero-chat button,.rf-hero-chat label{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:34px;height:34px;border:0;border-radius:50%;background:rgba(15,23,42,.06);color:#1e293b;font:600 20px/1 inherit;cursor:pointer;transition:transform .18s ease,background .18s ease}
      .rf-hero-chat--dark button,.rf-hero-chat--dark label{background:rgba(255,255,255,.10);color:#e2e8f0}
      .rf-hero-chat button:hover,.rf-hero-chat label:hover{background:rgba(15,23,42,.12);transform:translateY(-1px)}
      .rf-hero-chat--dark button:hover,.rf-hero-chat--dark label:hover{background:rgba(255,255,255,.18)}
      .rf-hero-chat__send{background:#0f172a!important;color:#fff!important;font-size:16px!important}
      .rf-hero-chat--dark .rf-hero-chat__send{background:#ffffff!important;color:#0f172a!important}
      .rf-hero-chat__agent-pill{width:auto!important;height:30px!important;padding:0 11px!important;border-radius:999px!important;font:600 11.5px/1 inherit!important;gap:6px;background:rgba(37,99,235,.12)!important;color:#1d4ed8!important;white-space:nowrap}
      .rf-hero-chat--dark .rf-hero-chat__agent-pill{background:rgba(99,102,241,.24)!important;color:#c7d2fe!important}
      .rf-hero-chat__status{max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#64748b;font-size:12px;font-weight:500}
      .rf-hero-chat--dark .rf-hero-chat__status{color:#94a3b8}
      .rf-mobile-safe{overflow-x:hidden}.rf-mobile-safe img,.rf-mobile-safe svg{max-width:100%}
      @media(max-width:720px){.rf-hero-chat{width:100%;margin-top:18px}.rf-hero-chat--floating{position:relative;left:auto;bottom:auto;transform:none;width:calc(100% - 28px);margin:18px auto 0}.rf-hero-chat__panel{min-height:92px;padding:12px 13px;border-radius:18px}.rf-hero-chat textarea{min-height:38px;font-size:14px}.rf-hero-chat__status{max-width:165px;font-size:11px}}
    `;
    document.head.appendChild(style);
  };

  const findFallbackHero = () => {
    const selectors = [
      '.hero',
      '#hero',
      '[data-hero]',
      'header[class*="hero"]',
      'main > section:first-of-type',
      'body > section:first-of-type',
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    return null;
  };

  const wireNativeGameComposer = (composer, agent, templateId) => {
    const textarea = composer.querySelector('textarea');
    const bar = composer.querySelector('.game-ai-composer__bar');
    const ctxBrand = agent?.context?.brand || 'Vantiro AI';
    if (agent && textarea) {
      textarea.placeholder = `Tanya ${ctxBrand} — ketik prompt lalu tekan Enter atau klik ↑…`;
    }
    if (agent && bar && !bar.querySelector('.rf-native-agent-pill')) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'rf-native-agent-pill';
      pill.textContent = `⚡ Open ${ctxBrand} Chat →`;
      pill.style.cssText = 'border:0;border-radius:999px;padding:6px 12px;font:600 12px/1 inherit;background:rgba(15,23,42,.08);color:#0f172a;cursor:pointer;margin-left:auto;';
      pill.addEventListener('click', () => launchPairedAgent(agent, textarea?.value || '', templateId));
      const sendBtn = bar.querySelector('button[type="submit"]');
      if (sendBtn) bar.insertBefore(pill, sendBtn);
      else bar.appendChild(pill);
    }

    const sendBtn = bar?.querySelector('button[type="submit"]');
    if (sendBtn && agent) {
      sendBtn.addEventListener('click', (event) => {
        event.preventDefault();
        launchPairedAgent(agent, textarea?.value || '', templateId);
      });
    }

    if (textarea) {
      textarea.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
          event.preventDefault();
          if (agent) launchPairedAgent(agent, textarea.value, templateId);
        }
      });
    }

    composer.addEventListener('submit', (event) => {
      event.preventDefault();
      if (agent) launchPairedAgent(agent, textarea?.value || '', templateId);
    });
  };

  const init = () => {
    document.documentElement.classList.add('rf-mobile-safe');
    injectStyles();
    if (document.getElementById(CHAT_ID)) return;

    const slot = document.querySelector('[data-rf-hero-chat]');
    const pairedAgent = resolvePairedAgent(slot);
    const templateId = inferTemplateId();

    const nativeComposer = !slot ? document.querySelector('.game-ai-composer') : null;
    if (nativeComposer) {
      wireNativeGameComposer(nativeComposer, pairedAgent, templateId);
      return;
    }

    const target = slot || findFallbackHero();
    if (!target) return;

    if (!slot && getComputedStyle(target).position === 'static') {
      target.style.position = 'relative';
    }

    const theme = slot?.getAttribute('data-theme') || 'light';
    const align = slot?.getAttribute('data-align') || 'center';
    const compact = slot?.getAttribute('data-compact') === 'true';
    const maxWidth = slot?.getAttribute('data-max-width');
    const basePlaceholder = slot?.getAttribute('data-placeholder') || 'Describe the AI workflow or SaaS product you want to build…';
    const ctxBrand = pairedAgent?.context?.brand || document.title.split(/[—–-]/)[0]?.trim() || 'SaaS AI';
    const placeholder = pairedAgent
      ? `Tanya ${ctxBrand} — tekan Enter atau klik ↑ untuk masuk ke workspace…`
      : basePlaceholder;
    const defaultStatus = pairedAgent
      ? `${ctxBrand} AI siap · Enter atau klik ↑`
      : slot?.getAttribute('data-status') || 'Attach a UI mockup, screenshot, or asset';

    const chat = document.createElement('form');
    chat.id = CHAT_ID;
    chat.className = [
      'rf-hero-chat',
      slot ? '' : 'rf-hero-chat--floating',
      theme === 'dark' ? 'rf-hero-chat--dark' : '',
      align === 'left' ? 'rf-hero-chat--left' : '',
      compact ? 'rf-hero-chat--compact' : '',
    ].filter(Boolean).join(' ');

    if (maxWidth) {
      chat.style.setProperty('--rf-chat-max', maxWidth);
    }

    const agentPillHtml = pairedAgent
      ? `<button type="button" class="rf-hero-chat__agent-pill" title="Buka ${ctxBrand} AI Chat"><span aria-hidden="true">⚡</span><span>Open AI Chat →</span></button>`
      : '';

    chat.innerHTML = `
      <div class="rf-hero-chat__panel">
        <textarea aria-label="Describe your AI workflow" placeholder="${placeholder.replace(/"/g, '&quot;')}"></textarea>
        <div class="rf-hero-chat__actions">
          <div class="rf-hero-chat__left"><label title="Attach reference" aria-label="Attach reference">＋<input type="file" accept="image/*" hidden></label><span class="rf-hero-chat__status">${defaultStatus}</span></div>
          <div class="rf-hero-chat__right">${agentPillHtml}<button type="button" class="rf-hero-chat__voice" title="Voice input" aria-label="Voice input">♩</button><button class="rf-hero-chat__send" type="submit" title="Send prompt" aria-label="Send prompt">↑</button></div>
        </div>
      </div>`;

    const textarea = chat.querySelector('textarea');
    const file = chat.querySelector('input[type="file"]');
    const status = chat.querySelector('.rf-hero-chat__status');
    const voiceBtn = chat.querySelector('.rf-hero-chat__voice');
    const agentBtn = chat.querySelector('.rf-hero-chat__agent-pill');

    file.addEventListener('change', () => {
      status.textContent = file.files?.[0]?.name || defaultStatus;
    });
    voiceBtn.addEventListener('click', () => {
      status.textContent = pairedAgent
        ? `Voice ready for ${ctxBrand} — ketik & tekan Enter`
        : 'Voice input ready — describe your AI flow.';
      textarea.focus();
    });

    if (agentBtn && pairedAgent) {
      agentBtn.addEventListener('click', () => {
        launchPairedAgent(pairedAgent, textarea.value, templateId);
      });
    }

    textarea.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        if (typeof chat.requestSubmit === 'function') chat.requestSubmit();
        else chat.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
    });

    chat.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = textarea.value.trim();
      if (pairedAgent) {
        status.textContent = `Membuka ${ctxBrand} AI…`;
        launchPairedAgent(pairedAgent, text, templateId);
        return;
      }
      status.textContent = text
        ? 'Prompt queued — pasangkan di Flow Engine untuk menjalankan AI UI.'
        : 'Pilih SaaS AI UI di Flow Engine atau tulis prompt terlebih dahulu.';
    });

    target.appendChild(chat);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
