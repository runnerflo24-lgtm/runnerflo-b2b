// Cloudflare Pages Function: /api/cj
// Full CJ Dropshipping Catalog API Integration (Categories, Search, Multi-Page Listing)

let memoryToken = null;
let memoryTokenTime = 0;

function parseCJPrice(raw) {
  if (typeof raw === 'number' && !isNaN(raw)) return raw;
  const m = String(raw || '').match(/[\d]+(?:\.[\d]+)?/);
  const val = m ? parseFloat(m[0]) : 15.0;
  return (isNaN(val) || val <= 0) ? 15.0 : val;
}

function getR2(env) {
  return (env && (env.PROJECTS_BUCKET || env.runnerflo_projects || env.BUCKET)) || null;
}

async function getCJAccessToken(env, cjEmail, cjApiKey, forceRefresh = false) {
  const now = Date.now();
  const twelveHours = 12 * 60 * 60 * 1000;

  if (!forceRefresh && memoryToken && (now - memoryTokenTime < twelveHours)) {
    return memoryToken;
  }

  const r2 = getR2(env);
  const tokenKey = '_system/cj_auth_cache.json';

  if (!forceRefresh && r2) {
    try {
      const obj = await r2.get(tokenKey);
      if (obj) {
        const cached = await obj.json();
        if (cached && cached.token && cached.email === cjEmail && (now - cached.savedAt < twelveHours)) {
          memoryToken = cached.token;
          memoryTokenTime = cached.savedAt;
          return cached.token;
        }
      }
    } catch {}
  }

  const authRes = await fetch('https://developers.cjdropshipping.com/api2.0/v1/authentication/getAccessToken', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: cjEmail, apiKey: cjApiKey })
  });
  const authData = await authRes.json();

  if (authData && authData.result && authData.data && authData.data.accessToken) {
    const token = authData.data.accessToken;
    memoryToken = token;
    memoryTokenTime = now;
    if (r2) {
      try {
        await r2.put(tokenKey, JSON.stringify({ token, email: cjEmail, savedAt: now }), {
          httpMetadata: { contentType: 'application/json' }
        });
      } catch {}
    }
    return token;
  }

  throw new Error((authData && authData.message) || 'CJ authentication failed');
}

function isTokenError(data) {
  if (!data) return false;
  const code = Number(data.code);
  const msg = String(data.message || '');
  return code === 1600001 || code === 1600002 || code === 1600003 || /token|auth|unauthorized/i.test(msg);
}

function normalizeCJProduct(p) {
  const wholesale = parseCJPrice(p.sellPrice || p.productPrice || p.nowPrice);
  const retail = parseFloat((wholesale * 2.5).toFixed(2));
  return {
    id: String(p.pid || p.id || p.productId || p.productSku || Math.random().toString(36).slice(2)),
    title: p.productNameEn || p.nameEn || p.productName || p.name || 'Produk Ekspor CJ',
    category: p.categoryName || p.threeCategoryName || p.twoCategoryName || p.oneCategoryName || 'Global Ekspor',
    categoryId: p.categoryId || p.threeCategoryId || '',
    image: p.productImage || p.bigImage || p.img || p.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80',
    price: wholesale,
    suggestedRetail: retail,
    sku: p.productSku || p.sku || '',
    origin: p.sourceFrom === 0 ? 'Gudang CJ Global' : 'Gudang CJ Internasional'
  };
}

function extractListAndTotal(data) {
  if (!data || !data.data) return { rawList: [], total: 0 };
  const d = data.data;

  // Format A: v1/product/list -> { total, list: [...] }
  if (Array.isArray(d.list)) {
    return { rawList: d.list, total: Number(d.total || d.totalRecords || d.list.length) };
  }

  // Format B: v1/product/listV2 -> { content: [{ productList: [...] }], totalRecords } OR { content: { productList: [...] } }
  if (Array.isArray(d.content)) {
    const combined = [];
    let recTotal = Number(d.totalRecords || d.total || 0);
    for (const block of d.content) {
      if (block && Array.isArray(block.productList)) {
        combined.push(...block.productList);
        if (!recTotal && block.totalRecords) recTotal = Number(block.totalRecords);
      } else if (block && (block.id || block.pid || block.nameEn || block.productNameEn)) {
        combined.push(block);
      }
    }
    return { rawList: combined, total: recTotal || combined.length };
  }

  if (d.content && Array.isArray(d.content.productList)) {
    return {
      rawList: d.content.productList,
      total: Number(d.content.totalRecords || d.totalRecords || d.total || d.content.productList.length)
    };
  }

  return { rawList: [], total: 0 };
}

export async function onRequest(context) {
  const { request, env } = context;

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-cj-api-key, x-cj-email',
    'Content-Type': 'application/json'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const url = new URL(request.url);
  const action = url.searchParams.get('action') || 'list';
  const query = (url.searchParams.get('q') || '').trim();
  const categoryId = (url.searchParams.get('categoryId') || '').trim();
  const lv2 = (url.searchParams.get('lv2') || '').trim();
  const lv3 = (url.searchParams.get('lv3') || '').trim();
  const pageNum = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
  const pageSize = Math.min(200, Math.max(20, parseInt(url.searchParams.get('size') || '200', 10) || 200));

  const cjApiKey = (env && env.CJ_API_KEY) || request.headers.get('x-cj-api-key') || '';
  const cjEmail  = (env && env.CJ_EMAIL)   || request.headers.get('x-cj-email')   || '';

  if (!cjApiKey || !cjEmail) {
    return new Response(JSON.stringify({
      ok: false,
      source: 'no_credentials',
      count: 0,
      total: 0,
      products: [],
      message: 'Kunci akses supplier CJ belum diatur.'
    }), { status: 200, headers: corsHeaders });
  }

  try {
    const r2 = getR2(env);
    let token = await getCJAccessToken(env, cjEmail, cjApiKey, false);

    // ─── ACTION: GET CATEGORIES TREE ──────────────────────────────────────────
    if (action === 'categories') {
      const catCacheKey = '_system/cj_categories_cache_v2.json';
      const oneDay = 24 * 60 * 60 * 1000;

      if (r2) {
        try {
          const obj = await r2.get(catCacheKey);
          if (obj) {
            const cached = await obj.json();
            if (cached && Array.isArray(cached.categories) && cached.categories.length > 0 && (Date.now() - cached.savedAt < oneDay)) {
              return new Response(JSON.stringify({ ok: true, cached: true, categories: cached.categories }), {
                status: 200,
                headers: { ...corsHeaders, 'Cache-Control': 'public, max-age=3600' }
              });
            }
          }
        } catch {}
      }

      let catRes = await fetch('https://developers.cjdropshipping.com/api2.0/v1/product/getCategory', {
        headers: { 'CJ-Access-Token': token }
      });
      let catData = await catRes.json();

      if (isTokenError(catData)) {
        token = await getCJAccessToken(env, cjEmail, cjApiKey, true);
        catRes = await fetch('https://developers.cjdropshipping.com/api2.0/v1/product/getCategory', {
          headers: { 'CJ-Access-Token': token }
        });
        catData = await catRes.json();
      }

      const rawTree = Array.isArray(catData && catData.data) ? catData.data : [];
      const categories = rawTree.map(lv1 => {
        const lv2List = [];
        const lv3List = [];
        const subGroups = (lv1.categoryFirstList || []).map(sec => {
          if (sec.categorySecondId) lv2List.push(sec.categorySecondId);
          const children = (sec.categorySecondList || []).map(trd => {
            if (trd.categoryId) lv3List.push(trd.categoryId);
            return {
              id: trd.categoryId,
              name: trd.categoryName
            };
          }).filter(x => x.id);
          return {
            id: sec.categorySecondId || '',
            name: sec.categorySecondName,
            children
          };
        });
        return {
          id: lv1.categoryFirstId || lv1.categoryFirstName,
          name: lv1.categoryFirstName,
          lv2Ids: lv2List,
          lv3Ids: lv3List,
          subGroups
        };
      });

      if (r2 && categories.length > 0) {
        try {
          await r2.put(catCacheKey, JSON.stringify({ categories, savedAt: Date.now() }), {
            httpMetadata: { contentType: 'application/json' }
          });
        } catch {}
      }

      return new Response(JSON.stringify({
        ok: true,
        cached: false,
        count: categories.length,
        categories
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Cache-Control': 'public, max-age=3600' }
      });
    }

    // ─── ACTION: LIST / SEARCH PRODUCTS ───────────────────────────────────────
    const isDebug = url.searchParams.get('debug') === '1';
    const noCache = url.searchParams.get('nocache') === '1';
    const cacheSig = `${pageNum}|${pageSize}|${query}|${categoryId}|${lv2}|${lv3}`;
    let qHash = 2166136261;
    for (let i = 0; i < cacheSig.length; i++) {
      qHash ^= cacheSig.charCodeAt(i);
      qHash = Math.imul(qHash, 16777619);
    }
    const pageCacheKey = `_system/cj_page_${(qHash >>> 0).toString(16)}.json`;

    if (r2 && !isDebug && !noCache && pageNum <= 5) {
      try {
        const cachedObj = await r2.get(pageCacheKey);
        if (cachedObj) {
          const parsedCache = await cachedObj.json();
          if (
            parsedCache &&
            Array.isArray(parsedCache.products) &&
            parsedCache.products.length > 0 &&
            Date.now() - Number(parsedCache.savedAt || 0) < 300_000
          ) {
            return new Response(JSON.stringify({
              ok: true,
              source: 'cj_live_cache',
              endpoint: parsedCache.endpoint || 'v1_list',
              page: pageNum,
              pageSize,
              count: parsedCache.products.length,
              total: parsedCache.total || parsedCache.products.length,
              products: parsedCache.products
            }), {
              status: 200,
              headers: { ...corsHeaders, 'Cache-Control': 'public, max-age=120' }
            });
          }
        }
      } catch {}
    }

    async function cjFetchJson(targetUrl, accessToken) {
      let resp = await fetch(targetUrl, { headers: { 'CJ-Access-Token': accessToken } });
      let data = await resp.json();
      const msgLower = String(data?.message || '').toLowerCase();
      if (Number(data?.code) === 1600200 || resp.status === 429 || msgLower.includes('too many') || msgLower.includes('qps')) {
        await new Promise(r => setTimeout(r, 1150));
        resp = await fetch(targetUrl, { headers: { 'CJ-Access-Token': accessToken } });
        data = await resp.json();
      }
      return data;
    }

    async function fetchProductsFromCJ(accessToken) {
      const useV2 = Boolean(lv2 || lv3 || query);
      let v2Info = null;

      if (useV2) {
        const v2Url = new URL('https://developers.cjdropshipping.com/api2.0/v1/product/listV2');
        v2Url.searchParams.set('page', String(pageNum));
        v2Url.searchParams.set('size', String(Math.min(100, pageSize)));
        if (query) v2Url.searchParams.set('keyWord', query);
        if (categoryId) v2Url.searchParams.set('categoryId', categoryId);
        if (lv2) {
          v2Url.searchParams.set('lv2categoryList', lv2.split(',').filter(Boolean).slice(0, 20).join(','));
        } else if (lv3) {
          v2Url.searchParams.set('lv3categoryList', lv3.split(',').filter(Boolean).slice(0, 30).join(','));
        }

        const d = await cjFetchJson(v2Url.toString(), accessToken);
        if (isTokenError(d)) return { tokenInvalid: true, data: d };

        const parsed = extractListAndTotal(d);
        v2Info = { code: d.code, msg: d.message, keys: d.data ? Object.keys(d.data) : [], total: parsed.total, count: parsed.rawList.length };
        if (parsed.rawList.length > 0) {
          return { endpoint: 'listV2', rawList: parsed.rawList, total: parsed.total, v2Info, data: d };
        }
      }

      // v1/product/list allows pageSize=200 & categoryId (Lv3 or rotate across lv3 list by page!)
      const v1Url = new URL('https://developers.cjdropshipping.com/api2.0/v1/product/list');
      const lv3Array = lv3 ? lv3.split(',').map(x => x.trim()).filter(Boolean) : [];
      let v1Page = pageNum;
      let chosenCat = categoryId;
      if (!chosenCat && lv3Array.length > 0) {
        // Pick Lv3 category cleanly or spread across subcategories per page so user sees rich variety
        chosenCat = lv3Array[(pageNum - 1) % lv3Array.length];
        v1Page = Math.floor((pageNum - 1) / lv3Array.length) + 1;
      }

      v1Url.searchParams.set('pageNum', String(v1Page));
      v1Url.searchParams.set('pageSize', String(pageSize));
      if (chosenCat) v1Url.searchParams.set('categoryId', chosenCat);
      if (query) v1Url.searchParams.set('productNameEn', query);

      const d1 = await cjFetchJson(v1Url.toString(), accessToken);
      if (isTokenError(d1)) return { tokenInvalid: true, data: d1 };

      const parsed1 = extractListAndTotal(d1);

      // Final fallback if v1 had query on productNameEn returning 0 -> try productName
      if (parsed1.rawList.length === 0 && query) {
        const v1Fallback = new URL('https://developers.cjdropshipping.com/api2.0/v1/product/list');
        v1Fallback.searchParams.set('pageNum', String(pageNum));
        v1Fallback.searchParams.set('pageSize', String(pageSize));
        v1Fallback.searchParams.set('productName', query);
        const df = await cjFetchJson(v1Fallback.toString(), accessToken);
        const pf = extractListAndTotal(df);
        return { endpoint: 'v1_fallback', rawList: pf.rawList, total: pf.total, v2Info, v1Info: { code: df.code, msg: df.message }, data: df };
      }

      return {
        endpoint: 'v1_list',
        rawList: parsed1.rawList,
        total: parsed1.total,
        v2Info,
        v1Info: { code: d1.code, msg: d1.message, chosenCat },
        data: d1
      };
    }

    let result = await fetchProductsFromCJ(token);
    if (result.tokenInvalid) {
      token = await getCJAccessToken(env, cjEmail, cjApiKey, true);
      result = await fetchProductsFromCJ(token);
    }

    const products = (result.rawList || []).map(normalizeCJProduct);
    if (r2 && products.length > 0 && pageNum <= 5 && !isDebug) {
      try {
        await r2.put(pageCacheKey, JSON.stringify({
          endpoint: result.endpoint,
          total: result.total || products.length,
          products,
          savedAt: Date.now()
        }), { httpMetadata: { contentType: 'application/json' } });
      } catch {}
    }

    return new Response(JSON.stringify({
      ok: true,
      source: 'cj_live_api',
      endpoint: result.endpoint,
      page: pageNum,
      pageSize,
      count: products.length,
      total: result.total || products.length,
      diag: isDebug ? { v2Info: result.v2Info, v1Info: result.v1Info } : undefined,
      products
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Cache-Control': products.length > 0 ? 'public, max-age=120' : 'no-store' }
    });

  } catch (err) {
    return new Response(JSON.stringify({
      ok: false,
      source: 'error',
      count: 0,
      total: 0,
      products: [],
      message: err.message || 'Gagal terhubung ke gudang CJ.'
    }), { status: 200, headers: { ...corsHeaders, 'Cache-Control': 'no-store' } });
  }
}
