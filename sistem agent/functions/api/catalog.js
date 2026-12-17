// Cloudflare Pages Function: /api/catalog
// Unified AI Model Catalog Engine (OpenRouter, fal.ai, Replicate, WaveSpeed, HeyGen, Tripo3D)
// Pulls multi-page live catalogs + model thumbnail/cover images, caches incrementally in R2,
// and supports fast filtering, search, pagination, and incremental Replicate expansion (?action=sync_more).

const CATALOG_CACHE_KEY = '_system/ai_catalog_v4.json';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

function getR2(env) {
  return (env && (env.PROJECTS_BUCKET || env.R2 || env.BUCKET)) || null;
}

function cleanSecret(val) {
  return String(val || '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .replace(/^(Bearer|Token|Key)\s+/i, '')
    .trim();
}

function pickImageUrl(obj) {
  if (!obj || typeof obj !== 'object') return '';
  const candidates = [
    obj.thumbnailUrl,
    obj.thumbnail_url,
    obj.cover_image_url,
    obj.coverImageUrl,
    obj.cover_url,
    obj.coverUrl,
    obj.cover,
    obj.image_url,
    obj.imageUrl,
    obj.image,
    obj.poster_url,
    obj.posterUrl,
    obj.poster,
    obj.preview_url,
    obj.previewUrl,
    obj.thumbnail,
    obj.avatar,
    obj.icon_url,
    obj.iconUrl
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && /^https?:\/\//i.test(c.trim())) {
      return c.trim();
    }
  }
  if (Array.isArray(obj.examples) && obj.examples.length > 0) {
    for (const ex of obj.examples) {
      if (typeof ex === 'string' && /^https?:\/\/.*\.(png|jpe?g|webp|gif)/i.test(ex)) return ex;
      if (ex && typeof ex.url === 'string' && /^https?:\/\//i.test(ex.url)) return ex.url;
      if (ex && typeof ex.image === 'string' && /^https?:\/\//i.test(ex.image)) return ex.image;
    }
  }
  if (obj.default_example && obj.default_example.output) {
    const out = obj.default_example.output;
    if (typeof out === 'string' && /^https?:\/\/.*\.(png|jpe?g|webp|gif)/i.test(out)) return out;
    if (Array.isArray(out) && typeof out[0] === 'string' && /^https?:\/\/.*\.(png|jpe?g|webp|gif)/i.test(out[0])) {
      return out[0];
    }
  }
  return '';
}

function inferCategory(rawText, fallback) {
  const d = String(rawText || '').toLowerCase();
  if (d.includes('3d') || d.includes('mesh') || d.includes('tripo') || d.includes('nerf') || d.includes('gaussian')) return '3d';
  if (d.includes('video') || d.includes('t2v') || d.includes('i2v') || d.includes('kling') || d.includes('wan') || d.includes('animate') || d.includes('seedance') || d.includes('hailuo') || d.includes('pixverse') || d.includes('sora') || d.includes('motion')) return 'video';
  if (d.includes('audio') || d.includes('voice') || d.includes('tts') || d.includes('speech') || d.includes('music') || d.includes('whisper') || d.includes('sound') || d.includes('lip-sync') || d.includes('lipsync')) return 'audio';
  if (d.includes('upscale') || d.includes('remove-background') || d.includes('bg-remove') || d.includes('eraser') || d.includes('inpaint') || d.includes('restor')) return 'tool';
  if (d.includes('image') || d.includes('flux') || d.includes('sdxl') || d.includes('stable-diffusion') || d.includes('text-to-image') || d.includes('image-to-image') || d.includes('seedream') || d.includes('kontext') || d.includes('recraft') || d.includes('ideogram')) return 'image';
  if (d.includes('code') || d.includes('coder')) return 'code';
  if (d.includes('llm') || d.includes('chat') || d.includes('gpt') || d.includes('claude') || d.includes('gemini') || d.includes('llama') || d.includes('deepseek') || d.includes('mistral') || d.includes('qwen')) return 'llm';
  return fallback || 'image';
}

const CURATED_MODELS = [
  { id: 'deepseek/deepseek-r1', name: 'DeepSeek R1 (Reasoning)', provider: 'openrouter', category: 'llm', icon: '🧠', contextLength: 64000, description: 'Reasoning model strong at logic, coding, math, and store analysis.', basePrice: { promptPerM: 0.55, completionPerM: 2.19 }, unit: 'per 1M tokens' },
  { id: 'deepseek/deepseek-chat', name: 'DeepSeek V3', provider: 'openrouter', category: 'llm', icon: '⚡', contextLength: 64000, description: 'Fast, cost-efficient general language model for store chat and product descriptions.', basePrice: { promptPerM: 0.14, completionPerM: 0.28 }, unit: 'per 1M tokens' },
  { id: 'anthropic/claude-3.7-sonnet', name: 'Claude 3.7 Sonnet', provider: 'openrouter', category: 'llm', icon: '✨', contextLength: 200000, description: 'Top-tier agent reasoning, coding, and multilingual customer support.', basePrice: { promptPerM: 3.00, completionPerM: 15.00 }, unit: 'per 1M tokens' },
  { id: 'openai/gpt-4o', name: 'OpenAI GPT-4o', provider: 'openrouter', category: 'llm', icon: '🌐', contextLength: 128000, description: 'Flagship multimodal model for vision, chat, and structured automation.', basePrice: { promptPerM: 2.50, completionPerM: 10.00 }, unit: 'per 1M tokens' },
  { id: 'google/gemini-2.0-flash', name: 'Gemini 2.0 Flash', provider: 'openrouter', category: 'llm', icon: '⚡', contextLength: 1000000, description: '1M-token context window with ultra-fast multimodal speed.', basePrice: { promptPerM: 0.10, completionPerM: 0.40 }, unit: 'per 1M tokens' },
  { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B Instruct', provider: 'openrouter', category: 'llm', icon: '🦙', contextLength: 128000, description: 'High performance open-weight language model from Meta.', basePrice: { promptPerM: 0.12, completionPerM: 0.30 }, unit: 'per 1M tokens' },
  { id: 'fal-ai/tripo3d', name: 'Tripo3D Mesh Generator', provider: 'fal', category: '3d', icon: '🧊', description: 'Rapid 3D mesh generation from text or product images.', basePrice: { perRun: 0.02 }, unit: 'per generation' },
  { id: 'fal-ai/flux/dev', name: 'FLUX.1 [dev]', provider: 'fal', category: 'image', icon: '🎨', description: '12B parameter photorealistic text-to-image model.', basePrice: { perRun: 0.025 }, unit: 'per image' },
  { id: 'fal-ai/flux-pro/v1.1-ultra', name: 'FLUX.1.1 [pro] Ultra (4K)', provider: 'fal', category: 'image', icon: '🖼️', description: 'Ultra-crisp 4MP studio photographic image generator.', basePrice: { perRun: 0.06 }, unit: 'per image' },
  { id: 'fal-ai/kling-video/v1.5/pro', name: 'Kling 1.5 Video Pro', provider: 'fal', category: 'video', icon: '🎬', description: 'High-motion 1080p text-to-video and image-to-video synthesis.', basePrice: { perRun: 0.14 }, unit: 'per 5s video' },
  { id: 'stability-ai/sdxl', name: 'Stable Diffusion XL (SDXL)', provider: 'replicate', category: 'image', icon: '✨', description: 'Classic customizable image model with vast style support.', basePrice: { perRun: 0.009 }, unit: 'per image' },
  { id: 'lucataco/tripo-sr', name: 'TripoSR 3D Reconstruction', provider: 'replicate', category: '3d', icon: '💎', description: 'Fast single-image 3D object reconstruction.', basePrice: { perRun: 0.015 }, unit: 'per 3D model' },
  { id: 'openai/whisper', name: 'Whisper Large v3', provider: 'replicate', category: 'audio', icon: '🎙️', description: 'Speech-to-text transcription and translation in 99+ languages.', basePrice: { perRun: 0.005 }, unit: 'per audio minute' },
  { id: 'meta/musicgen', name: 'MusicGen Stereo', provider: 'replicate', category: 'audio', icon: '🎵', description: 'High-quality instrumental and background audio generation.', basePrice: { perRun: 0.03 }, unit: 'per song clip' },
  { id: 'pixverse/pixverse-v5.5', name: 'PixVerse V5.5 Cinematic Video', provider: 'wavespeed', category: 'video', icon: '🎞️', description: 'Fluid cinematic video generation with dynamic camera control.', basePrice: { perRun: 0.12 }, unit: 'per video' },
  { id: 'minimax/speech-2.6-hd', name: 'MiniMax Speech 2.6 HD', provider: 'wavespeed', category: 'audio', icon: '🗣️', description: 'Expressive neural voice generation and voice cloning.', basePrice: { perRun: 0.01 }, unit: 'per 1000 chars' },
  { id: 'wavespeed-ai/wan-2.1/text-to-video', name: 'Wan 2.1 Video Generator', provider: 'wavespeed', category: 'video', icon: '🌊', description: 'Open diffusion video transformer with realistic motion.', basePrice: { perRun: 0.10 }, unit: 'per video' },
  { id: 'heygen/avatar-6', name: 'HeyGen Avatar 6 (Flagship Pro)', provider: 'heygen', category: 'video', icon: '🎬', description: 'Audio-driven AI presenter video generation at 2K resolution.', basePrice: { perRun: 0.08 }, unit: 'per video minute', featured: true },
  { id: 'heygen/avatar-6-turbo', name: 'HeyGen Avatar 6 Turbo', provider: 'heygen', category: 'video', icon: '⚡', description: 'Low-latency Avatar 6 talking head rendering.', basePrice: { perRun: 0.05 }, unit: 'per video minute' },
  { id: 'tripo/v2.5-mesh', name: 'Tripo 3D AI Mesh Generator', provider: 'tripo3d', category: '3d', icon: '🗿', description: 'Generate textured 3D product meshes (.glb, .obj) from single photos.', basePrice: { perRun: 0.06 }, unit: 'per 3D model' }
];

async function fetchReplicateBatch(repKey, startUrl, maxPages, diag) {
  const out = [];
  let nextUrl = startUrl || 'https://api.replicate.com/v1/models';
  const schemes = repKey ? [`Bearer ${repKey}`, `Token ${repKey}`] : [''];
  let activeSchemeIdx = 0;
  let authOk = false;
  let lastStatus = 0;

  for (let page = 0; page < maxPages; page++) {
    if (!nextUrl) break;
    let res = await fetch(nextUrl, {
      headers: {
        ...(schemes[activeSchemeIdx] ? { 'Authorization': schemes[activeSchemeIdx] } : {}),
        'Accept': 'application/json',
        'User-Agent': 'Runnerflo-B2B/2.0'
      }
    });

    if ((res.status === 401 || res.status === 403) && activeSchemeIdx === 0 && schemes.length > 1) {
      activeSchemeIdx = 1;
      res = await fetch(nextUrl, {
        headers: {
          'Authorization': schemes[1],
          'Accept': 'application/json',
          'User-Agent': 'Runnerflo-B2B/2.0'
        }
      });
    }

    lastStatus = res.status;
    if (diag && page === 0) {
      diag.replicate = { status: res.status, ok: res.ok, schemeTried: schemes[activeSchemeIdx] ? schemes[activeSchemeIdx].split(' ')[0] : 'none' };
    }

    if (!res.ok) {
      nextUrl = '';
      if (diag && page === 0) {
        try { diag.replicate.err = (await res.text()).slice(0, 200); } catch {}
      }
      break;
    }

    authOk = true;
    const data = await res.json();
    const results = Array.isArray(data.results) ? data.results : [];
    if (diag && page === 0 && results[0]) {
      diag.replicate.sampleKeys = Object.keys(results[0]);
      diag.replicate.firstCount = results.length;
    }

    for (const m of results) {
      const modelId = (m.owner && m.name) ? `${m.owner}/${m.name}` : (m.id || m.name);
      if (!modelId) continue;
      const cat = inferCategory(`${m.name || ''} ${m.description || ''}`, 'image');
      const img = pickImageUrl(m);
      out.push({
        id: modelId,
        name: m.name || modelId,
        provider: 'replicate',
        category: cat,
        icon: cat === 'video' ? '🎬' : (cat === 'audio' ? '🎵' : (cat === '3d' ? '🧊' : '🖼️')),
        image: img || undefined,
        runCount: Number(m.run_count || 0),
        description: (m.description || `Replicate ${m.name || modelId} model.`).slice(0, 180),
        basePrice: { perRun: 0.02 },
        unit: 'per generation',
        live: true
      });
    }
    nextUrl = data.next || '';
  }

  return { models: out, nextUrl, authOk, status: lastStatus };
}

export async function onRequest(context) {
  const { request, env } = context;

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const url = new URL(request.url);
  const action = (url.searchParams.get('action') || '').toLowerCase();
  const providerFilter = (url.searchParams.get('provider') || 'all').toLowerCase();
  const categoryFilter = (url.searchParams.get('category') || 'all').toLowerCase();
  const query = (url.searchParams.get('q') || '').toLowerCase().trim();
  const marginMultiplier = parseFloat(url.searchParams.get('margin') || '1.30');
  const pageParam = parseInt(url.searchParams.get('page') || '0', 10);
  const limitParam = Math.min(20000, Math.max(1, parseInt(url.searchParams.get('limit') || '5000', 10)));
  const refresh = url.searchParams.get('refresh') === '1';
  const isDebug = url.searchParams.get('debug') === '1';

  const keys = {
    openrouter: cleanSecret(env && (env.OPENROUTER_API_KEY || env.OPENROUTER_KEY || env.OPEN_ROUTER_KEY || env.OPENROUTER_TOKEN)),
    fal: cleanSecret(env && (env.FAL_KEY || env.FAL_API_KEY || env.FAL_AI_KEY || env.FALAI_API_KEY)),
    replicate: cleanSecret(env && (env.REPLICATE_API_TOKEN || env.REPLICATE_API_KEY || env.REPLICATE_KEY || env.REPLICATE_TOKEN)),
    wavespeed: cleanSecret(env && (env.WAVESPEED_API_KEY || env.WAVESPEED_KEY || env.WAVESPEED_AI_KEY || env.WAVESPEED_TOKEN)),
    heygen: cleanSecret(env && (env.HEYGEN_API_KEY || env.HEYGEN_KEY || env.HEYGEN_TOKEN)),
    tripo3d: cleanSecret(env && (env.TRIPO3D_API_KEY || env.TRIPO_KEY || env.TRIPO_API_KEY)),
    trigger: cleanSecret(env && (env.TRIGGER_SECRET_KEY || env.TRIGGER_DEV_KEY || env.TRIGGER_API_KEY || env.TRIGGER_KEY))
  };

  const r2 = getR2(env);
  const diag = isDebug ? {} : null;

  let baseModels = null;
  let replicateNextUrl = '';
  let replicateStatus = { ok: false, status: 0 };
  let fromCache = false;

  // 1. Check R2 cached multi-thousand catalog first (unless ?refresh=1 or ?debug=1)
  if (r2 && !refresh && !isDebug) {
    try {
      const obj = await r2.get(CATALOG_CACHE_KEY);
      if (obj) {
        const cached = await obj.json();
        if (
          cached &&
          Array.isArray(cached.models) &&
          cached.models.length > 50 &&
          (action === 'sync_more' || Date.now() - Number(cached.savedAt || 0) < CACHE_TTL_MS)
        ) {
          baseModels = cached.models;
          replicateNextUrl = cached.replicateNextUrl || '';
          if (cached.replicateStatus) replicateStatus = cached.replicateStatus;
          fromCache = true;
        }
      }
    } catch {}
  }

  // 2. Incremental Replicate Deep Sync (?action=sync_more) — appends next 30 Replicate pages into R2!
  if (action === 'sync_more' && baseModels && replicateNextUrl && keys.replicate) {
    const repExtra = await fetchReplicateBatch(keys.replicate, replicateNextUrl, 30, diag);
    const seen = new Set(baseModels.map(m => `${m.provider}:${m.id}`));
    let addedCount = 0;
    for (const m of repExtra.models) {
      const sig = `${m.provider}:${m.id}`;
      if (!seen.has(sig)) {
        seen.add(sig);
        baseModels.push(m);
        addedCount++;
      }
    }
    replicateNextUrl = repExtra.nextUrl || '';
    replicateStatus = { ok: repExtra.authOk, status: repExtra.status };
    if (r2 && addedCount > 0) {
      try {
        await r2.put(CATALOG_CACHE_KEY, JSON.stringify({
          savedAt: Date.now(),
          replicateNextUrl,
          replicateStatus,
          models: baseModels
        }), { httpMetadata: { contentType: 'application/json' } });
      } catch {}
    }
    fromCache = false;
  }

  // 3. Full Parallel Multi-Provider Live Aggregation (when cold cache or ?refresh=1)
  if (!baseModels) {
    const collected = [...CURATED_MODELS.map(m => ({ ...m }))];

    await Promise.allSettled([
      // A. OpenRouter (live all models)
      (async () => {
        try {
          const orRes = await fetch('https://openrouter.ai/api/v1/models', {
            headers: {
              'HTTP-Referer': 'https://runnerflo-b2b.pages.dev',
              'X-Title': 'Runnerflo Store Builder',
              ...(keys.openrouter ? { 'Authorization': `Bearer ${keys.openrouter}` } : {})
            }
          });
          if (diag) diag.openrouter = { status: orRes.status, ok: orRes.ok };
          if (orRes.ok) {
            const orData = await orRes.json();
            const list = orData.data || [];
            if (diag && list[0]) diag.openrouter.sampleKeys = Object.keys(list[0]);
            for (const m of list) {
              const promptCost = (m.pricing && m.pricing.prompt) ? (parseFloat(m.pricing.prompt) * 1000000) : 0.5;
              const complCost = (m.pricing && m.pricing.completion) ? (parseFloat(m.pricing.completion) * 1000000) : 1.5;
              const modality = String(m.architecture?.modality || '').toLowerCase();
              const cat = inferCategory(`${m.id} ${m.name || ''} ${modality}`, 'llm');
              collected.push({
                id: m.id,
                name: m.name || m.id.split('/').pop(),
                provider: 'openrouter',
                category: cat,
                icon: cat === 'image' ? '🖼️' : (cat === 'code' ? '💻' : '🧠'),
                image: pickImageUrl(m) || undefined,
                contextLength: m.context_length || 32000,
                description: m.description ? m.description.slice(0, 180) : 'OpenRouter language & reasoning model.',
                basePrice: {
                  promptPerM: parseFloat(promptCost.toFixed(3)),
                  completionPerM: parseFloat(complCost.toFixed(3))
                },
                unit: 'per 1M tokens',
                live: true
              });
            }
          }
        } catch (err) {
          if (diag) diag.openrouterErr = err.message;
        }
      })(),

      // B. fal.ai — fetch ALL pages (page=1..5 with limit=500 -> ~1,361+ live models with thumbnailUrl!)
      (async () => {
        try {
          const falPages = [1, 2, 3, 4];
          const falResponses = await Promise.all(
            falPages.map(p =>
              fetch(`https://fal.ai/api/models?page=${p}&limit=500`, {
                headers: {
                  'User-Agent': 'Runnerflo-B2B/2.0',
                  ...(keys.fal ? { 'Authorization': `Key ${keys.fal}` } : {})
                }
              }).then(r => r.ok ? r.json() : null).catch(() => null)
            )
          );
          let falRawCount = 0;
          let falImgCount = 0;
          for (const falData of falResponses) {
            if (!falData) continue;
            const items = falData.items || falData.models || falData.data || [];
            if (diag && !diag.fal && items[0]) {
              diag.fal = { total: falData.total, pages: falData.pages, sampleKeys: Object.keys(items[0]), firstThumb: pickImageUrl(items[0]) };
            }
            for (const m of items) {
              const id = m.id || m.modelId;
              if (!id) continue;
              falRawCount++;
              const cat = inferCategory(`${id} ${m.title || ''} ${m.category || ''}`, 'image');
              const img = pickImageUrl(m);
              if (img) falImgCount++;
              collected.push({
                id,
                name: m.title || id,
                provider: 'fal',
                category: cat,
                icon: cat === 'video' ? '🎬' : (cat === 'audio' ? '🎵' : (cat === '3d' ? '🧊' : '🖼️')),
                image: img || undefined,
                description: (m.shortDescription || m.pricingInfoOverride || 'fal.ai fast generative AI model.').slice(0, 180),
                basePrice: { perRun: 0.015 },
                unit: 'per generation',
                live: true
              });
            }
          }
          if (diag && diag.fal) {
            diag.fal.fetched = falRawCount;
            diag.fal.withImage = falImgCount;
          }
        } catch (err) {
          if (diag) diag.falErr = err.message;
        }
      })(),

      // C. Replicate — fetch initial batch up to 24 pages with cover_image_url + save next cursor
      (async () => {
        try {
          const repRes = await fetchReplicateBatch(keys.replicate, 'https://api.replicate.com/v1/models', 24, diag);
          replicateNextUrl = repRes.nextUrl || '';
          replicateStatus = { ok: repRes.authOk, status: repRes.status };
          for (const m of repRes.models) collected.push(m);
        } catch (err) {
          if (diag) diag.repErr = err.message;
        }
      })(),

      // D. WaveSpeed — live v3/models + extract cover/poster/thumbnail if present
      (async () => {
        try {
          if (keys.wavespeed) {
            const wsRes = await fetch('https://api.wavespeed.ai/api/v3/models', {
              headers: {
                'Authorization': `Bearer ${keys.wavespeed}`,
                'User-Agent': 'Runnerflo-B2B/2.0'
              }
            });
            if (diag) diag.wavespeed = { status: wsRes.status, ok: wsRes.ok };
            if (wsRes.ok) {
              const wsData = await wsRes.json();
              const items = wsData.data || wsData.models || wsData.items || (Array.isArray(wsData) ? wsData : []);
              if (diag && items[0]) {
                diag.wavespeed.count = items.length;
                diag.wavespeed.sampleKeys = Object.keys(items[0]);
                diag.wavespeed.firstSample = items[0];
              }
              for (const m of items) {
                const modelId = m.id || m.model_id || m.name;
                if (!modelId) continue;
                const cat = inferCategory(`${modelId} ${m.name || ''} ${m.type || ''} ${m.description || ''}`, 'video');
                const img = pickImageUrl(m);
                collected.push({
                  id: modelId,
                  name: m.name || modelId,
                  provider: 'wavespeed',
                  category: cat,
                  icon: cat === 'video' ? '🎬' : (cat === 'image' ? '🖼️' : (cat === 'audio' ? '🎵' : '🧠')),
                  image: img || undefined,
                  description: (m.description || 'WaveSpeed high-speed AI model.').slice(0, 180),
                  basePrice: { perRun: Number(m.base_price ?? m.price ?? m.price_per_run ?? 0.015) },
                  unit: 'per generation',
                  live: true
                });
              }
            }
          }
        } catch (err) {
          if (diag) diag.wsErr = err.message;
        }
      })()
    ]);

    // Deduplicate cleanly by provider:id, preferring items that carry real images
    const dedup = new Map();
    for (const m of collected) {
      const k = `${m.provider}:${m.id}`;
      const prev = dedup.get(k);
      if (!prev || (!prev.image && m.image)) {
        dedup.set(k, m);
      }
    }
    baseModels = Array.from(dedup.values());

    if (r2 && baseModels.length > 50 && !isDebug) {
      try {
        await r2.put(CATALOG_CACHE_KEY, JSON.stringify({
          savedAt: Date.now(),
          replicateNextUrl,
          replicateStatus,
          models: baseModels
        }), { httpMetadata: { contentType: 'application/json' } });
      } catch {}
    }
  }

  // Provider totals across full catalog (before search/category narrowing)
  const providerCounts = { openrouter: 0, fal: 0, replicate: 0, wavespeed: 0, heygen: 0, tripo3d: 0 };
  let totalWithImages = 0;
  for (const m of baseModels) {
    if (providerCounts[m.provider] !== undefined) providerCounts[m.provider]++;
    if (m.image) totalWithImages++;
  }

  // Apply metering & filters
  const filteredRaw = baseModels.filter(m => {
    if (providerFilter !== 'all' && m.provider !== providerFilter) return false;
    if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
    if (query) {
      const hay = `${m.id} ${m.name} ${m.description || ''} ${m.category} ${m.provider}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  // Sort models cleanly: curated/featured & models with thumbnails + higher popularity first
  filteredRaw.sort((a, b) => {
    const scoreA = (a.featured ? 1e9 : 0) + (a.image ? 5e6 : 0) + Number(a.runCount || 0);
    const scoreB = (b.featured ? 1e9 : 0) + (b.image ? 5e6 : 0) + Number(b.runCount || 0);
    return scoreB - scoreA;
  });

  const slicedRaw = pageParam > 0
    ? filteredRaw.slice((pageParam - 1) * limitParam, pageParam * limitParam)
    : filteredRaw.slice(0, limitParam);

  const models = slicedRaw.map(m => {
    let clientPriceText = '';
    let basePriceText = '';
    const bp = m.basePrice || { perRun: 0.02 };

    if (bp.perRun !== undefined) {
      const base = Number(bp.perRun || 0);
      const client = parseFloat((base * marginMultiplier).toFixed(4));
      basePriceText = `$${base.toFixed(3)} ${m.unit || 'per run'}`;
      clientPriceText = `$${client.toFixed(3)} ${m.unit || 'per run'}`;
    } else if (bp.promptPerM !== undefined) {
      const baseIn = Number(bp.promptPerM || 0);
      const baseOut = Number(bp.completionPerM || 0);
      const clientIn = parseFloat((baseIn * marginMultiplier).toFixed(3));
      const clientOut = parseFloat((baseOut * marginMultiplier).toFixed(3));
      basePriceText = `$${baseIn}/$${baseOut} per 1M tokens`;
      clientPriceText = `$${clientIn}/$${clientOut} per 1M tokens`;
    }

    return {
      ...m,
      hasProviderKey: Boolean(keys[m.provider]),
      pricing: {
        base: bp,
        baseDisplay: basePriceText,
        margin: Math.round((marginMultiplier - 1) * 100) + '%',
        clientPriceDisplay: clientPriceText,
        unit: m.unit
      }
    };
  });

  const responseData = {
    ok: true,
    cached: fromCache,
    totalCatalog: baseModels.length,
    total: filteredRaw.length,
    returned: models.length,
    totalWithImages,
    hasMoreReplicate: Boolean(replicateNextUrl && keys.replicate),
    providerCounts,
    providerStatus: {
      openrouter: { ok: providerCounts.openrouter > 10 },
      fal: { ok: providerCounts.fal > 10 },
      wavespeed: { ok: providerCounts.wavespeed > 10 },
      replicate: replicateStatus
    },
    activeKeys: {
      openrouter: Boolean(keys.openrouter),
      fal: Boolean(keys.fal),
      replicate: Boolean(keys.replicate),
      wavespeed: Boolean(keys.wavespeed),
      heygen: Boolean(keys.heygen),
      tripo3d: Boolean(keys.tripo3d),
      trigger: Boolean(keys.trigger)
    },
    supportedProviders: ['openrouter', 'fal', 'replicate', 'wavespeed', 'heygen', 'tripo3d', 'trigger'],
    supportedCategories: ['llm', 'image', 'video', 'audio', '3d', 'tool'],
    marginApplied: Math.round((marginMultiplier - 1) * 100) + '%',
    diag: isDebug ? diag : undefined,
    models
  };

  return new Response(JSON.stringify(responseData), {
    status: 200,
    headers: {
      ...corsHeaders,
      'Cache-Control': isDebug ? 'no-store' : 'public, max-age=180, s-maxage=900'
    }
  });
}
