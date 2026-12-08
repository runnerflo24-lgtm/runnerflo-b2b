// Cloudflare Pages Function: /api/invite
// Enforces strict 1-code = 1-account single-use activation backed by Cloudflare R2 (PROJECTS_BUCKET).
// Once an invitation code is redeemed, its lock record in R2 prevents any future reuse or replay attacks.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-tenant-id, x-paas-id',
  'Content-Type': 'application/json'
};

function jsonRes(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), { status, headers: CORS });
}

function normalizeTenantId(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function normalizeInviteCode(raw) {
  return String(raw || '').trim().toUpperCase();
}

function isValidInviteFormat(code) {
  // Minimum 6 chars, alphanumeric/underscore/hyphen only — prevents tiny guesses & path traversal
  return /^[A-Z0-9][A-Z0-9_-]{5,47}$/.test(code);
}

async function sha256Hex(str) {
  const bytes = new TextEncoder().encode(str);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function maskCode(code) {
  if (code.length <= 4) return '****';
  return code.slice(0, 3) + '***' + code.slice(-2);
}

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS });
  }

  const r2 = env.PROJECTS_BUCKET || env.runnerflo_projects || env.BUCKET;
  if (!r2) {
    return jsonRes({
      ok: false,
      error: 'Cloudflare R2 storage tidak tersedia untuk verifikasi kode undangan.'
    }, 503);
  }

  const url = new URL(request.url);
  const action = url.searchParams.get('action') || (request.method === 'POST' ? 'redeem' : 'status');

  if (request.method === 'GET' && action === 'status') {
    return jsonRes({
      ok: true,
      service: 'Runnerflo Single-Use Invite Verification Engine',
      r2Connected: true,
      singleUseEnforced: true
    });
  }

  // Optional read-only availability check (does NOT claim or leak owner identity)
  if (request.method === 'GET' && action === 'check') {
    const code = normalizeInviteCode(url.searchParams.get('code'));
    if (!isValidInviteFormat(code)) {
      return jsonRes({ ok: false, available: false, error: 'Format kode undangan tidak valid (minimal 6 karakter).' }, 400);
    }
    const codeHash = await sha256Hex(code);
    const claimKey = `invites/used/${codeHash}.json`;
    const existing = await r2.head(claimKey).catch(() => null);
    if (existing) {
      return jsonRes({ ok: true, available: false, used: true });
    }
    return jsonRes({ ok: true, available: true, used: false });
  }

  // POST ?action=redeem — Atomic 1-code = 1-account redemption in Cloudflare R2
  if (request.method === 'POST' && action === 'redeem') {
    const body = await request.json().catch(() => ({}));
    const rawCode = body.inviteCode || body.code || '';
    const rawTenant = body.tenantId || body.paasId || body.accountId || '';
    const termsAccepted = body.termsAccepted || null;

    const code = normalizeInviteCode(rawCode);
    const tenantId = normalizeTenantId(rawTenant);

    if (!isValidInviteFormat(code)) {
      return jsonRes({
        ok: false,
        error: 'Kode undangan tidak valid. Masukkan minimal 6 karakter huruf/angka kode partner Anda.'
      }, 400);
    }

    if (!tenantId || tenantId.length < 3) {
      return jsonRes({
        ok: false,
        error: 'ID akun toko (tenantId) tidak valid.'
      }, 400);
    }

    if (body.requireTerms === true) {
      if (!termsAccepted || termsAccepted.doc1 !== true || termsAccepted.doc2 !== true) {
        return jsonRes({
          ok: false,
          error: 'Anda wajib mencentang kedua dokumen Syarat & Ketentuan terlebih dahulu.'
        }, 400);
      }
    }

    const codeHash = await sha256Hex(code);
    const claimKey = `invites/used/${codeHash}.json`;

    // 1. Strict check: Has this code ALREADY been used & stored in Cloudflare R2?
    const existingClaim = await r2.get(claimKey).catch(() => null);
    if (existingClaim) {
      return jsonRes({
        ok: false,
        codeStatus: 'already_used',
        error: 'Kode undangan ini sudah terpakai dan terkunci di Cloudflare (1 kode hanya untuk 1 akun). Tidak dapat digunakan lagi.'
      }, 409);
    }

    // 2. Also prevent one already-activated account from burning multiple extra codes cleanly?
    // Wait: allow account with existing unverified draft, or check existing verified license for same account.
    const existingAccountLicense = await r2.get(`tenants/${tenantId}/license.json`).catch(() => null);
    if (existingAccountLicense) {
      try {
        const licData = await existingAccountLicense.json();
        if (licData && licData.verified === true && licData.inviteCodeHash && licData.inviteCodeHash !== codeHash) {
          return jsonRes({
            ok: false,
            codeStatus: 'account_already_activated',
            error: 'Akun ini sudah pernah diaktivasi sebelumnya. 1 akun hanya menggunakan 1 kode undangan.'
          }, 409);
        }
      } catch {}
    }

    const nowIso = new Date().toISOString();
    const activationProof = await sha256Hex(`${codeHash}:${tenantId}:${nowIso}`);
    const claimPayload = {
      status: 'used',
      codeHash,
      codeMasked: maskCode(code),
      claimedByTenantId: tenantId,
      claimedAt: nowIso,
      activationProof,
      source: String(body.source || 'invite_page')
    };

    // 3. Conditional R2 PUT (onlyIf etagDoesNotMatch: '*') prevents race-condition reuse
    try {
      const putResult = await r2.put(claimKey, JSON.stringify(claimPayload, null, 2), {
        onlyIf: { etagDoesNotMatch: '*' },
        httpMetadata: { contentType: 'application/json' },
        customMetadata: {
          claimedByTenantId: tenantId,
          claimedAt: nowIso
        }
      });
      if (!putResult) {
        return jsonRes({
          ok: false,
          codeStatus: 'already_used',
          error: 'Kode undangan ini baru saja terpakai dan terkunci di Cloudflare (1 kode hanya untuk 1 akun).'
        }, 409);
      }
    } catch (err) {
      // R2 throws PreconditionFailed (412) if object appeared concurrently
      const msg = String((err && err.message) || '');
      if (msg.includes('412') || msg.toLowerCase().includes('precondition') || msg.toLowerCase().includes('exist')) {
        return jsonRes({
          ok: false,
          codeStatus: 'already_used',
          error: 'Kode undangan ini sudah terpakai dan terkunci di Cloudflare (1 kode hanya untuk 1 akun).'
        }, 409);
      }
      return jsonRes({
        ok: false,
        error: 'Gagal menyimpan kunci kode undangan ke Cloudflare R2: ' + msg
      }, 500);
    }

    // 4. Persist authoritative verified status onto the tenant's R2 records
    const tenantLicense = {
      tenantId,
      inviteCodeMasked: maskCode(code),
      inviteCodeHash: codeHash,
      authType: 'partner_invitation',
      termsAccepted: termsAccepted || { doc1: true, doc2: true },
      verified: true,
      verifiedAt: nowIso,
      activationProof,
      singleUseLocked: true
    };

    await Promise.all([
      r2.put(`tenants/${tenantId}/license.json`, JSON.stringify(tenantLicense, null, 2), {
        httpMetadata: { contentType: 'application/json' }
      }),
      r2.put(`tenants/${tenantId}/invite_status.json`, JSON.stringify(tenantLicense, null, 2), {
        httpMetadata: { contentType: 'application/json' }
      })
    ]);

    return jsonRes({
      ok: true,
      verified: true,
      tenantId,
      codeMasked: maskCode(code),
      verifiedAt: nowIso,
      activationProof,
      singleUseLocked: true
    }, 200);
  }

  return jsonRes({ error: 'Method/action not supported.' }, 405);
}
