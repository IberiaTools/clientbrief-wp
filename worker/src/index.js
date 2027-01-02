/**
 * ClientBrief WP — Cloudflare Worker API & Portal Router (v0.2.0)
 * D1-first zero-card SaaS backend with optional R2 storage adapter.
 */

import {
  DEFAULT_PORTAL_TTL_DAYS,
  MAX_PORTAL_TTL_DAYS,
  PURGE_GRACE_DAYS,
  READ_LIMIT_PER_MIN,
  WRITE_LIMIT_PER_MIN,
  checkAndBumpDailyWrites,
  checkRateLimit,
  clearBadTokenStrikes,
  computeApprovalCanonicalPayload,
  extractBearerToken,
  getClientIp,
  hashWithPepper,
  htmlResponse,
  isLockedOut,
  isSafeHttpsUrl,
  isSafeSiteUrl,
  jsonResponse,
  randomId,
  randomToken,
  readBoundedJson,
  recordBadTokenStrike,
  sanitizeHexColor,
  sanitizeText,
  securityHeaders,
  sha256Hex,
  timingSafeEqualHex,
  utcDayString,
} from './security.js';
import { getPlanLimits, validatePolarLicense } from './polar.js';
import { ONBOARDING_PRESETS, buildDemoPortal, listPresets } from './presets.js';
import { getStorageAdapter } from './storage.js';
import {
  renderContentSnareAltEsPage,
  renderContentSnareAltPage,
  renderContentSnareAltPtPage,
  renderLandingPage,
  renderOnboardingChecklistPage,
  renderPortalPage,
  renderPrivacyPage,
  renderProgressPage,
  renderTermsPage,
} from './portal_ui.js';

export const SERVICE_VERSION = '0.2.0';

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|headless|curl|wget|python|axios|node|go-http|okhttp|uptime|monitor|pingdom|lighthouse|facebookexternalhit|twitterbot|linkedinbot|slackbot|discordbot|whatsapp|telegrambot|preview|scanner|checker|ahrefs|semrush|mj12|bytespider|gptbot|claudebot/i;

export function isLikelyBot(userAgent) {
  const ua = String(userAgent || '').trim();
  if (!ua) return true;
  return BOT_UA_PATTERN.test(ua);
}

export const CHECKOUT_TARGETS = {
  pro: 'https://buy.polar.sh/polar_cl_jKKEsIjXET9ToHSJe0buyEJyix528sL2Cslxg0Xq9ft',
  agency: 'https://buy.polar.sh/polar_cl_ws2sp6MWEp4yXCcQz9ZntiyeDdfrgr4SE7KUo2VeQwS',
  'bg-pro': 'https://buy.polar.sh/polar_cl_EmKJHXV1kGZrzxIKXn6yAIgqPal32HyrRD1tx1jm6rM',
  'bg-team': 'https://buy.polar.sh/polar_cl_iJZm18xN4NScodRUBhy4KXbXtHSabxBNvQVAF0kGlp0',
  'cra-pro': 'https://buy.polar.sh/polar_cl_xBQYTTXIR5Hg2YTdg5mJLifXy0EGtNHQwcbjY05Yt2c',
  'cra-team': 'https://buy.polar.sh/polar_cl_RVL0B8i1fjoAXKsm8m45sZzN1Ehgs6Zc7tSWo01308D',
  'isdoc-pro': 'https://buy.polar.sh/polar_cl_DMuBd0hJovhxPgvdiZMBr8VhoJXw7IFzs0yVG20OPXK',
  'nr-growth': 'https://buy.polar.sh/polar_cl_bxbL797Q3MnLFmD1cY6iO3a2p3opCO6dUbz5f0d34dn',
  'nr-pro': 'https://buy.polar.sh/polar_cl_5br4lwARZDUaREgUaMZYqVIWvOEja6VIeigqR2MQcqx',
};

async function authenticateSite(request, env, db, nowSec) {
  const ip = getClientIp(request);
  const lockKey = `bad_site:${ip}`;
  const lock = await isLockedOut(db, lockKey, nowSec);
  if (lock.locked) {
    return { ok: false, status: 429, error: 'Too many invalid API key attempts. Locked temporarily.', retryAfter: lock.retryAfter };
  }

  const token = extractBearerToken(request);
  if (!token) {
    return { ok: false, status: 401, error: 'Missing Authorization: Bearer <api_key> header.' };
  }

  const tokenHash = await hashWithPepper(token, env.TOKEN_PEPPER);
  const site = await db
    .prepare('SELECT * FROM sites WHERE api_key_hash = ?')
    .bind(tokenHash)
    .first();

  if (!site || !timingSafeEqualHex(site.api_key_hash, tokenHash)) {
    const strike = await recordBadTokenStrike(db, lockKey, nowSec);
    if (strike.locked) {
      return { ok: false, status: 429, error: 'Too many invalid API key attempts. Locked for 15 minutes.', retryAfter: strike.retryAfter };
    }
    return { ok: false, status: 401, error: 'Invalid site API key.' };
  }

  await clearBadTokenStrikes(db, lockKey);
  return { ok: true, site };
}

async function authenticatePortal(request, env, db, portalId, nowSec) {
  const ip = getClientIp(request);
  const lockKey = `bad_portal:${portalId}:${ip}`;
  const lock = await isLockedOut(db, lockKey, nowSec);
  if (lock.locked) {
    return { ok: false, status: 429, error: 'Too many invalid magic-token attempts. Locked for 15 minutes.', retryAfter: lock.retryAfter };
  }

  const token = extractBearerToken(request);
  if (!token) {
    return { ok: false, status: 401, error: 'Missing magic token in Authorization: Bearer header.' };
  }

  const portal = await db
    .prepare('SELECT p.*, s.plan AS site_plan FROM portals p JOIN sites s ON s.id = p.site_id WHERE p.id = ?')
    .bind(portalId)
    .first();
  if (!portal) {
    const strike = await recordBadTokenStrike(db, lockKey, nowSec);
    return strike.locked
      ? { ok: false, status: 429, error: 'Too many invalid attempts. Locked for 15 minutes.', retryAfter: strike.retryAfter }
      : { ok: false, status: 401, error: 'Invalid portal or magic token.' };
  }

  const tokenHash = await hashWithPepper(token, env.TOKEN_PEPPER);
  if (!timingSafeEqualHex(portal.token_hash, tokenHash)) {
    const strike = await recordBadTokenStrike(db, lockKey, nowSec);
    if (strike.locked) {
      return { ok: false, status: 429, error: 'Too many invalid magic-token attempts. Locked for 15 minutes.', retryAfter: strike.retryAfter };
    }
    return { ok: false, status: 401, error: 'Invalid magic token.' };
  }

  if (portal.status === 'revoked') {
    return { ok: false, status: 403, error: 'This magic link has been revoked by the agency.' };
  }

  if (Number(portal.expires_at) <= nowSec && portal.status !== 'approved') {
    return { ok: false, status: 410, error: 'This portal link has expired.' };
  }

  await clearBadTokenStrikes(db, lockKey);
  return { ok: true, portal };
}

async function authenticateProgress(request, env, db, portalId, nowSec) {
  const ip = getClientIp(request);
  const lockKey = `bad_progress:${portalId}:${ip}`;
  const lock = await isLockedOut(db, lockKey, nowSec);
  if (lock.locked) {
    return { ok: false, status: 429, error: 'Too many invalid progress-token attempts. Locked for 15 minutes.', retryAfter: lock.retryAfter };
  }

  const token = extractBearerToken(request);
  if (!token) {
    return { ok: false, status: 401, error: 'Missing read-only token in Authorization: Bearer header.' };
  }

  const portal = await db
    .prepare('SELECT p.*, s.plan AS site_plan FROM portals p JOIN sites s ON s.id = p.site_id WHERE p.id = ?')
    .bind(portalId)
    .first();
  if (!portal || !portal.read_token_hash) {
    const strike = await recordBadTokenStrike(db, lockKey, nowSec);
    return strike.locked
      ? { ok: false, status: 429, error: 'Too many invalid attempts. Locked for 15 minutes.', retryAfter: strike.retryAfter }
      : { ok: false, status: 401, error: 'Invalid portal or read-only token.' };
  }

  const tokenHash = await hashWithPepper(token, env.TOKEN_PEPPER);
  if (!timingSafeEqualHex(portal.read_token_hash, tokenHash)) {
    const strike = await recordBadTokenStrike(db, lockKey, nowSec);
    if (strike.locked) {
      return { ok: false, status: 429, error: 'Too many invalid progress-token attempts. Locked for 15 minutes.', retryAfter: strike.retryAfter };
    }
    return { ok: false, status: 401, error: 'Invalid read-only progress token.' };
  }

  if (portal.status === 'revoked') {
    return { ok: false, status: 403, error: 'This progress link has been revoked by the agency.' };
  }

  if (Number(portal.expires_at) <= nowSec && portal.status !== 'approved') {
    return { ok: false, status: 410, error: 'This progress link has expired.' };
  }

  await clearBadTokenStrikes(db, lockKey);
  return { ok: true, portal };
}

function serializePortalPublic(portal, planOverride) {
  const rawPlan = planOverride || portal.site_plan || portal.plan || 'free';
  const plan = rawPlan === 'pro' || rawPlan === 'agency' ? rawPlan : 'free';
  return {
    id: portal.id,
    title: portal.title,
    client_name: portal.client_name,
    preset: portal.preset,
    plan,
    status: portal.status,
    token_version: portal.token_version,
    approval_receipt_hash: portal.approval_receipt_hash || null,
    approved_at: portal.approved_at || null,
    expires_at: portal.expires_at,
    brand_name: portal.brand_name,
    brand_color: portal.brand_color,
    created_at: portal.created_at,
    updated_at: portal.updated_at,
  };
}

function inferStatus(contentText, assetUrl, charTarget) {
  const txt = String(contentText || '').trim();
  const asset = String(assetUrl || '').trim();
  if (!txt && !asset) return 'empty';
  const target = Number(charTarget) || 200;
  if (txt.length >= Math.min(target * 0.45, 120) || (asset && txt.length >= 20)) return 'ready';
  return 'draft';
}

export async function runScheduledPurge(env, nowSec = Math.floor(Date.now() / 1000)) {
  const db = env.DB;
  if (!db) return { purgedPortals: 0, prunedRateLimits: 0 };

  const storage = getStorageAdapter(env);
  const expiredThreshold = nowSec - PURGE_GRACE_DAYS * 86400;

  const toPurge = await db
    .prepare('SELECT id FROM portals WHERE purge_after <= ? OR (expires_at <= ? AND status != ?)')
    .bind(nowSec, expiredThreshold, 'draft')
    .all();

  const rows = toPurge?.results || [];
  for (const row of rows) {
    await storage.deletePortalAssets(row.id);
    await db.prepare('DELETE FROM sections WHERE portal_id = ?').bind(row.id).run();
    await db.prepare('DELETE FROM portals WHERE id = ?').bind(row.id).run();
  }

  const rlCut = nowSec - 86400;
  const rlRes = await db
    .prepare('DELETE FROM rate_limits WHERE window_start < ? AND locked_until < ?')
    .bind(rlCut, nowSec)
    .run();

  return {
    purgedPortals: rows.length,
    prunedRateLimits: rlRes?.meta?.changes || 0,
  };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method.toUpperCase();
    const nowSec = Math.floor(Date.now() / 1000);
    const db = env?.DB;
    const storage = getStorageAdapter(env);

    if (method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: securityHeaders({ origin: request.headers.get('origin') || '' }),
      });
    }

    // Public pages (zero D1 writes!)
    const isPublicRead = method === 'GET' || method === 'HEAD';
    const respondPublic = (resp) =>
      method === 'HEAD' ? new Response(null, { status: resp.status, headers: resp.headers }) : resp;

    if (isPublicRead && path === '/health') {
      return respondPublic(
        jsonResponse({
          ok: true,
          service: 'clientbrief-wp',
          version: SERVICE_VERSION,
          storage_driver: storage.driver,
          direct_uploads: storage.directUploadsEnabled,
          db_bound: Boolean(db),
          time: new Date(nowSec * 1000).toISOString(),
        })
      );
    }

    if (isPublicRead && path === '/') {
      return respondPublic(htmlResponse(renderLandingPage()));
    }

    if (isPublicRead && path === '/demo') {
      return respondPublic(htmlResponse(renderPortalPage({ portalId: 'demo-preview', isDemo: true, demoData: buildDemoPortal() })));
    }

    if (isPublicRead && path === '/privacy') {
      return respondPublic(htmlResponse(renderPrivacyPage()));
    }

    if (isPublicRead && path === '/terms') {
      return respondPublic(htmlResponse(renderTermsPage()));
    }

    if (isPublicRead && path === '/content-snare-alternative') {
      return respondPublic(htmlResponse(renderContentSnareAltPage()));
    }

    if (isPublicRead && (path === '/es/alternativa-content-snare' || path === '/es/alternativa-content-snare/')) {
      return respondPublic(htmlResponse(renderContentSnareAltEsPage()));
    }

    if (isPublicRead && (path === '/pt/alternativa-content-snare' || path === '/pt/alternativa-content-snare/')) {
      return respondPublic(htmlResponse(renderContentSnareAltPtPage()));
    }

    if (isPublicRead && path === '/wordpress-client-onboarding-checklist') {
      return respondPublic(htmlResponse(renderOnboardingChecklistPage()));
    }

    if (isPublicRead && path === '/robots.txt') {
      const origin = `${url.protocol}//${url.host}`;
      const body = `User-agent: *\nAllow: /\nAllow: /demo\nAllow: /content-snare-alternative\nAllow: /es/alternativa-content-snare\nAllow: /pt/alternativa-content-snare\nAllow: /wordpress-client-onboarding-checklist\nAllow: /privacy\nAllow: /terms\nDisallow: /p/\nDisallow: /s/\nDisallow: /v1/\nSitemap: ${origin}/sitemap.xml\n`;
      return respondPublic(new Response(body, { status: 200, headers: securityHeaders({ contentType: 'text/plain; charset=utf-8' }) }));
    }

    if (isPublicRead && path === '/sitemap.xml') {
      const origin = `${url.protocol}//${url.host}`;
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${origin}/</loc><priority>1.0</priority></url>\n  <url><loc>${origin}/demo</loc><priority>0.9</priority></url>\n  <url><loc>${origin}/content-snare-alternative</loc><priority>0.8</priority></url>\n  <url><loc>${origin}/es/alternativa-content-snare</loc><priority>0.8</priority></url>\n  <url><loc>${origin}/pt/alternativa-content-snare</loc><priority>0.8</priority></url>\n  <url><loc>${origin}/wordpress-client-onboarding-checklist</loc><priority>0.8</priority></url>\n  <url><loc>${origin}/privacy</loc><priority>0.4</priority></url>\n  <url><loc>${origin}/terms</loc><priority>0.4</priority></url>\n</urlset>\n`;
      return respondPublic(new Response(xml, { status: 200, headers: securityHeaders({ contentType: 'application/xml; charset=utf-8' }) }));
    }

    const portalPageMatch = path.match(/^\/p\/([a-zA-Z0-9_-]{4,64})$/);
    if (isPublicRead && portalPageMatch) {
      return respondPublic(htmlResponse(renderPortalPage({ portalId: portalPageMatch[1], isDemo: false })));
    }

    const progressPageMatch = path.match(/^\/s\/([a-zA-Z0-9_-]{4,64})$/);
    if (isPublicRead && progressPageMatch) {
      return respondPublic(htmlResponse(renderProgressPage({ portalId: progressPageMatch[1] })));
    }

    if (method === 'GET' && path === '/v1/presets') {
      return jsonResponse({ presets: listPresets() });
    }

    // Zero-cookie, zero-PII checkout click attribution redirect: GET/HEAD /go/:target?ref=<slug>
    const goMatch = path.match(/^\/go\/([a-z0-9_-]{1,32})$/i);
    if (isPublicRead && goMatch) {
      const target = goMatch[1].toLowerCase();
      if (!Object.hasOwn(CHECKOUT_TARGETS, target)) {
        return respondPublic(jsonResponse({ error: 'Unknown checkout target.' }, 404));
      }
      const location = CHECKOUT_TARGETS[target];
      const ua = request.headers.get('user-agent') || '';
      if (method === 'GET' && db && !isLikelyBot(ua)) {
        const rawRef = url.searchParams.get('ref') || '';
        const ref = /^[a-z0-9_-]{1,24}$/i.test(rawRef) ? rawRef : 'direct';
        const day = utcDayString(nowSec * 1000);
        try {
          const fuse = await checkAndBumpDailyWrites(db, 1, undefined, day);
          if (fuse.allowed) {
            await db
              .prepare(
                'INSERT INTO checkout_clicks (day, target, ref, clicks) VALUES (?, ?, ?, 1) ' +
                  'ON CONFLICT(day, target, ref) DO UPDATE SET clicks = clicks + 1'
              )
              .bind(day, target, ref)
              .run();
          }
        } catch {
          // Never block checkout redirect on telemetry or fuse errors
        }
      }
      return new Response(null, {
        status: 302,
        headers: {
          ...securityHeaders({ contentType: 'text/plain; charset=utf-8' }),
          Location: location,
        },
      });
    }

    // Aggregate-only public checkout click metrics (zero PII)
    if (isPublicRead && path === '/v1/metrics/public') {
      if (!db) {
        return respondPublic(jsonResponse({ error: 'Database binding unavailable.' }, 503));
      }
      const res = await db
        .prepare('SELECT target, ref, SUM(clicks) AS clicks FROM checkout_clicks GROUP BY target, ref')
        .all();
      let totalClicks = 0;
      const byTarget = {};
      const byRef = {};
      for (const row of res?.results || []) {
        const clicks = Number(row.clicks || 0);
        totalClicks += clicks;
        byTarget[row.target] = (byTarget[row.target] || 0) + clicks;
        byRef[row.ref] = (byRef[row.ref] || 0) + clicks;
      }
      return respondPublic(
        jsonResponse({
          total_clicks: totalClicks,
          by_target: byTarget,
          by_ref: byRef,
          updated_at: new Date(nowSec * 1000).toISOString(),
        })
      );
    }

    // All API routes below require D1 binding
    if (!db) {
      return jsonResponse({ error: 'Database binding unavailable.' }, 503);
    }

    const ip = getClientIp(request);

    // Rate limiting by read vs write
    const isWrite = method === 'POST' || method === 'PATCH' || method === 'PUT' || method === 'DELETE';
    const rl = await checkRateLimit(
      db,
      `rl:${isWrite ? 'w' : 'r'}:${ip}`,
      isWrite ? WRITE_LIMIT_PER_MIN : READ_LIMIT_PER_MIN,
      60,
      nowSec
    );
    if (!rl.allowed) {
      return jsonResponse({ error: 'Rate limit exceeded. Slow down and retry.' }, 429, { 'Retry-After': String(rl.retryAfter) });
    }

    // Global D1 write fuse (protects 100K/day free tier)
    if (isWrite) {
      const fuse = await checkAndBumpDailyWrites(db, 1);
      if (!fuse.allowed) {
        return jsonResponse({ error: 'Daily write safety limit reached. Try again after 00:00 UTC.' }, 503);
      }
    }

    // POST /v1/sites/register
    if (method === 'POST' && path === '/v1/sites/register') {
      const parsed = await readBoundedJson(request);
      if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status);

      const siteUrl = String(parsed.data.site_url || '').trim();
      if (!isSafeSiteUrl(siteUrl)) {
        return jsonResponse({ error: 'Valid http(s) site_url is required.' }, 400);
      }

      const brandName = sanitizeText(parsed.data.brand_name || 'ClientBrief WP', 80).trim() || 'ClientBrief WP';
      const brandColor = sanitizeHexColor(parsed.data.brand_color);
      const siteId = randomId('site');
      const apiKey = `cbwp_sk_${randomToken(24)}`;
      const apiKeyHash = await hashWithPepper(apiKey, env.TOKEN_PEPPER);

      await db
        .prepare(
          'INSERT INTO sites (id, site_url, api_key_hash, plan, brand_name, brand_color, created_at, updated_at) ' +
            "VALUES (?, ?, ?, 'free', ?, ?, ?, ?)"
        )
        .bind(siteId, siteUrl, apiKeyHash, brandName, brandColor, nowSec, nowSec)
        .run();

      return jsonResponse(
        {
          site_id: siteId,
          api_key: apiKey,
          plan: 'free',
          limits: getPlanLimits('free'),
          storage_driver: storage.driver,
        },
        201
      );
    }

    // POST /v1/sites/license
    if (method === 'POST' && path === '/v1/sites/license') {
      const auth = await authenticateSite(request, env, db, nowSec);
      if (!auth.ok) {
        return jsonResponse({ error: auth.error }, auth.status, auth.retryAfter ? { 'Retry-After': String(auth.retryAfter) } : {});
      }
      const parsed = await readBoundedJson(request);
      if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status);

      const result = await validatePolarLicense({
        db,
        site: auth.site,
        licenseKey: parsed.data.license_key,
        env,
        nowSec,
      });

      return jsonResponse({ ...result, limits: getPlanLimits(result.plan) }, result.ok ? 200 : 400);
    }

    // Agency Routes: /v1/portals
    if (path === '/v1/portals' && method === 'POST') {
      const auth = await authenticateSite(request, env, db, nowSec);
      if (!auth.ok) {
        return jsonResponse({ error: auth.error }, auth.status, auth.retryAfter ? { 'Retry-After': String(auth.retryAfter) } : {});
      }
      const parsed = await readBoundedJson(request);
      if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status);

      const limits = getPlanLimits(auth.site.plan);
      const activeCountRow = await db
        .prepare("SELECT COUNT(*) AS cnt FROM portals WHERE site_id = ? AND status IN ('draft', 'in_progress')")
        .bind(auth.site.id)
        .first();
      const activeCount = Number(activeCountRow?.cnt || 0);
      if (activeCount >= limits.maxActivePortals) {
        return jsonResponse(
          {
            error: `Your ${limits.name} plan allows ${limits.maxActivePortals} active portal(s). Archive/delete an existing portal or upgrade.`,
            code: 'PLAN_LIMIT_REACHED',
          },
          402
        );
      }

      const presetKey = ONBOARDING_PRESETS[parsed.data.preset] ? parsed.data.preset : 'agency-launch';
      const preset = ONBOARDING_PRESETS[presetKey];
      const title = sanitizeText(parsed.data.title || preset.name, 140).trim() || preset.name;
      const clientName = sanitizeText(parsed.data.client_name || 'Client', 120).trim() || 'Client';
      const requestedTtl = Number(parsed.data.ttl_days || DEFAULT_PORTAL_TTL_DAYS);
      const ttlDays = Math.min(MAX_PORTAL_TTL_DAYS, Math.max(1, Number.isFinite(requestedTtl) ? Math.floor(requestedTtl) : DEFAULT_PORTAL_TTL_DAYS));

      const rawSections = Array.isArray(parsed.data.sections) && parsed.data.sections.length > 0 ? parsed.data.sections : preset.sections;
      const sectionsToInsert = rawSections.slice(0, limits.maxSections);

      const portalId = randomId('p');
      const magicToken = randomToken(32);
      const readToken = randomToken(32);
      const tokenHash = await hashWithPepper(magicToken, env.TOKEN_PEPPER);
      const readTokenHash = await hashWithPepper(readToken, env.TOKEN_PEPPER);
      const expiresAt = nowSec + ttlDays * 86400;
      const purgeAfter = expiresAt + PURGE_GRACE_DAYS * 86400;
      const brandName = limits.customBranding
        ? sanitizeText(parsed.data.brand_name || auth.site.brand_name || 'ClientBrief WP', 80).trim()
        : 'ClientBrief WP';
      const brandColor = limits.customBranding ? sanitizeHexColor(parsed.data.brand_color || auth.site.brand_color) : '#2563eb';

      await db
        .prepare(
          'INSERT INTO portals (id, site_id, title, client_name, preset, status, token_hash, read_token_hash, token_version, expires_at, purge_after, brand_name, brand_color, created_at, updated_at) ' +
            "VALUES (?, ?, ?, ?, ?, 'in_progress', ?, ?, 1, ?, ?, ?, ?, ?, ?)"
        )
        .bind(portalId, auth.site.id, title, clientName, presetKey, tokenHash, readTokenHash, expiresAt, purgeAfter, brandName, brandColor, nowSec, nowSec)
        .run();

      const insertedSections = [];
      for (let i = 0; i < sectionsToInsert.length; i++) {
        const s = sectionsToInsert[i];
        const secId = randomId('sec');
        const pageGroup = sanitizeText(s.page_group || 'General', 48).trim() || 'General';
        const secKey = sanitizeText(s.section_key || `section_${i + 1}`, 48).replace(/[^a-zA-Z0-9_-]/g, '_') || `section_${i + 1}`;
        const secTitle = sanitizeText(s.title || `Section ${i + 1}`, 120).trim();
        const secPrompt = sanitizeText(s.prompt || '', 600).trim();
        const charTarget = Math.min(5000, Math.max(50, Number(s.char_target) || 300));
        const isReq = s.is_required === 0 || s.is_required === false ? 0 : 1;

        await db
          .prepare(
            'INSERT INTO sections (id, portal_id, sort_order, page_group, section_key, title, prompt, content_text, char_target, asset_url, asset_label, is_required, status, updated_at) ' +
              "VALUES (?, ?, ?, ?, ?, ?, ?, '', ?, '', '', ?, 'empty', ?)"
          )
          .bind(secId, portalId, i + 1, pageGroup, secKey, secTitle, secPrompt, charTarget, isReq, nowSec)
          .run();

        insertedSections.push({
          id: secId,
          sort_order: i + 1,
          page_group: pageGroup,
          section_key: secKey,
          title: secTitle,
          prompt: secPrompt,
          content_text: '',
          char_target: charTarget,
          asset_url: '',
          asset_label: '',
          is_required: isReq,
          status: 'empty',
        });
      }

      const origin = `${url.protocol}//${url.host}`;
      return jsonResponse(
        {
          portal: {
            id: portalId,
            title,
            client_name: clientName,
            preset: presetKey,
            plan: auth.site.plan === 'pro' || auth.site.plan === 'agency' ? auth.site.plan : 'free',
            status: 'in_progress',
            expires_at: expiresAt,
            purge_after: purgeAfter,
            brand_name: brandName,
            brand_color: brandColor,
          },
          portal_url: `${origin}/p/${portalId}#t=${magicToken}`,
          progress_url: `${origin}/s/${portalId}#r=${readToken}`,
          sections: insertedSections,
        },
        201
      );
    }

    if (path === '/v1/portals' && method === 'GET') {
      const auth = await authenticateSite(request, env, db, nowSec);
      if (!auth.ok) {
        return jsonResponse({ error: auth.error }, auth.status, auth.retryAfter ? { 'Retry-After': String(auth.retryAfter) } : {});
      }

      const list = await db
        .prepare('SELECT * FROM portals WHERE site_id = ? ORDER BY created_at DESC LIMIT 50')
        .bind(auth.site.id)
        .all();

      const results = [];
      for (const p of list?.results || []) {
        const counts = await db
          .prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'ready' THEN 1 ELSE 0 END) AS ready FROM sections WHERE portal_id = ?")
          .bind(p.id)
          .first();
        results.push({
          ...serializePortalPublic(p, auth.site.plan),
          section_count: Number(counts?.total || 0),
          ready_count: Number(counts?.ready || 0),
        });
      }

      return jsonResponse({ plan: auth.site.plan, limits: getPlanLimits(auth.site.plan), portals: results });
    }

    // Agency portal detail / rotate / GDPR delete
    const agencyPortalMatch = path.match(/^\/v1\/portals\/([a-zA-Z0-9_-]{4,64})(\/rotate)?$/);
    if (agencyPortalMatch) {
      const auth = await authenticateSite(request, env, db, nowSec);
      if (!auth.ok) {
        return jsonResponse({ error: auth.error }, auth.status, auth.retryAfter ? { 'Retry-After': String(auth.retryAfter) } : {});
      }
      const portalId = agencyPortalMatch[1];
      const isRotate = Boolean(agencyPortalMatch[2]);

      const portal = await db
        .prepare('SELECT * FROM portals WHERE id = ? AND site_id = ?')
        .bind(portalId, auth.site.id)
        .first();
      if (!portal) {
        return jsonResponse({ error: 'Portal not found.' }, 404);
      }

      if (method === 'GET' && !isRotate) {
        const secRows = await db
          .prepare('SELECT id, portal_id, sort_order, page_group, section_key, title, prompt, content_text, char_target, asset_url, asset_label, is_required, status, updated_at FROM sections WHERE portal_id = ? ORDER BY sort_order ASC')
          .bind(portalId)
          .all();
        return jsonResponse({
          portal: serializePortalPublic(portal, auth.site.plan),
          sections: (secRows?.results || []).map((s) => ({ ...s, page_group: s.page_group || 'General' })),
        });
      }

      if (method === 'POST' && isRotate) {
        const magicToken = randomToken(32);
        const readToken = randomToken(32);
        const tokenHash = await hashWithPepper(magicToken, env.TOKEN_PEPPER);
        const readTokenHash = await hashWithPepper(readToken, env.TOKEN_PEPPER);
        const nextVersion = Number(portal.token_version || 1) + 1;
        const expiresAt = nowSec + DEFAULT_PORTAL_TTL_DAYS * 86400;
        const purgeAfter = expiresAt + PURGE_GRACE_DAYS * 86400;
        const nextStatus = portal.status === 'revoked' || portal.status === 'expired' ? 'in_progress' : portal.status;

        await db
          .prepare('UPDATE portals SET token_hash = ?, read_token_hash = ?, token_version = ?, status = ?, expires_at = ?, purge_after = ?, updated_at = ? WHERE id = ?')
          .bind(tokenHash, readTokenHash, nextVersion, nextStatus, expiresAt, purgeAfter, nowSec, portalId)
          .run();

        const origin = `${url.protocol}//${url.host}`;
        return jsonResponse({
          portal_id: portalId,
          token_version: nextVersion,
          status: nextStatus,
          expires_at: expiresAt,
          portal_url: `${origin}/p/${portalId}#t=${magicToken}`,
          progress_url: `${origin}/s/${portalId}#r=${readToken}`,
        });
      }

      if (method === 'DELETE' && !isRotate) {
        await storage.deletePortalAssets(portalId);
        await db.prepare('DELETE FROM sections WHERE portal_id = ?').bind(portalId).run();
        await db.prepare('DELETE FROM portals WHERE id = ?').bind(portalId).run();
        return jsonResponse({ deleted: true, portal_id: portalId, gdpr_erased_at: nowSec });
      }
    }

    // Read-Only Progress Share API: GET /v1/progress/:id
    const progressGetMatch = path.match(/^\/v1\/progress\/([a-zA-Z0-9_-]{4,64})$/);
    if (progressGetMatch && method === 'GET') {
      const portalId = progressGetMatch[1];
      const auth = await authenticateProgress(request, env, db, portalId, nowSec);
      if (!auth.ok) {
        return jsonResponse({ error: auth.error }, auth.status, auth.retryAfter ? { 'Retry-After': String(auth.retryAfter) } : {});
      }

      const secRows = await db
        .prepare('SELECT id, sort_order, page_group, title, is_required, status FROM sections WHERE portal_id = ? ORDER BY sort_order ASC')
        .bind(portalId)
        .all();

      const rows = secRows?.results || [];
      let ready = 0;
      let draft = 0;
      let empty = 0;
      const groupMap = new Map();

      for (const s of rows) {
        const st = s.status === 'ready' || s.status === 'draft' ? s.status : 'empty';
        if (st === 'ready') ready++;
        else if (st === 'draft') draft++;
        else empty++;

        const pg = s.page_group || 'General';
        if (!groupMap.has(pg)) {
          groupMap.set(pg, { page_group: pg, total: 0, ready: 0, sections: [] });
        }
        const g = groupMap.get(pg);
        g.total += 1;
        if (st === 'ready') g.ready += 1;
        g.sections.push({
          title: s.title,
          status: st,
          is_required: Number(s.is_required) ? 1 : 0,
        });
      }

      const total = rows.length;
      const percent = total > 0 ? Math.round(((ready + draft * 0.5) / total) * 100) : 0;

      return jsonResponse({
        portal: {
          ...serializePortalPublic(auth.portal, auth.portal.site_plan),
          read_only: true,
        },
        progress: {
          total,
          ready,
          draft,
          empty,
          percent,
        },
        groups: [...groupMap.values()],
      });
    }

    // Client Magic-Link API: GET /v1/portal/:id
    const clientGetMatch = path.match(/^\/v1\/portal\/([a-zA-Z0-9_-]{4,64})$/);
    if (clientGetMatch && method === 'GET') {
      const portalId = clientGetMatch[1];
      const auth = await authenticatePortal(request, env, db, portalId, nowSec);
      if (!auth.ok) {
        return jsonResponse({ error: auth.error }, auth.status, auth.retryAfter ? { 'Retry-After': String(auth.retryAfter) } : {});
      }

      const secRows = await db
        .prepare('SELECT id, portal_id, sort_order, page_group, section_key, title, prompt, content_text, char_target, asset_url, asset_label, is_required, status, updated_at FROM sections WHERE portal_id = ? ORDER BY sort_order ASC')
        .bind(portalId)
        .all();

      return jsonResponse({
        portal: serializePortalPublic(auth.portal, auth.portal.site_plan),
        sections: (secRows?.results || []).map((s) => ({ ...s, page_group: s.page_group || 'General' })),
        storage_driver: storage.driver,
        direct_uploads: storage.directUploadsEnabled,
      });
    }

    // Client Magic-Link API: PATCH /v1/portal/:id/sections/:sid
    const clientPatchMatch = path.match(/^\/v1\/portal\/([a-zA-Z0-9_-]{4,64})\/sections\/([a-zA-Z0-9_-]{4,64})$/);
    if (clientPatchMatch && method === 'PATCH') {
      const [, portalId, sectionId] = clientPatchMatch;
      const auth = await authenticatePortal(request, env, db, portalId, nowSec);
      if (!auth.ok) {
        return jsonResponse({ error: auth.error }, auth.status, auth.retryAfter ? { 'Retry-After': String(auth.retryAfter) } : {});
      }
      if (auth.portal.status === 'approved') {
        return jsonResponse({ error: 'Portal is already approved and locked. Ask your agency to reopen it if edits are needed.' }, 409);
      }

      const parsed = await readBoundedJson(request);
      if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status);

      const existing = await db
        .prepare('SELECT * FROM sections WHERE id = ? AND portal_id = ?')
        .bind(sectionId, portalId)
        .first();
      if (!existing) {
        return jsonResponse({ error: 'Section not found.' }, 404);
      }

      const nextText = parsed.data.content_text !== undefined ? sanitizeText(parsed.data.content_text, 15000) : existing.content_text;
      const nextAssetUrl = parsed.data.asset_url !== undefined ? String(parsed.data.asset_url || '').trim() : existing.asset_url;
      const nextAssetLabel = parsed.data.asset_label !== undefined ? sanitizeText(parsed.data.asset_label, 140).trim() : existing.asset_label;

      if (!isSafeHttpsUrl(nextAssetUrl)) {
        return jsonResponse({ error: 'Asset URL must be a valid https:// link.' }, 400);
      }

      const nextStatus = inferStatus(nextText, nextAssetUrl, existing.char_target);
      await db
        .prepare('UPDATE sections SET content_text = ?, asset_url = ?, asset_label = ?, status = ?, updated_at = ? WHERE id = ?')
        .bind(nextText, nextAssetUrl, nextAssetLabel, nextStatus, nowSec, sectionId)
        .run();
      await db.prepare('UPDATE portals SET updated_at = ? WHERE id = ?').bind(nowSec, portalId).run();

      return jsonResponse({
        section: {
          id: sectionId,
          page_group: existing.page_group || 'General',
          content_text: nextText,
          asset_url: nextAssetUrl,
          asset_label: nextAssetLabel,
          status: nextStatus,
          updated_at: nowSec,
        },
      });
    }

    // Client Magic-Link API: POST /v1/portal/:id/approve
    const clientApproveMatch = path.match(/^\/v1\/portal\/([a-zA-Z0-9_-]{4,64})\/approve$/);
    if (clientApproveMatch && method === 'POST') {
      const portalId = clientApproveMatch[1];
      const auth = await authenticatePortal(request, env, db, portalId, nowSec);
      if (!auth.ok) {
        return jsonResponse({ error: auth.error }, auth.status, auth.retryAfter ? { 'Retry-After': String(auth.retryAfter) } : {});
      }
      if (auth.portal.status === 'approved') {
        return jsonResponse({ error: 'Portal is already approved and locked.' }, 409);
      }

      const secRows = await db
        .prepare('SELECT * FROM sections WHERE portal_id = ? ORDER BY sort_order ASC')
        .bind(portalId)
        .all();
      const sections = secRows?.results || [];
      const canonical = computeApprovalCanonicalPayload(auth.portal, sections);
      const receiptHash = await sha256Hex(canonical);
      const purgeAfter = nowSec + PURGE_GRACE_DAYS * 86400;

      await db
        .prepare(
          "UPDATE portals SET status = 'approved', approval_receipt_hash = ?, approved_at = ?, purge_after = ?, updated_at = ? WHERE id = ?"
        )
        .bind(receiptHash, nowSec, purgeAfter, nowSec, portalId)
        .run();

      return jsonResponse({
        portal_id: portalId,
        status: 'approved',
        approval_receipt_hash: receiptHash,
        approved_at: nowSec,
        purge_after: purgeAfter,
      });
    }

    return jsonResponse({ error: 'Not found.' }, 404);
  },

  async scheduled(_controller, env, ctx) {
    const work = runScheduledPurge(env);
    if (ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(work);
    } else {
      await work;
    }
  },
};
