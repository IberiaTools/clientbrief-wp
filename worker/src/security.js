/**
 * ClientBrief WP — Security, Auth, Rate Limiting & D1 Write Fuse Helpers
 * Zero secrets stored in plaintext; all comparisons are constant-time.
 */

export const MAX_JSON_BYTES = 65536; // 64 KB cap (HTTP 413)
export const READ_LIMIT_PER_MIN = 60;
export const WRITE_LIMIT_PER_MIN = 15;
export const BAD_TOKEN_STRIKE_LIMIT = 5;
export const BAD_TOKEN_WINDOW_SEC = 900; // 15 min
export const BAD_TOKEN_LOCKOUT_SEC = 900; // 15 min
export const DAILY_WRITE_FUSE = 80000; // Pause writes at 80% of 100K/day D1 free tier
export const MAX_PORTAL_TTL_DAYS = 30;
export const DEFAULT_PORTAL_TTL_DAYS = 14;
export const PURGE_GRACE_DAYS = 30;

const BASE64URL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export function bytesToBase64Url(bytes) {
  let out = '';
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out +=
      BASE64URL_ALPHABET[(n >> 18) & 63] +
      BASE64URL_ALPHABET[(n >> 12) & 63] +
      BASE64URL_ALPHABET[(n >> 6) & 63] +
      BASE64URL_ALPHABET[n & 63];
  }
  if (i < bytes.length) {
    const rem = bytes.length - i;
    const n = (bytes[i] << 16) | (rem === 2 ? bytes[i + 1] << 8 : 0);
    out += BASE64URL_ALPHABET[(n >> 18) & 63] + BASE64URL_ALPHABET[(n >> 12) & 63];
    if (rem === 2) {
      out += BASE64URL_ALPHABET[(n >> 6) & 63];
    }
  }
  return out;
}

export function randomToken(byteLen = 32) {
  const buf = new Uint8Array(byteLen);
  crypto.getRandomValues(buf);
  return bytesToBase64Url(buf);
}

export function randomId(prefix = 'p', byteLen = 8) {
  const buf = new Uint8Array(byteLen);
  crypto.getRandomValues(buf);
  let hex = '';
  for (let i = 0; i < buf.length; i++) {
    hex += buf[i].toString(16).padStart(2, '0');
  }
  return `${prefix}_${hex}`;
}

export async function sha256Hex(input) {
  const data = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  const digest = await crypto.subtle.digest('SHA-256', data);
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export async function hashWithPepper(secret, pepper) {
  const effectivePepper = pepper && String(pepper).trim() ? String(pepper).trim() : 'cbwp-v1-pepper';
  return sha256Hex(`${effectivePepper}:${String(secret)}`);
}

export function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function extractBearerToken(request) {
  const header = request.headers.get('authorization') || request.headers.get('Authorization') || '';
  if (!header.startsWith('Bearer ')) return '';
  const token = header.slice(7).trim();
  if (token.length < 16 || token.length > 256) return '';
  return token;
}

export function getClientIp(request) {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

export function isSafeHttpsUrl(raw) {
  if (raw === '' || raw === null || raw === undefined) return true;
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.length > 1000) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafeSiteUrl(raw) {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 300) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getSafeEmbedInfo(rawUrl) {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 1000) return null;

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:') return null;
  const host = parsed.hostname.toLowerCase();
  const pathname = parsed.pathname || '/';

  if (host === 'figma.com' || host === 'www.figma.com') {
    if (/^\/(file|design|proto)\/[a-zA-Z0-9_-]+/.test(pathname)) {
      return {
        provider: 'figma',
        label: 'Figma Design Preview',
        embedUrl: `https://www.figma.com/embed?embed_host=clientbrief&url=${encodeURIComponent(parsed.href)}`,
        openUrl: parsed.href,
      };
    }
    return null;
  }

  if (host === 'loom.com' || host === 'www.loom.com') {
    const m = pathname.match(/^\/(share|embed)\/([a-zA-Z0-9_-]{6,64})\/?$/);
    if (m) {
      return {
        provider: 'loom',
        label: 'Loom Walkthrough Video',
        embedUrl: `https://www.loom.com/embed/${m[2]}`,
        openUrl: parsed.href,
      };
    }
    return null;
  }

  if (host === 'canva.com' || host === 'www.canva.com') {
    if (/^\/design\/[a-zA-Z0-9_-]+\/(?:[a-zA-Z0-9_-]+\/)?view\/?$/.test(pathname)) {
      const embedUrl = parsed.search
        ? (parsed.searchParams.has('embed') ? parsed.href : `${parsed.origin}${parsed.pathname}${parsed.search}&embed`)
        : `${parsed.origin}${parsed.pathname}?embed`;
      return {
        provider: 'canva',
        label: 'Canva Design Preview',
        embedUrl,
        openUrl: parsed.href,
      };
    }
    return null;
  }

  return null;
}

export function sanitizeHexColor(raw) {
  if (typeof raw !== 'string') return '#2563eb';
  const trimmed = raw.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed.toLowerCase() : '#2563eb';
}

export function sanitizeText(raw, maxLen = 10000) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\r\n/g, '\n').replace(/\u0000/g, '').slice(0, maxLen);
}

export function escapeHtml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function securityHeaders({ origin = '', contentType = 'application/json; charset=utf-8', isHtml = false, allowOrigin = '' } = {}) {
  const headers = {
    'Content-Type': contentType,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  };

  if (isHtml) {
    headers['Content-Security-Policy'] = [
      "default-src 'self'",
      "script-src 'unsafe-inline'",
      "style-src 'unsafe-inline'",
      "img-src 'self' https: data:",
      "connect-src 'self'",
      "font-src 'self' data:",
      "frame-src https://www.figma.com https://www.loom.com https://www.canva.com",
      "frame-ancestors 'none'",
      "base-uri 'none'",
      "form-action 'self'",
    ].join('; ');
    headers['Cache-Control'] = 'no-store';
  } else {
    headers['Cache-Control'] = 'no-store';
    headers['Access-Control-Allow-Methods'] = 'GET, POST, PATCH, DELETE, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Authorization, Content-Type';
    headers['Access-Control-Max-Age'] = '600';
    if (allowOrigin) {
      headers['Access-Control-Allow-Origin'] = allowOrigin;
    } else if (origin) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers['Vary'] = 'Origin';
    }
  }

  return headers;
}

export function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...securityHeaders({ contentType: 'application/json; charset=utf-8' }),
      ...extraHeaders,
    },
  });
}

export function htmlResponse(html, status = 200, extraHeaders = {}) {
  return new Response(html, {
    status,
    headers: {
      ...securityHeaders({ contentType: 'text/html; charset=utf-8', isHtml: true }),
      ...extraHeaders,
    },
  });
}

export async function readBoundedJson(request, maxBytes = MAX_JSON_BYTES) {
  const clHeader = request.headers.get('content-length');
  if (clHeader !== null) {
    const cl = Number(clHeader);
    if (Number.isFinite(cl) && cl > maxBytes) {
      return { ok: false, status: 413, error: `Payload exceeds ${maxBytes} bytes limit.` };
    }
  }

  let rawText;
  try {
    const buf = await request.arrayBuffer();
    if (buf.byteLength > maxBytes) {
      return { ok: false, status: 413, error: `Payload exceeds ${maxBytes} bytes limit.` };
    }
    rawText = new TextDecoder('utf-8', { fatal: false }).decode(buf);
  } catch {
    return { ok: false, status: 400, error: 'Failed to read request body.' };
  }

  if (!rawText.trim()) {
    return { ok: true, data: {} };
  }

  try {
    const data = JSON.parse(rawText);
    if (data === null || typeof data !== 'object' || Array.isArray(data)) {
      return { ok: false, status: 400, error: 'JSON body must be an object.' };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON syntax.' };
  }
}

export async function checkRateLimit(db, key, limit, windowSec = 60, nowSec = Math.floor(Date.now() / 1000)) {
  const row = await db
    .prepare('SELECT count, window_start, locked_until FROM rate_limits WHERE key = ?')
    .bind(key)
    .first();

  if (row && Number(row.locked_until) > nowSec) {
    return { allowed: false, remaining: 0, retryAfter: Number(row.locked_until) - nowSec };
  }

  if (!row || nowSec - Number(row.window_start) >= windowSec) {
    await db
      .prepare(
        'INSERT INTO rate_limits (key, count, window_start, locked_until) VALUES (?, 1, ?, 0) ' +
          'ON CONFLICT(key) DO UPDATE SET count = 1, window_start = excluded.window_start, locked_until = 0'
      )
      .bind(key, nowSec)
      .run();
    return { allowed: true, remaining: Math.max(0, limit - 1), retryAfter: 0 };
  }

  const nextCount = Number(row.count) + 1;
  if (nextCount > limit) {
    const retryAfter = Math.max(1, windowSec - (nowSec - Number(row.window_start)));
    return { allowed: false, remaining: 0, retryAfter };
  }

  await db
    .prepare('UPDATE rate_limits SET count = ? WHERE key = ?')
    .bind(nextCount, key)
    .run();

  return { allowed: true, remaining: Math.max(0, limit - nextCount), retryAfter: 0 };
}

export async function isLockedOut(db, key, nowSec = Math.floor(Date.now() / 1000)) {
  const row = await db
    .prepare('SELECT locked_until FROM rate_limits WHERE key = ?')
    .bind(key)
    .first();
  if (row && Number(row.locked_until) > nowSec) {
    return { locked: true, retryAfter: Number(row.locked_until) - nowSec };
  }
  return { locked: false, retryAfter: 0 };
}

export async function recordBadTokenStrike(db, key, nowSec = Math.floor(Date.now() / 1000)) {
  const row = await db
    .prepare('SELECT count, window_start, locked_until FROM rate_limits WHERE key = ?')
    .bind(key)
    .first();

  if (row && Number(row.locked_until) > nowSec) {
    return { locked: true, strikes: Number(row.count), retryAfter: Number(row.locked_until) - nowSec };
  }

  if (!row || nowSec - Number(row.window_start) >= BAD_TOKEN_WINDOW_SEC) {
    await db
      .prepare(
        'INSERT INTO rate_limits (key, count, window_start, locked_until) VALUES (?, 1, ?, 0) ' +
          'ON CONFLICT(key) DO UPDATE SET count = 1, window_start = excluded.window_start, locked_until = 0'
      )
      .bind(key, nowSec)
      .run();
    return { locked: false, strikes: 1, retryAfter: 0 };
  }

  const strikes = Number(row.count) + 1;
  const lockedUntil = strikes >= BAD_TOKEN_STRIKE_LIMIT ? nowSec + BAD_TOKEN_LOCKOUT_SEC : 0;

  await db
    .prepare('UPDATE rate_limits SET count = ?, locked_until = ? WHERE key = ?')
    .bind(strikes, lockedUntil, key)
    .run();

  return {
    locked: lockedUntil > 0,
    strikes,
    retryAfter: lockedUntil > 0 ? BAD_TOKEN_LOCKOUT_SEC : 0,
  };
}

export async function clearBadTokenStrikes(db, key) {
  await db.prepare('DELETE FROM rate_limits WHERE key = ?').bind(key).run();
}

export function utcDayString(nowMs = Date.now()) {
  return new Date(nowMs).toISOString().slice(0, 10);
}

export async function checkAndBumpDailyWrites(db, count = 1, maxWrites = DAILY_WRITE_FUSE, day = utcDayString()) {
  const row = await db
    .prepare('SELECT writes FROM daily_counters WHERE day = ?')
    .bind(day)
    .first();

  const current = row ? Number(row.writes) : 0;
  if (current + count > maxWrites) {
    return { allowed: false, writes: current, maxWrites };
  }

  await db
    .prepare(
      'INSERT INTO daily_counters (day, writes, reads) VALUES (?, ?, 0) ' +
        'ON CONFLICT(day) DO UPDATE SET writes = writes + excluded.writes'
    )
    .bind(day, count)
    .run();

  return { allowed: true, writes: current + count, maxWrites };
}

export function computeApprovalCanonicalPayload(portal, sections) {
  const ordered = [...sections].sort((a, b) => Number(a.sort_order) - Number(b.sort_order) || String(a.id).localeCompare(String(b.id)));
  return JSON.stringify({
    portal_id: portal.id,
    title: portal.title,
    client_name: portal.client_name,
    sections: ordered.map((s) => ({
      section_key: s.section_key,
      title: s.title,
      content_text: s.content_text || '',
      asset_url: s.asset_url || '',
      asset_label: s.asset_label || '',
    })),
  });
}
