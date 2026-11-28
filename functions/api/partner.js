// Cloudflare Pages Function: /api/partner
// Unified Cloudflare D1 + R2 Partner Telemetry, Build Progress, Orders & Payouts API
// Reads & persists ONLY real per-partner records (never fabricates mock orders/metrics).

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-tenant-id, x-paas-id',
  'Content-Type': 'application/json'
};

function jsonRes(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), { status, headers: CORS });
}

function normalizeId(raw) {
  return String(raw || '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
}

async function readR2Json(r2, keys) {
  for (const key of keys) {
    try {
      const obj = await r2.get(key);
      if (obj) return await obj.json();
    } catch {}
  }
  return null;
}

async function ensureD1Schema(db) {
  if (!db) return false;
  try {
    await db.batch([
      db.prepare(`CREATE TABLE IF NOT EXISTS partners (
        paas_id TEXT PRIMARY KEY,
        raw_tenant_id TEXT,
        owner_name TEXT,
        ktp_number TEXT,
        phone TEXT,
        city TEXT,
        address TEXT,
        payout_method TEXT,
        account_number TEXT,
        account_holder TEXT,
        store_name TEXT,
        item_count INTEGER DEFAULT 0,
        total_budget_usd REAL DEFAULT 0,
        ai_model_name TEXT,
        verified INTEGER DEFAULT 0,
        verified_at TEXT,
        build_day INTEGER DEFAULT 1,
        updated_at TEXT
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS partner_orders (
        id TEXT PRIMARY KEY,
        paas_id TEXT NOT NULL,
        product_name TEXT NOT NULL,
        qty INTEGER DEFAULT 1,
        gross_usd REAL DEFAULT 0,
        cogs_usd REAL DEFAULT 0,
        server_usd REAL DEFAULT 0,
        ai_usd REAL DEFAULT 0,
        payout_status TEXT DEFAULT 'pending',
        created_at TEXT NOT NULL
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS partner_payouts (
        id TEXT PRIMARY KEY,
        paas_id TEXT NOT NULL,
        amount_usd REAL DEFAULT 0,
        destination TEXT,
        account_number TEXT,
        status TEXT DEFAULT 'scheduled',
        paid_at TEXT,
        created_at TEXT NOT NULL
      )`)
    ]);
    return true;
  } catch {
    return false;
  }
}

function getTimeRangeStart(period) {
  const now = new Date();
  if (period === 'today') {
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).getTime();
  }
  if (period === 'week') {
    return now.getTime() - 7 * 86400000;
  }
  if (period === 'month') {
    return now.getTime() - 30 * 86400000;
  }
  return 0;
}

function summarizeOrders(orders, payouts, costs, period) {
  const cutoff = getTimeRangeStart(period);
  const filtered = (Array.isArray(orders) ? orders : []).filter(o => {
    if (!cutoff) return true;
    const t = Date.parse(o.createdAt || o.created_at || '');
    return Number.isFinite(t) ? t >= cutoff : true;
  });

  let unitsSold = 0;
  let grossUSD = 0;
  let cogsUSD = 0;
  let serverUSD = 0;
  let aiUSD = 0;
  let readyFromOrdersUSD = 0;
  let paidFromOrdersUSD = 0;

  for (const o of filtered) {
    const qty = Number(o.qty || 0);
    const gross = Number(o.grossUSD ?? o.gross_usd ?? 0);
    const cogs = Number(o.cogsUSD ?? o.cogs_usd ?? 0);
    const srv = Number(o.serverUSD ?? o.server_usd ?? 0);
    const ai = Number(o.aiUSD ?? o.ai_usd ?? 0);
    const net = Math.max(0, gross - cogs - srv - ai);
    unitsSold += qty;
    grossUSD += gross;
    cogsUSD += cogs;
    serverUSD += srv;
    aiUSD += ai;
    const st = String(o.payoutStatus || o.payout_status || o.status || 'pending').toLowerCase();
    if (st === 'paid') paidFromOrdersUSD += net;
    else readyFromOrdersUSD += net;
  }

  // Add standalone recorded infrastructure/AI costs if any exist for partner
  const extraCosts = Array.isArray(costs) ? costs : [];
  for (const c of extraCosts) {
    if (cutoff && c.createdAt && Date.parse(c.createdAt) < cutoff) continue;
    cogsUSD += Number(c.cogsUSD || 0);
    serverUSD += Number(c.serverUSD || 0);
    aiUSD += Number(c.aiUSD || 0);
  }

  const paidPayouts = (Array.isArray(payouts) ? payouts : [])
    .filter(p => String(p.status || '').toLowerCase() === 'paid')
    .reduce((acc, p) => acc + Number(p.amountUSD ?? p.amount_usd ?? 0), 0);

  const totalCostUSD = cogsUSD + serverUSD + aiUSD;
  const netPartnerUSD = Math.max(0, grossUSD - totalCostUSD);
  const paidOutUSD = paidPayouts > 0 ? paidPayouts : paidFromOrdersUSD;
  const readyForPayoutUSD = Math.max(0, netPartnerUSD - paidOutUSD);
  const marginPct = grossUSD > 0 ? Math.round((netPartnerUSD / grossUSD) * 100) : 0;

  // Build 7-bucket real chart series across filtered orders (zeros if empty)
  const buckets = Array.from({ length: 7 }, () => ({ gross: 0, cost: 0 }));
  filtered.forEach((o, idx) => {
    const b = buckets[idx % 7];
    const g = Number(o.grossUSD ?? o.gross_usd ?? 0);
    const c = Number(o.cogsUSD ?? o.cogs_usd ?? 0) + Number(o.serverUSD ?? o.server_usd ?? 0) + Number(o.aiUSD ?? o.ai_usd ?? 0);
    b.gross += g;
    b.cost += c;
  });

  return {
    period,
    ordersCount: filtered.length,
    unitsSold,
    grossUSD: round2(grossUSD),
    cogsUSD: round2(cogsUSD),
    serverUSD: round2(serverUSD),
    aiUSD: round2(aiUSD),
    totalCostUSD: round2(totalCostUSD),
    netPartnerUSD: round2(netPartnerUSD),
    readyForPayoutUSD: round2(readyForPayoutUSD),
    paidOutUSD: round2(paidOutUSD),
    marginPct,
    seriesGross: buckets.map(b => round2(b.gross)),
    seriesCost: buckets.map(b => round2(b.cost)),
    orders: filtered
  };
}

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function computeBuildState({ store, aiChoice, license, profile, hasGeneratedSite, buildProgress }) {
  const hasStore = Boolean(store && Array.isArray(store.items) && store.items.length > 0);
  const hasAi = Boolean(aiChoice && (aiChoice.name || aiChoice.id));
  const verified = Boolean(license && license.verified);
  const hasProfile = Boolean(profile && (profile.name || profile.accountNumber));

  let day = 0;
  if (buildProgress && Number.isFinite(Number(buildProgress.currentDay))) {
    day = Math.min(7, Math.max(0, Number(buildProgress.currentDay)));
  } else if (verified && license.verifiedAt) {
    const elapsed = Math.floor(Math.max(0, Date.now() - Date.parse(license.verifiedAt)) / 86400000) + 1;
    day = Math.min(7, Math.max(1, Number.isFinite(elapsed) ? elapsed : 1));
  } else if (hasStore || hasAi || hasProfile) {
    day = 1;
  }

  const pct = day > 0 ? Math.min(100, Math.round((day / 7) * 100)) : 0;
  const prodCount = hasStore ? store.items.length : 0;
  const aiLabel = (aiChoice && (aiChoice.name || aiChoice.chosenAI?.name)) || 'Not selected yet';

  const phases = [
    {
      step: 1,
      title: '1. Lock Export Products & AI Bundle',
      desc: hasStore ? `${prodCount} export items + ${aiLabel}` : 'Awaiting catalog & AI model selection',
      status: hasStore && hasAi ? 'done' : (hasStore || hasAi ? 'active' : 'pending')
    },
    {
      step: 2,
      title: '2. Storefront & AI SaaS Architecture',
      desc: hasGeneratedSite ? 'Storefront bundle saved in R2 storage' : 'Agents queued to compile web app & APIs',
      status: hasGeneratedSite || day >= 4 ? 'done' : (day >= 2 ? 'active' : 'pending')
    },
    {
      step: 3,
      title: '3. Runnerflo Human-in-the-Loop Verification',
      desc: hasProfile ? `KYC & payout verified (${profile.payoutMethod || 'Account on file'})` : 'Pending partner KYC & payout account',
      status: (verified && hasProfile && day >= 6) ? 'done' : (verified || hasProfile ? 'active' : 'pending')
    },
    {
      step: 4,
      title: '4. Final QA & Live Go-Live Sales',
      desc: day >= 7 ? 'Live storefront active & automated payout enabled' : 'Targeted completion on Day 7',
      status: day >= 7 ? 'done' : (day >= 6 ? 'active' : 'pending')
    }
  ];

  return { currentDay: day, maxDays: 7, pct, hasStore, hasAi, verified, hasProfile, hasGeneratedSite, phases };
}

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

  const url = new URL(request.url);
  const action = url.searchParams.get('action') || 'summary';
  const r2 = env.PROJECTS_BUCKET || env.runnerflo_projects || env.BUCKET || null;
  const db = env.DB || env.D1 || env.RUNNERFLO_DB || null;
  const d1Ready = await ensureD1Schema(db);

  // 1. List real partners from D1 + R2
  if (action === 'list') {
    const partnersMap = new Map();
    if (d1Ready) {
      try {
        const res = await db.prepare('SELECT * FROM partners ORDER BY updated_at DESC LIMIT 100').all();
        for (const row of (res.results || [])) {
          partnersMap.set(row.paas_id, {
            paasId: row.paas_id,
            name: row.owner_name || row.store_name || row.paas_id,
            storeName: row.store_name || 'Global Export Store',
            updatedAt: row.updated_at || null,
            source: 'D1+R2'
          });
        }
      } catch {}
    }
    if (r2) {
      try {
        const listing = await r2.list({ prefix: 'tenants/', delimiter: '/' });
        const dirs = (listing.delimitedPrefixes || []).map(p => p.replace(/^tenants\//, '').replace(/\/$/, ''));
        for (const id of dirs.slice(0, 60)) {
          if (partnersMap.has(id)) continue;
          const [meta, store, profile] = await Promise.all([
            readR2Json(r2, [`tenants/${id}/meta.json`]),
            readR2Json(r2, [`tenants/${id}/store.json`]),
            readR2Json(r2, [`tenants/${id}/owner_profile.json`])
          ]);
          partnersMap.set(id, {
            paasId: id,
            name: (profile && profile.name) || (store && store.projectName) || (meta && meta.name) || id,
            storeName: (store && store.projectName) || (meta && meta.name) || id,
            itemCount: (store && store.itemCount) || 0,
            updatedAt: (profile && profile.savedAt) || (store && store.createdAt) || (meta && meta.updatedAt) || null,
            source: 'R2'
          });
        }
      } catch (e) {
        return jsonRes({ ok: false, error: e.message }, 500);
      }
    }
    const partners = Array.from(partnersMap.values()).sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    return jsonRes({
      ok: true,
      storage: { r2Connected: Boolean(r2), d1Connected: Boolean(d1Ready) },
      count: partners.length,
      partners
    });
  }

  // Resolve partner ID from query or POST body
  let body = {};
  if (request.method === 'POST') {
    body = await request.json().catch(() => ({}));
  }
  const rawId = body.paasId || body.tenantId || url.searchParams.get('paasId') || url.searchParams.get('tenantId') || request.headers.get('x-paas-id') || '';
  const cleanId = normalizeId(rawId);

  // 2. Save partner profile & payout method into D1 + R2
  if (request.method === 'POST' && action === 'save_profile') {
    if (!cleanId) return jsonRes({ ok: false, error: 'Missing partner/tenant ID (paasId).' }, 400);
    const now = new Date().toISOString();
    const profile = {
      tenantId: rawId || cleanId,
      paasId: cleanId,
      name: String(body.name || '').trim(),
      ktp: String(body.ktp || '').replace(/\D+/g, ''),
      phone: String(body.phone || '').trim(),
      city: String(body.city || '').trim(),
      address: String(body.address || '').trim(),
      payoutMethod: String(body.payoutMethod || '').trim(),
      accountNumber: String(body.accountNumber || '').trim(),
      accountHolder: String(body.accountHolder || '').trim(),
      savedAt: now
    };
    if (!profile.name || !profile.payoutMethod || !profile.accountNumber) {
      return jsonRes({ ok: false, error: 'Name, payout method, and account number are required.' }, 400);
    }

    let savedToR2 = false;
    let savedToD1 = false;

    if (r2) {
      await r2.put(`tenants/${cleanId}/owner_profile.json`, JSON.stringify(profile, null, 2), {
        httpMetadata: { contentType: 'application/json' }
      });
      savedToR2 = true;
    }
    if (d1Ready) {
      try {
        await db.prepare(`INSERT INTO partners (paas_id, raw_tenant_id, owner_name, ktp_number, phone, city, address, payout_method, account_number, account_holder, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(paas_id) DO UPDATE SET
            owner_name=excluded.owner_name,
            ktp_number=excluded.ktp_number,
            phone=excluded.phone,
            city=excluded.city,
            address=excluded.address,
            payout_method=excluded.payout_method,
            account_number=excluded.account_number,
            account_holder=excluded.account_holder,
            updated_at=excluded.updated_at`)
          .bind(cleanId, rawId || cleanId, profile.name, profile.ktp, profile.phone, profile.city, profile.address, profile.payoutMethod, profile.accountNumber, profile.accountHolder, now)
          .run();
        savedToD1 = true;
      } catch {}
    }

    return jsonRes({ ok: true, paasId: cleanId, savedToR2, savedToD1, profile });
  }

  // 3. Record verified live order / payout / build update into D1 + R2
  if (request.method === 'POST' && action === 'update_build') {
    if (!cleanId) return jsonRes({ ok: false, error: 'Missing paasId.' }, 400);
    const currentDay = Math.min(7, Math.max(1, Number(body.currentDay || 1)));
    const payload = { currentDay, note: String(body.note || ''), updatedBy: String(body.updatedBy || 'runnerflo-team'), updatedAt: new Date().toISOString() };
    if (r2) {
      await r2.put(`tenants/${cleanId}/build_progress.json`, JSON.stringify(payload, null, 2), {
        httpMetadata: { contentType: 'application/json' }
      });
    }
    if (d1Ready) {
      try {
        await db.prepare(`INSERT INTO partners (paas_id, build_day, updated_at) VALUES (?, ?, ?)
          ON CONFLICT(paas_id) DO UPDATE SET build_day=excluded.build_day, updated_at=excluded.updated_at`)
          .bind(cleanId, currentDay, payload.updatedAt).run();
      } catch {}
    }
    return jsonRes({ ok: true, paasId: cleanId, buildProgress: payload });
  }

  // 4. GET summary: aggregate real R2 & D1 data for this partner
  const period = url.searchParams.get('period') || 'all';
  if (!cleanId) {
    return jsonRes({
      ok: true,
      storage: { r2Connected: Boolean(r2), d1Connected: Boolean(d1Ready), foundInR2: false, foundInD1: false },
      paasId: '',
      profile: null,
      license: null,
      store: null,
      aiChoice: null,
      meta: null,
      build: computeBuildState({ store: null, aiChoice: null, license: null, profile: null, hasGeneratedSite: false, buildProgress: null }),
      orders: [],
      payouts: [],
      financials: summarizeOrders([], [], [], period)
    });
  }

  const prefixes = rawId && rawId !== cleanId ? [`tenants/${cleanId}`, `tenants/${rawId}`] : [`tenants/${cleanId}`];
  const keyPaths = (file) => prefixes.map(p => `${p}/${file}`);

  let store = null, aiChoice = null, license = null, inviteStatus = null, profile = null, meta = null, buildProgress = null, orders = [], payouts = [], costs = [], hasGeneratedSite = false, foundInR2 = false;
  if (r2) {
    const [s, a, l, inv, prof, m, bp, ord, pay, cst, idxHead] = await Promise.all([
      readR2Json(r2, keyPaths('store.json')),
      readR2Json(r2, keyPaths('ai_choice.json')),
      readR2Json(r2, keyPaths('license.json')),
      readR2Json(r2, keyPaths('invite_status.json')),
      readR2Json(r2, keyPaths('owner_profile.json')),
      readR2Json(r2, keyPaths('meta.json')),
      readR2Json(r2, keyPaths('build_progress.json')),
      readR2Json(r2, keyPaths('orders.json')),
      readR2Json(r2, keyPaths('payouts.json')),
      readR2Json(r2, keyPaths('costs.json')),
      r2.head(`${prefixes[0]}/index.html`).catch(() => null)
    ]);
    store = s;
    aiChoice = a ? (a.chosenAI || a) : null;
    license = l || inv;
    inviteStatus = inv || l;
    profile = prof;
    meta = m;
    buildProgress = bp;
    orders = Array.isArray(ord) ? ord : (ord && Array.isArray(ord.orders) ? ord.orders : []);
    payouts = Array.isArray(pay) ? pay : (pay && Array.isArray(pay.payouts) ? pay.payouts : []);
    costs = Array.isArray(cst) ? cst : [];
    hasGeneratedSite = Boolean(idxHead || (meta && meta.lastFile));
    foundInR2 = Boolean(store || aiChoice || license || profile || meta || orders.length);
  }

  let foundInD1 = false;
  if (d1Ready) {
    try {
      const pRow = await db.prepare('SELECT * FROM partners WHERE paas_id = ?').bind(cleanId).first();
      if (pRow) {
        foundInD1 = true;
        if (!profile && pRow.owner_name) {
          profile = {
            tenantId: pRow.raw_tenant_id || pRow.paas_id,
            paasId: pRow.paas_id,
            name: pRow.owner_name,
            ktp: pRow.ktp_number,
            phone: pRow.phone,
            city: pRow.city,
            address: pRow.address,
            payoutMethod: pRow.payout_method,
            accountNumber: pRow.account_number,
            accountHolder: pRow.account_holder,
            savedAt: pRow.updated_at
          };
        }
        if (!buildProgress && pRow.build_day) buildProgress = { currentDay: pRow.build_day };
      }
      const d1Orders = await db.prepare('SELECT * FROM partner_orders WHERE paas_id = ? ORDER BY created_at DESC LIMIT 200').bind(cleanId).all();
      if (d1Orders.results && d1Orders.results.length > 0) {
        foundInD1 = true;
        orders = d1Orders.results;
      }
      const d1Payouts = await db.prepare('SELECT * FROM partner_payouts WHERE paas_id = ? ORDER BY created_at DESC LIMIT 100').bind(cleanId).all();
      if (d1Payouts.results && d1Payouts.results.length > 0) {
        foundInD1 = true;
        payouts = d1Payouts.results;
      }
    } catch {}
  }

  const build = computeBuildState({ store, aiChoice, license: license || inviteStatus, profile, hasGeneratedSite, buildProgress });
  const financials = summarizeOrders(orders, payouts, costs, period);

  return jsonRes({
    ok: true,
    paasId: cleanId,
    rawId: rawId || cleanId,
    storage: { r2Connected: Boolean(r2), d1Connected: Boolean(d1Ready), foundInR2, foundInD1 },
    profile,
    license: license || inviteStatus,
    store,
    aiChoice,
    meta,
    build,
    orders: financials.orders,
    payouts,
    financials
  });
}
