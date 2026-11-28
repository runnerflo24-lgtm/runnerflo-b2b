// Cloudflare Pages Function: /api/auth
// Partner Authentication via Composio Managed Google OAuth
// Runnerflo B2B — Partner PaaS IDs use "rfp-" prefix (distinct from child tenant- IDs)

export async function onRequest(context) {
  const { request, env } = context;

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-partner-token',
    'Content-Type': 'application/json'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const url = new URL(request.url);
  const action = url.searchParams.get('action') || 'session';
  const composioKey = (env && (env.COMPOSIO_API_KEY || env.COMPOSIO_KEY)) || '';
  const bucket = env && env.PROJECTS_BUCKET;

  // Helper: generate a stable partner ID from a string
  function makePartnerId(str) {
    // Simple djb2-like hash → hex, prefixed rfp- (Runnerflo Partner)
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
    }
    return 'rfp-' + (Math.abs(hash) >>> 0).toString(16).padStart(8, '0');
  }

  // Helper: read R2 JSON
  async function r2Get(key) {
    if (!bucket) return null;
    try {
      const obj = await bucket.get(key);
      if (!obj) return null;
      return JSON.parse(await obj.text());
    } catch { return null; }
  }

  // Helper: write R2 JSON
  async function r2Put(key, data) {
    if (!bucket) return false;
    try {
      await bucket.put(key, JSON.stringify(data, null, 2), {
        httpMetadata: { contentType: 'application/json' }
      });
      return true;
    } catch { return false; }
  }

  try {
    // ── 1. GET ?action=login-url  → Generate Composio Google OAuth URL ─────────
    if (action === 'login-url') {
      const redirectBase = url.searchParams.get('redirect') || 'https://runnerflo-b2b.pages.dev/oauth_callback.html';

      if (!composioKey) {
        // Fallback: direct Google OAuth (Composio not configured yet)
        return new Response(JSON.stringify({
          ok: true,
          live: false,
          message: 'Composio key not configured. Using partner code flow.',
          loginUrl: null,
          fallback: true
        }), { status: 200, headers: corsHeaders });
      }

      // Build Composio managed auth connect URL for Google
      const paasId = 'runnerflo-b2b-partner'; // distinct from child PaaS tenants
      const composioBase = 'https://backend.composio.dev/api/v3.1';

      let authConfigId = '';
      // Check/create Google auth config
      try {
        const cfRes = await fetch(`${composioBase}/auth_configs?toolkit_slug=gmail`, {
          headers: { 'x-api-key': composioKey }
        });
        if (cfRes.ok) {
          const cfData = await cfRes.json();
          const configs = cfData.items || cfData.auth_configs || cfData.data || [];
          authConfigId = configs[0]?.id || '';
        }
      } catch {}

      if (!authConfigId) {
        try {
          const createRes = await fetch(`${composioBase}/auth_configs`, {
            method: 'POST',
            headers: { 'x-api-key': composioKey, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              toolkit: { slug: 'gmail' },
              auth_config: { type: 'use_composio_managed_auth' }
            })
          });
          if (createRes.ok) {
            const created = await createRes.json();
            authConfigId = created.id || created.data?.id || '';
          }
        } catch {}
      }

      let loginUrl = '';
      let connectionId = '';
      if (authConfigId) {
        try {
          const linkRes = await fetch(`${composioBase}/connected_accounts/link`, {
            method: 'POST',
            headers: { 'x-api-key': composioKey, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              auth_config_id: authConfigId,
              user_id: paasId,
              callback_url: redirectBase
            })
          });
          if (linkRes.ok) {
            const linkData = await linkRes.json();
            loginUrl = linkData.redirect_url || linkData.url || linkData.link || '';
            connectionId = linkData.id || '';
          }
        } catch {}
      }

      if (!loginUrl) {
        // Composio fallback direct URL
        loginUrl = `https://app.composio.dev/connect/gmail?entityId=${paasId}&redirectUri=${encodeURIComponent(redirectBase)}`;
      }

      return new Response(JSON.stringify({
        ok: true,
        live: Boolean(composioKey),
        loginUrl,
        connectionId,
        paasId
      }), { status: 200, headers: corsHeaders });
    }

    // ── 2. GET ?action=callback&connectionId=...  → Process OAuth callback ────
    if (action === 'callback') {
      const connectionId = url.searchParams.get('connectionId') || url.searchParams.get('id') || '';
      const code = url.searchParams.get('code') || '';

      let partnerProfile = null;
      let partnerId = '';

      if (composioKey && connectionId) {
        // Fetch connection details from Composio to get user profile
        try {
          const connRes = await fetch(`https://backend.composio.dev/api/v3.1/connected_accounts/${connectionId}`, {
            headers: { 'x-api-key': composioKey }
          });
          if (connRes.ok) {
            const connData = await connRes.json();
            const userId = connData.user_id || connData.userId || connData.entity_id || '';
            const profile = connData.meta || connData.profile || {};
            partnerProfile = {
              composioConnectionId: connectionId,
              userId,
              name: profile.name || profile.display_name || userId || 'Partner',
              email: profile.email || '',
              avatar: profile.picture || profile.avatar_url || '',
              connectedAt: new Date().toISOString()
            };
            partnerId = makePartnerId(userId || connectionId);
          }
        } catch {}
      }

      // Fallback: generate a session from connection ID
      if (!partnerProfile) {
        partnerId = makePartnerId(connectionId || code || Date.now().toString());
        partnerProfile = {
          composioConnectionId: connectionId,
          userId: partnerId,
          name: 'Partner',
          email: '',
          connectedAt: new Date().toISOString()
        };
      }

      // Create session token (simple signed-ish token: partnerId:timestamp:hash)
      const timestamp = Date.now();
      const sessionToken = `${partnerId}:${timestamp}:${btoa(partnerId + ':' + timestamp).replace(/=/g, '')}`;

      // Save partner session to R2
      const sessionData = {
        partnerId,
        sessionToken,
        profile: partnerProfile,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
      };
      await r2Put(`${partnerId}/session.json`, sessionData);

      // Also ensure owner_profile.json exists
      const existingProfile = await r2Get(`${partnerId}/owner_profile.json`);
      if (!existingProfile) {
        await r2Put(`${partnerId}/owner_profile.json`, {
          partnerId,
          name: partnerProfile.name,
          email: partnerProfile.email,
          avatar: partnerProfile.avatar,
          createdAt: new Date().toISOString()
        });
      }

      return new Response(JSON.stringify({
        ok: true,
        partnerId,
        sessionToken,
        profile: partnerProfile
      }), { status: 200, headers: corsHeaders });
    }

    // ── 3. GET ?action=session  → Verify existing session token ───────────────
    if (action === 'session') {
      const token = url.searchParams.get('token') || request.headers.get('x-partner-token') || '';
      if (!token) {
        return new Response(JSON.stringify({ ok: false, loggedIn: false, reason: 'No token' }), { status: 200, headers: corsHeaders });
      }

      const parts = token.split(':');
      if (parts.length < 3) {
        return new Response(JSON.stringify({ ok: false, loggedIn: false, reason: 'Invalid token format' }), { status: 200, headers: corsHeaders });
      }

      const partnerId = parts[0];
      const sessionData = await r2Get(`${partnerId}/session.json`);

      if (!sessionData || sessionData.sessionToken !== token) {
        return new Response(JSON.stringify({ ok: false, loggedIn: false, reason: 'Session not found or expired' }), { status: 200, headers: corsHeaders });
      }

      // Check expiry
      if (sessionData.expiresAt && new Date(sessionData.expiresAt) < new Date()) {
        return new Response(JSON.stringify({ ok: false, loggedIn: false, reason: 'Session expired' }), { status: 200, headers: corsHeaders });
      }

      return new Response(JSON.stringify({
        ok: true,
        loggedIn: true,
        partnerId,
        profile: sessionData.profile || {},
        expiresAt: sessionData.expiresAt
      }), { status: 200, headers: corsHeaders });
    }

    // ── 4. POST ?action=save-config  → Save partner config to R2 ─────────────
    if (action === 'save-config' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch {}

      const token = body.sessionToken || request.headers.get('x-partner-token') || '';
      const parts = token.split(':');
      if (parts.length < 2) {
        return new Response(JSON.stringify({ ok: false, error: 'Not authenticated' }), { status: 401, headers: corsHeaders });
      }
      const partnerId = parts[0];

      // Verify session
      const sessionData = await r2Get(`${partnerId}/session.json`);
      if (!sessionData || sessionData.sessionToken !== token) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid session' }), { status: 401, headers: corsHeaders });
      }

      const { configType, configData } = body;
      const allowedTypes = ['store', 'ai_choice', 'owner_profile', 'license', 'invite_status'];
      if (!allowedTypes.includes(configType)) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid configType' }), { status: 400, headers: corsHeaders });
      }

      await r2Put(`${partnerId}/${configType}.json`, {
        ...configData,
        partnerId,
        savedAt: new Date().toISOString()
      });

      return new Response(JSON.stringify({
        ok: true,
        partnerId,
        configType,
        saved: true,
        savedAt: new Date().toISOString()
      }), { status: 200, headers: corsHeaders });
    }

    // ── 5. POST ?action=logout  → Clear session ────────────────────────────────
    if (action === 'logout' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch {}
      const token = body.sessionToken || '';
      const parts = token.split(':');
      if (parts.length >= 1) {
        const partnerId = parts[0];
        // Write empty/expired session
        await r2Put(`${partnerId}/session.json`, {
          partnerId,
          sessionToken: '',
          expiresAt: new Date(0).toISOString(),
          loggedOut: true
        });
      }
      return new Response(JSON.stringify({ ok: true, loggedOut: true }), { status: 200, headers: corsHeaders });
    }

    return new Response(JSON.stringify({
      error: `Unknown action: "${action}"`,
      supported: ['login-url', 'callback', 'session', 'save-config', 'logout']
    }), { status: 400, headers: corsHeaders });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: corsHeaders });
  }
}
