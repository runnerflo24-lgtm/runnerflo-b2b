// Cloudflare Pages Function: /api/trigger
// Dedicated Trigger.dev v3 Background Job Orchestrator for Heavy AI Pipelines
// Prevents Cloudflare Workers timeout for Replicate, WaveSpeed, Fal.ai, HeyGen, Tripo 3D

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const action = url.searchParams.get('action') || 'info';

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-tenant-id, x-paas-id',
    'Content-Type': 'application/json'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const TRIGGER_KEY = (env && (env.TRIGGER_SECRET_KEY || env.TRIGGER_DEV_KEY || env.TRIGGER_API_KEY || '')).trim();
  const TRIGGER_URL_V1 = (env && env.TRIGGER_API_URL) || 'https://api.trigger.dev/api/v1';
  const TRIGGER_URL_V3 = 'https://api.trigger.dev/api/v3';

  // GET: Health / Status check & live connection verification
  if (request.method === 'GET' && (action === 'info' || action === 'verify')) {
    let liveConnected = false;
    let liveStatus = null;
    let liveMessage = 'TRIGGER_SECRET_KEY belum disetel di Cloudflare Pages.';
    let keyPrefix = '';

    if (TRIGGER_KEY) {
      keyPrefix = TRIGGER_KEY.substring(0, 10) + '...';
      try {
        // Trigger.dev v3 runs endpoint: GET /api/v1/runs?limit=1
        const pingRes = await fetch(`${TRIGGER_URL_V1}/runs?limit=1`, {
          headers: {
            'Authorization': `Bearer ${TRIGGER_KEY}`
          }
        });
        liveStatus = pingRes.status;
        const pingText = await pingRes.text();
        let pingJson = {};
        try { pingJson = JSON.parse(pingText); } catch(_) {}

        if (pingRes.ok) {
          liveConnected = true;
          liveMessage = 'Tersambung LIVE ke Trigger.dev Cloud API (Status 200 OK)';
        } else if (pingRes.status === 401) {
          liveConnected = false;
          liveMessage = '401 Unauthorized: TRIGGER_SECRET_KEY ditolak oleh Trigger.dev. Pastikan key adalah secret key (tr_dev_sk_... atau tr_prod_sk_...) dari dashboard Trigger.dev.';
        } else if (pingRes.status === 403) {
          liveConnected = false;
          liveMessage = '403 Forbidden: API key tidak memiliki izin untuk mengakses resource runs.';
        } else {
          liveConnected = false;
          liveMessage = pingJson.message || pingJson.error || `HTTP ${pingRes.status}: ${pingText.slice(0, 200)}`;
        }
      } catch (err) {
        liveConnected = false;
        liveMessage = `Network error saat menghubungi Trigger.dev: ${err.message}`;
      }
    }

    return new Response(JSON.stringify({
      ok: true,
      service: 'Runnerflo Trigger.dev Background Orchestrator',
      configured: Boolean(TRIGGER_KEY),
      connected: liveConnected,
      keyPrefix,
      liveStatus,
      liveMessage,
      triggerApiUrl: TRIGGER_URL_V1,
      registeredTasks: [
        { id: 'heygen-avatar-6', provider: 'heygen', description: 'Async HeyGen Avatar 6 video rendering with motion prompt' },
        { id: 'heygen-video', provider: 'heygen', description: 'Async HeyGen talking avatar video generator' },
        { id: 'replicate-video', provider: 'replicate', description: 'Async Replicate Wan 2.1 / Minimax video rendering' },
        { id: 'wavespeed-video', provider: 'wavespeed', description: 'Async WaveSpeed PixVerse 60fps video generation' },
        { id: 'fal-generation', provider: 'fal', description: 'Async Fal.ai Kling / Luma / Flux ultra-resolution generation' },
        { id: 'tripo3d-mesh', provider: 'tripo3d', description: 'Async Tripo 3D mesh reconstruction from image/text' }
      ],
      actions: ['info', 'verify', 'dispatch', 'status', 'cancel', 'batch']
    }, null, 2), { status: 200, headers: corsHeaders });
  }

  // ─── 1. DISPATCH BACKGROUND JOB (POST /api/trigger?action=dispatch) ─────────
  if (action === 'dispatch' || (request.method === 'POST' && action === 'trigger')) {
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'POST required to dispatch trigger job' }), { status: 405, headers: corsHeaders });
    }

    const body = await request.json().catch(() => ({}));
    const taskId = body.taskId || body.task || 'heavy-ai-task';
    const payload = body.payload || body.data || body;
    const paasId = body.paasId || request.headers.get('x-paas-id') || 'default-paas';

    if (!TRIGGER_KEY) {
      return new Response(JSON.stringify({
        ok: false,
        error: 'TRIGGER_SECRET_KEY belum disetel di Cloudflare Pages Environment Variables.',
        simulated: true,
        taskId,
        message: 'Konfigurasikan TRIGGER_SECRET_KEY di Cloudflare Pages agar job berat (HeyGen, Replicate, Fal, WaveSpeed, Tripo 3D) berjalan di background worker tanpa timeout.'
      }), { status: 503, headers: corsHeaders });
    }

    try {
      const trRes = await fetch(`${TRIGGER_URL_V1}/tasks/${encodeURIComponent(taskId)}/trigger`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${TRIGGER_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          payload: {
            ...payload,
            _paasId: paasId,
            _dispatchedAt: new Date().toISOString()
          }
        })
      });

      const trText = await trRes.text();
      let trData = {};
      try { trData = JSON.parse(trText); } catch(_) { trData = { raw: trText }; }

      if (!trRes.ok) {
        return new Response(JSON.stringify({
          ok: false,
          error: trData.message || trData.error || `Trigger.dev HTTP ${trRes.status}: ${trText.slice(0, 250)}`,
          taskId,
          triggerApiUrl: TRIGGER_URL_V1
        }), { status: trRes.status, headers: corsHeaders });
      }

      return new Response(JSON.stringify({
        ok: true,
        runId: trData.id,
        taskId,
        status: trData.status || 'QUEUED',
        createdAt: trData.createdAt || new Date().toISOString(),
        message: `Task "${taskId}" successfully queued in Trigger.dev background worker. Poll status with ?action=status&runId=${trData.id}.`
      }), { status: 202, headers: corsHeaders });

    } catch (err) {
      return new Response(JSON.stringify({
        ok: false,
        error: err.message,
        taskId
      }), { status: 500, headers: corsHeaders });
    }
  }

  // ─── 2. CHECK RUN STATUS (GET /api/trigger?action=status&runId=...) ─────────
  if (action === 'status') {
    const runId = url.searchParams.get('runId') || url.searchParams.get('id');
    if (!runId) {
      return new Response(JSON.stringify({ error: 'runId parameter is required' }), { status: 400, headers: corsHeaders });
    }

    if (!TRIGGER_KEY) {
      return new Response(JSON.stringify({
        ok: false,
        error: 'TRIGGER_SECRET_KEY not configured'
      }), { status: 503, headers: corsHeaders });
    }

    try {
      // Trigger.dev v3 retrieves run status at /api/v3/runs/{runId}, falls back to /api/v1/runs/{runId}
      let res = await fetch(`${TRIGGER_URL_V3}/runs/${encodeURIComponent(runId)}`, {
        headers: { 'Authorization': `Bearer ${TRIGGER_KEY}` }
      });

      if (res.status === 404) {
        res = await fetch(`${TRIGGER_URL_V1}/runs/${encodeURIComponent(runId)}`, {
          headers: { 'Authorization': `Bearer ${TRIGGER_KEY}` }
        });
      }

      const resText = await res.text();
      let data = {};
      try { data = JSON.parse(resText); } catch(_) { data = { raw: resText }; }

      return new Response(JSON.stringify({
        ok: res.ok,
        runId,
        status: data.status || (res.ok ? 'UNKNOWN' : 'ERROR'),
        output: data.output || null,
        error: data.error || (res.ok ? null : (data.message || resText.slice(0, 200))),
        isCompleted: data.status === 'COMPLETED',
        isFailed: ['FAILED', 'CRASHED', 'SYSTEM_FAILURE', 'TIMED_OUT'].includes(data.status),
        isRunning: ['EXECUTING', 'WAITING', 'QUEUED', 'DEQUEUED', 'PENDING_VERSION'].includes(data.status),
        data: data
      }), { status: res.status, headers: corsHeaders });
    } catch (err) {
      return new Response(JSON.stringify({ ok: false, error: err.message, runId }), { status: 500, headers: corsHeaders });
    }
  }

  // ─── 3. CANCEL RUN (POST /api/trigger?action=cancel) ────────────────────────
  if (action === 'cancel' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const runId = body.runId || url.searchParams.get('runId');
    if (!runId) {
      return new Response(JSON.stringify({ error: 'runId required' }), { status: 400, headers: corsHeaders });
    }

    try {
      let res = await fetch(`${TRIGGER_URL_V3}/runs/${encodeURIComponent(runId)}/cancel`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${TRIGGER_KEY}` }
      });
      if (res.status === 404) {
        res = await fetch(`${TRIGGER_URL_V1}/runs/${encodeURIComponent(runId)}/cancel`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${TRIGGER_KEY}` }
        });
      }

      const resText = await res.text();
      let data = {};
      try { data = JSON.parse(resText); } catch(_) { data = { raw: resText }; }

      return new Response(JSON.stringify(data), { status: res.status, headers: corsHeaders });
    } catch (err) {
      return new Response(JSON.stringify({ ok: false, error: err.message }), { status: 500, headers: corsHeaders });
    }
  }

  return new Response(JSON.stringify({
    error: `Unknown action: "${action}". Supported: info, verify, dispatch, status, cancel.`
  }), { status: 400, headers: corsHeaders });
}
