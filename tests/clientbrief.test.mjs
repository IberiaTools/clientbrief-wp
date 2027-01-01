/**
 * ClientBrief WP — Comprehensive Automated Verification Suite (29 tests)
 * Run: node --test tests/clientbrief.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

import worker, { CHECKOUT_TARGETS, runScheduledPurge } from '../worker/src/index.js';
import {
  DAILY_WRITE_FUSE,
  timingSafeEqualHex,
  hashWithPepper,
  utcDayString,
} from '../worker/src/security.js';
import {
  validateUploadMagicBytes,
  D1StorageAdapter,
  R2StorageAdapter,
  getStorageAdapter,
} from '../worker/src/storage.js';

const ROOT = path.resolve(import.meta.dirname, '..');

/**
 * Minimal in-memory D1 mock implementing the exact SQL statements used by ClientBrief WP.
 */
class MockD1 {
  constructor() {
    this.sites = new Map();
    this.portals = new Map();
    this.sections = new Map();
    this.rateLimits = new Map();
    this.dailyCounters = new Map();
    this.checkoutClicks = new Map();
  }

  prepare(sql) {
    const db = this;
    return {
      params: [],
      bind(...args) {
        this.params = args;
        return this;
      },
      async first() {
        return db._exec(sql, this.params, 'first');
      },
      async all() {
        return { results: db._exec(sql, this.params, 'all') || [] };
      },
      async run() {
        const changes = db._exec(sql, this.params, 'run');
        return { meta: { changes: changes ?? 0 } };
      },
    };
  }

  _exec(rawSql, params, mode) {
    const sql = rawSql.replace(/\s+/g, ' ').trim();

    // rate_limits
    if (sql.startsWith('SELECT count, window_start, locked_until FROM rate_limits WHERE key = ?')) {
      return this.rateLimits.get(params[0]) || null;
    }
    if (sql.startsWith('SELECT locked_until FROM rate_limits WHERE key = ?')) {
      const r = this.rateLimits.get(params[0]);
      return r ? { locked_until: r.locked_until } : null;
    }
    if (sql.startsWith('INSERT INTO rate_limits')) {
      const [key, windowStart] = params;
      this.rateLimits.set(key, { key, count: 1, window_start: windowStart, locked_until: 0 });
      return 1;
    }
    if (sql.startsWith('UPDATE rate_limits SET count = ?, locked_until = ? WHERE key = ?')) {
      const r = this.rateLimits.get(params[2]);
      if (r) {
        r.count = params[0];
        r.locked_until = params[1];
        return 1;
      }
      return 0;
    }
    if (sql.startsWith('UPDATE rate_limits SET count = ? WHERE key = ?')) {
      const r = this.rateLimits.get(params[1]);
      if (r) {
        r.count = params[0];
        return 1;
      }
      return 0;
    }
    if (sql.startsWith('DELETE FROM rate_limits WHERE key = ?')) {
      return this.rateLimits.delete(params[0]) ? 1 : 0;
    }
    if (sql.startsWith('DELETE FROM rate_limits WHERE window_start < ? AND locked_until < ?')) {
      let c = 0;
      for (const [k, v] of this.rateLimits.entries()) {
        if (v.window_start < params[0] && v.locked_until < params[1]) {
          this.rateLimits.delete(k);
          c++;
        }
      }
      return c;
    }

    // daily_counters
    if (sql.startsWith('SELECT writes FROM daily_counters WHERE day = ?')) {
      const r = this.dailyCounters.get(params[0]);
      return r ? { writes: r.writes } : null;
    }
    if (sql.startsWith('INSERT INTO daily_counters')) {
      const [day, writes] = params;
      const prev = this.dailyCounters.get(day) || { day, writes: 0, reads: 0 };
      prev.writes += Number(writes);
      this.dailyCounters.set(day, prev);
      return 1;
    }

    // checkout_clicks
    if (sql.startsWith('INSERT INTO checkout_clicks')) {
      const [day, target, ref] = params;
      const k = `${day}|${target}|${ref}`;
      const prev = this.checkoutClicks.get(k) || { day, target, ref, clicks: 0 };
      prev.clicks += 1;
      this.checkoutClicks.set(k, prev);
      return 1;
    }
    if (sql.startsWith('SELECT target, ref, SUM(clicks) AS clicks FROM checkout_clicks GROUP BY target, ref')) {
      const grouped = new Map();
      for (const row of this.checkoutClicks.values()) {
        const k = `${row.target}|${row.ref}`;
        const prev = grouped.get(k) || { target: row.target, ref: row.ref, clicks: 0 };
        prev.clicks += Number(row.clicks);
        grouped.set(k, prev);
      }
      return [...grouped.values()];
    }

    // sites
    if (sql.startsWith('INSERT INTO sites')) {
      const [id, site_url, api_key_hash, brand_name, brand_color, created_at, updated_at] = params;
      this.sites.set(id, {
        id,
        site_url,
        api_key_hash,
        plan: 'free',
        license_key_hash: null,
        license_status: 'none',
        license_checked_at: 0,
        brand_name,
        brand_color,
        created_at,
        updated_at,
      });
      return 1;
    }
    if (sql.startsWith('SELECT * FROM sites WHERE api_key_hash = ?')) {
      for (const s of this.sites.values()) {
        if (s.api_key_hash === params[0]) return { ...s };
      }
      return null;
    }
    if (sql.startsWith("UPDATE sites SET plan = 'free'")) {
      const s = this.sites.get(params[3]);
      if (s) {
        s.plan = 'free';
        s.license_key_hash = params[0];
        s.license_status = 'invalid';
        s.license_checked_at = params[1];
        s.updated_at = params[2];
        return 1;
      }
      return 0;
    }
    if (sql.startsWith('UPDATE sites SET plan = ?')) {
      const s = this.sites.get(params[5]);
      if (s) {
        s.plan = params[0];
        s.license_key_hash = params[1];
        s.license_status = params[2];
        s.license_checked_at = params[3];
        s.updated_at = params[4];
        return 1;
      }
      return 0;
    }

    // portals
    if (sql.startsWith("SELECT COUNT(*) AS cnt FROM portals WHERE site_id = ? AND status IN ('draft', 'in_progress')")) {
      let cnt = 0;
      for (const p of this.portals.values()) {
        if (p.site_id === params[0] && (p.status === 'draft' || p.status === 'in_progress')) cnt++;
      }
      return { cnt };
    }
    if (sql.startsWith('INSERT INTO portals')) {
      const [id, site_id, title, client_name, preset, token_hash, expires_at, purge_after, brand_name, brand_color, created_at, updated_at] = params;
      this.portals.set(id, {
        id,
        site_id,
        title,
        client_name,
        preset,
        status: 'in_progress',
        token_hash,
        token_version: 1,
        approval_receipt_hash: null,
        approved_at: null,
        expires_at,
        purge_after,
        brand_name,
        brand_color,
        created_at,
        updated_at,
      });
      return 1;
    }
    if (sql.startsWith('SELECT * FROM portals WHERE site_id = ?')) {
      const out = [...this.portals.values()].filter((p) => p.site_id === params[0]).sort((a, b) => b.created_at - a.created_at);
      return mode === 'all' ? out.map((x) => ({ ...x })) : out[0] || null;
    }
    if (sql.startsWith('SELECT * FROM portals WHERE id = ? AND site_id = ?')) {
      const p = this.portals.get(params[0]);
      return p && p.site_id === params[1] ? { ...p } : null;
    }
    if (sql.startsWith('SELECT * FROM portals WHERE id = ?')) {
      const p = this.portals.get(params[0]);
      return p ? { ...p } : null;
    }
    if (sql.startsWith('SELECT id FROM portals WHERE purge_after <= ?')) {
      const [nowSec, expThreshold, notStatus] = params;
      return [...this.portals.values()]
        .filter((p) => p.purge_after <= nowSec || (p.expires_at <= expThreshold && p.status !== notStatus))
        .map((p) => ({ id: p.id }));
    }
    if (sql.startsWith('UPDATE portals SET token_hash = ?')) {
      const p = this.portals.get(params[6]);
      if (p) {
        p.token_hash = params[0];
        p.token_version = params[1];
        p.status = params[2];
        p.expires_at = params[3];
        p.purge_after = params[4];
        p.updated_at = params[5];
        return 1;
      }
      return 0;
    }
    if (sql.startsWith("UPDATE portals SET status = 'approved'")) {
      const p = this.portals.get(params[4]);
      if (p) {
        p.status = 'approved';
        p.approval_receipt_hash = params[0];
        p.approved_at = params[1];
        p.purge_after = params[2];
        p.updated_at = params[3];
        return 1;
      }
      return 0;
    }
    if (sql.startsWith('UPDATE portals SET updated_at = ? WHERE id = ?')) {
      const p = this.portals.get(params[1]);
      if (p) {
        p.updated_at = params[0];
        return 1;
      }
      return 0;
    }
    if (sql.startsWith('DELETE FROM portals WHERE id = ?')) {
      return this.portals.delete(params[0]) ? 1 : 0;
    }

    // sections
    if (sql.startsWith('INSERT INTO sections')) {
      const [id, portal_id, sort_order, section_key, title, prompt, char_target, is_required, updated_at] = params;
      this.sections.set(id, {
        id,
        portal_id,
        sort_order,
        section_key,
        title,
        prompt,
        content_text: '',
        char_target,
        asset_url: '',
        asset_label: '',
        is_required,
        status: 'empty',
        updated_at,
      });
      return 1;
    }
    if (sql.startsWith('SELECT COUNT(*) AS total')) {
      const rows = [...this.sections.values()].filter((s) => s.portal_id === params[0]);
      return {
        total: rows.length,
        ready: rows.filter((s) => s.status === 'ready').length,
      };
    }
    if (sql.startsWith('SELECT * FROM sections WHERE portal_id = ?') || sql.startsWith('SELECT id, portal_id, sort_order')) {
      return [...this.sections.values()]
        .filter((s) => s.portal_id === params[0])
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((s) => ({ ...s }));
    }
    if (sql.startsWith('SELECT * FROM sections WHERE id = ? AND portal_id = ?')) {
      const s = this.sections.get(params[0]);
      return s && s.portal_id === params[1] ? { ...s } : null;
    }
    if (sql.startsWith('UPDATE sections SET content_text = ?')) {
      const s = this.sections.get(params[5]);
      if (s) {
        s.content_text = params[0];
        s.asset_url = params[1];
        s.asset_label = params[2];
        s.status = params[3];
        s.updated_at = params[4];
        return 1;
      }
      return 0;
    }
    if (sql.startsWith('DELETE FROM sections WHERE portal_id = ?')) {
      let c = 0;
      for (const [k, v] of this.sections.entries()) {
        if (v.portal_id === params[0]) {
          this.sections.delete(k);
          c++;
        }
      }
      return c;
    }

    throw new Error('Unhandled MockD1 SQL: ' + sql);
  }
}

function makeEnv(db = new MockD1()) {
  return {
    DB: db,
    STORAGE_DRIVER: 'd1',
    TOKEN_PEPPER: 'test-pepper-secret',
    POLAR_ORG_ID: '64b00d54-f5e2-4965-8573-1ea974c40cda',
  };
}

const DEFAULT_BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36';

async function req(
  env,
  urlPath,
  { method = 'GET', body, token, ip = '203.0.113.10', userAgent = DEFAULT_BROWSER_UA } = {}
) {
  const headers = { 'cf-connecting-ip': ip };
  if (userAgent !== null && userAgent !== undefined) headers['user-agent'] = userAgent;
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const r = new Request(`https://clientbrief-wp.iberiatools.workers.dev${urlPath}`, {
    method,
    headers,
    body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
  });
  return worker.fetch(r, env, {});
}

test('1. /health returns D1 zero-card mode and ok=true', async () => {
  const env = makeEnv();
  const res = await req(env, '/health');
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.storage_driver, 'd1');
  assert.equal(data.direct_uploads, false);
  assert.equal(data.db_bound, true);
});

test('2. / landing, /privacy, /terms return 200 with strict security headers', async () => {
  const env = makeEnv();
  for (const p of ['/', '/privacy', '/terms']) {
    const res = await req(env, p);
    assert.equal(res.status, 200, `${p} should be 200`);
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
    assert.ok(res.headers.get('content-security-policy')?.includes("frame-ancestors 'none'"));
  }
});

test('3. /demo returns 200, zero D1 writes, and valid inline JS (vm.Script)', async () => {
  const db = new MockD1();
  const env = makeEnv(db);
  const res = await req(env, '/demo');
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.ok(html.includes('Zero-PII Interactive Sandbox'));
  assert.ok(html.includes('Luma Roast Coffee Co.'));
  assert.equal(db.dailyCounters.size, 0, '/demo must never write to D1');

  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch, '/demo must include client JS script block');
  assert.doesNotThrow(() => new vm.Script(scriptMatch[1]));
});

test('4. Site registration stores only hashed API key', async () => {
  const db = new MockD1();
  const env = makeEnv(db);
  const res = await req(env, '/v1/sites/register', {
    method: 'POST',
    body: { site_url: 'https://agency.example', brand_name: 'Northbeam Studio' },
  });
  assert.equal(res.status, 201);
  const data = await res.json();
  assert.ok(data.api_key.startsWith('cbwp_sk_'));
  assert.equal(data.plan, 'free');

  const stored = db.sites.get(data.site_id);
  assert.notEqual(stored.api_key_hash, data.api_key);
  assert.equal(stored.api_key_hash, await hashWithPepper(data.api_key, env.TOKEN_PEPPER));
});

test('5. Portal creation returns #t= fragment URL and hashes token in D1', async () => {
  const db = new MockD1();
  const env = makeEnv(db);
  const reg = await (await req(env, '/v1/sites/register', { method: 'POST', body: { site_url: 'https://agency.example' } })).json();

  const res = await req(env, '/v1/portals', {
    method: 'POST',
    token: reg.api_key,
    body: { title: 'Cafe Launch', client_name: 'Luma Cafe', preset: 'agency-launch', ttl_days: 14 },
  });
  assert.equal(res.status, 201);
  const data = await res.json();
  assert.ok(data.portal_url.includes('#t='));
  const rawToken = data.portal_url.split('#t=')[1];
  assert.ok(rawToken.length >= 40);

  const stored = db.portals.get(data.portal.id);
  assert.notEqual(stored.token_hash, rawToken);
  assert.equal(stored.token_hash, await hashWithPepper(rawToken, env.TOKEN_PEPPER));
  assert.equal(data.sections.length, 6);
});

test('6. Free plan enforces 1 active portal limit (402)', async () => {
  const env = makeEnv();
  const reg = await (await req(env, '/v1/sites/register', { method: 'POST', body: { site_url: 'https://agency.example' } })).json();
  const p1 = await req(env, '/v1/portals', { method: 'POST', token: reg.api_key, body: { title: 'P1', client_name: 'C1' } });
  assert.equal(p1.status, 201);
  const p2 = await req(env, '/v1/portals', { method: 'POST', token: reg.api_key, body: { title: 'P2', client_name: 'C2' } });
  assert.equal(p2.status, 402);
});

test('7. Client magic-link read succeeds with Bearer token and fails without', async () => {
  const env = makeEnv();
  const reg = await (await req(env, '/v1/sites/register', { method: 'POST', body: { site_url: 'https://agency.example' } })).json();
  const created = await (await req(env, '/v1/portals', { method: 'POST', token: reg.api_key, body: { title: 'P1', client_name: 'C1' } })).json();
  const rawToken = created.portal_url.split('#t=')[1];

  const unauth = await req(env, `/v1/portal/${created.portal.id}`);
  assert.equal(unauth.status, 401);

  const ok = await req(env, `/v1/portal/${created.portal.id}`, { token: rawToken });
  assert.equal(ok.status, 200);
  const data = await ok.json();
  assert.equal(data.portal.id, created.portal.id);
  assert.equal(data.portal.token_hash, undefined, 'token_hash must never be leaked');
});

test('8. 5 bad magic-token strikes trigger 15-minute 429 lockout', async () => {
  const env = makeEnv();
  const reg = await (await req(env, '/v1/sites/register', { method: 'POST', body: { site_url: 'https://agency.example' } })).json();
  const created = await (await req(env, '/v1/portals', { method: 'POST', token: reg.api_key, body: { title: 'P1', client_name: 'C1' } })).json();

  for (let i = 0; i < 4; i++) {
    const r = await req(env, `/v1/portal/${created.portal.id}`, { token: 'wrong-token-value-123456', ip: '198.51.100.7' });
    assert.equal(r.status, 401, `Strike ${i + 1} should be 401`);
  }
  const fifth = await req(env, `/v1/portal/${created.portal.id}`, { token: 'wrong-token-value-123456', ip: '198.51.100.7' });
  assert.equal(fifth.status, 429);
  assert.ok(Number(fifth.headers.get('retry-after')) >= 800);

  // Even valid token from locked IP is blocked until lockout expires
  const validToken = created.portal_url.split('#t=')[1];
  const stillLocked = await req(env, `/v1/portal/${created.portal.id}`, { token: validToken, ip: '198.51.100.7' });
  assert.equal(stillLocked.status, 429);
});

test('9. >64 KB JSON payload returns HTTP 413', async () => {
  const env = makeEnv();
  const reg = await (await req(env, '/v1/sites/register', { method: 'POST', body: { site_url: 'https://agency.example' } })).json();
  const created = await (await req(env, '/v1/portals', { method: 'POST', token: reg.api_key, body: { title: 'P1', client_name: 'C1' } })).json();
  const rawToken = created.portal_url.split('#t=')[1];
  const secId = created.sections[0].id;

  const huge = 'x'.repeat(70000);
  const res = await req(env, `/v1/portal/${created.portal.id}/sections/${secId}`, {
    method: 'PATCH',
    token: rawToken,
    body: { content_text: huge },
  });
  assert.equal(res.status, 413);
});

test('10. Section save rejects non-HTTPS asset URLs (400) and accepts HTTPS', async () => {
  const env = makeEnv();
  const reg = await (await req(env, '/v1/sites/register', { method: 'POST', body: { site_url: 'https://agency.example' } })).json();
  const created = await (await req(env, '/v1/portals', { method: 'POST', token: reg.api_key, body: { title: 'P1', client_name: 'C1' } })).json();
  const rawToken = created.portal_url.split('#t=')[1];
  const secId = created.sections[0].id;

  const badJs = await req(env, `/v1/portal/${created.portal.id}/sections/${secId}`, {
    method: 'PATCH',
    token: rawToken,
    body: { content_text: 'Hello', asset_url: 'javascript:alert(1)' },
  });
  assert.equal(badJs.status, 400);

  const badHttp = await req(env, `/v1/portal/${created.portal.id}/sections/${secId}`, {
    method: 'PATCH',
    token: rawToken,
    body: { content_text: 'Hello', asset_url: 'http://insecure.example/logo.png' },
  });
  assert.equal(badHttp.status, 400);

  const good = await req(env, `/v1/portal/${created.portal.id}/sections/${secId}`, {
    method: 'PATCH',
    token: rawToken,
    body: { content_text: 'Fresh roasted coffee every Tuesday in Lisbon with direct-trade single-origin transparency and flexible pausing.', asset_url: 'https://drive.google.com/sample-kit', asset_label: 'Brand Kit' },
  });
  assert.equal(good.status, 200);
  const gData = await good.json();
  assert.equal(gData.section.status, 'ready');
});

test('11. Approve & Lock emits SHA-256 receipt and freezes subsequent edits (409)', async () => {
  const env = makeEnv();
  const reg = await (await req(env, '/v1/sites/register', { method: 'POST', body: { site_url: 'https://agency.example' } })).json();
  const created = await (await req(env, '/v1/portals', { method: 'POST', token: reg.api_key, body: { title: 'P1', client_name: 'C1' } })).json();
  const rawToken = created.portal_url.split('#t=')[1];
  const secId = created.sections[0].id;

  await req(env, `/v1/portal/${created.portal.id}/sections/${secId}`, {
    method: 'PATCH',
    token: rawToken,
    body: { content_text: 'Final approved hero copy for launch day.' },
  });

  const approve = await req(env, `/v1/portal/${created.portal.id}/approve`, {
    method: 'POST',
    token: rawToken,
    body: { confirm: true },
  });
  assert.equal(approve.status, 200);
  const aData = await approve.json();
  assert.equal(aData.status, 'approved');
  assert.match(aData.approval_receipt_hash, /^[a-f0-9]{64}$/);
  assert.ok(aData.approved_at > 0);

  const editAfter = await req(env, `/v1/portal/${created.portal.id}/sections/${secId}`, {
    method: 'PATCH',
    token: rawToken,
    body: { content_text: 'Tampered copy' },
  });
  assert.equal(editAfter.status, 409);

  const doubleApprove = await req(env, `/v1/portal/${created.portal.id}/approve`, {
    method: 'POST',
    token: rawToken,
    body: { confirm: true },
  });
  assert.equal(doubleApprove.status, 409);
});

test('12. Rotate magic link invalidates old token immediately', async () => {
  const env = makeEnv();
  const reg = await (await req(env, '/v1/sites/register', { method: 'POST', body: { site_url: 'https://agency.example' } })).json();
  const created = await (await req(env, '/v1/portals', { method: 'POST', token: reg.api_key, body: { title: 'P1', client_name: 'C1' } })).json();
  const oldToken = created.portal_url.split('#t=')[1];

  const rot = await req(env, `/v1/portals/${created.portal.id}/rotate`, { method: 'POST', token: reg.api_key });
  assert.equal(rot.status, 200);
  const rData = await rot.json();
  const newToken = rData.portal_url.split('#t=')[1];
  assert.notEqual(newToken, oldToken);
  assert.equal(rData.token_version, 2);

  const oldRes = await req(env, `/v1/portal/${created.portal.id}`, { token: oldToken });
  assert.equal(oldRes.status, 401);

  const newRes = await req(env, `/v1/portal/${created.portal.id}`, { token: newToken });
  assert.equal(newRes.status, 200);
});

test('13. GDPR Art. 17 DELETE cascades portal and sections', async () => {
  const db = new MockD1();
  const env = makeEnv(db);
  const reg = await (await req(env, '/v1/sites/register', { method: 'POST', body: { site_url: 'https://agency.example' } })).json();
  const created = await (await req(env, '/v1/portals', { method: 'POST', token: reg.api_key, body: { title: 'P1', client_name: 'C1' } })).json();
  assert.ok(db.sections.size > 0);

  const del = await req(env, `/v1/portals/${created.portal.id}`, { method: 'DELETE', token: reg.api_key });
  assert.equal(del.status, 200);
  assert.equal(db.portals.size, 0);
  assert.equal(db.sections.size, 0);
});

test('14. Scheduled 30-day TTL purge removes expired portals & stale rate_limits', async () => {
  const db = new MockD1();
  const env = makeEnv(db);
  const reg = await (await req(env, '/v1/sites/register', { method: 'POST', body: { site_url: 'https://agency.example' } })).json();
  const created = await (await req(env, '/v1/portals', { method: 'POST', token: reg.api_key, body: { title: 'Old', client_name: 'C' } })).json();

  // Backdate purge_after and rate_limit row
  const p = db.portals.get(created.portal.id);
  p.purge_after = Math.floor(Date.now() / 1000) - 10;
  db.rateLimits.set('rl:old', { key: 'rl:old', count: 1, window_start: 1000, locked_until: 0 });

  const stats = await runScheduledPurge(env);
  assert.equal(stats.purgedPortals, 1);
  assert.ok(stats.prunedRateLimits >= 1);
  assert.equal(db.portals.size, 0);
  assert.equal(db.sections.size, 0);
});

test('15. Global D1 write fuse pauses writes at 80,000/day with HTTP 503', async () => {
  const db = new MockD1();
  const env = makeEnv(db);
  db.dailyCounters.set(utcDayString(), { day: utcDayString(), writes: DAILY_WRITE_FUSE, reads: 0 });

  const res = await req(env, '/v1/sites/register', { method: 'POST', body: { site_url: 'https://agency.example' } });
  assert.equal(res.status, 503);
});

test('16. Storage adapter defaults to D1 and rejects direct uploads with 501', async () => {
  const adapter = getStorageAdapter({ STORAGE_DRIVER: 'd1' });
  assert.ok(adapter instanceof D1StorageAdapter);
  const res = await adapter.putAsset('p_1', 'sec_1', 'logo.png', 'image/png', new Uint8Array([1, 2, 3]));
  assert.equal(res.ok, false);
  assert.equal(res.status, 501);
});

test('17. R2 magic-byte allowlist allows PNG/JPEG/WebP/PDF strictly', () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
  const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x10, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]);
  const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);

  assert.equal(validateUploadMagicBytes(png, 'logo.png', 'image/png').ok, true);
  assert.equal(validateUploadMagicBytes(jpg, 'hero.jpg', 'image/jpeg').ok, true);
  assert.equal(validateUploadMagicBytes(webp, 'banner.webp', 'image/webp').ok, true);
  assert.equal(validateUploadMagicBytes(pdf, 'brief.pdf', 'application/pdf').ok, true);
});

test('18. R2 magic-byte allowlist hard-bans SVG, HTML, JS, ZIP, and spoofed files', () => {
  const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
  const html = new TextEncoder().encode('<!doctype html><script>alert(1)</script>');
  const js = new TextEncoder().encode('console.log(1);');
  const zip = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]);

  assert.equal(validateUploadMagicBytes(svg, 'evil.svg', 'image/svg+xml').ok, false);
  assert.equal(validateUploadMagicBytes(svg, 'evil.png', 'image/png').ok, false);
  assert.equal(validateUploadMagicBytes(html, 'evil.html', 'text/html').ok, false);
  assert.equal(validateUploadMagicBytes(js, 'evil.js', 'application/javascript').ok, false);
  assert.equal(validateUploadMagicBytes(zip, 'evil.zip', 'application/zip').ok, false);
});

test('19. R2StorageAdapter sets attachment disposition and blocks SVG', async () => {
  const puts = [];
  const mockBucket = {
    async put(key, bytes, opts) { puts.push({ key, opts }); },
    async list() { return { objects: puts.map((p) => ({ key: p.key })) }; },
    async delete() {},
  };
  const adapter = new R2StorageAdapter(mockBucket);
  const bad = await adapter.putAsset('p_1', 's_1', 'xss.svg', 'image/svg+xml', new TextEncoder().encode('<svg/>'));
  assert.equal(bad.ok, false);

  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
  const ok = await adapter.putAsset('p_1', 's_1', 'logo.png', 'image/png', png);
  assert.equal(ok.ok, true);
  assert.ok(puts[0].opts.httpMetadata.contentDisposition.startsWith('attachment;'));
});

test('20. Constant-time comparison helper behaves accurately', () => {
  assert.equal(timingSafeEqualHex('abcdef', 'abcdef'), true);
  assert.equal(timingSafeEqualHex('abcdef', 'abcdeg'), false);
  assert.equal(timingSafeEqualHex('abcdef', 'abcde'), false);
  assert.equal(timingSafeEqualHex('', ''), false);
});

test('21. WordPress PHP plugin passes static security & WP.org audit', () => {
  const phpFiles = [
    path.join(ROOT, 'plugin', 'clientbrief-wp', 'clientbrief-wp.php'),
    path.join(ROOT, 'plugin', 'clientbrief-wp', 'includes', 'class-cbwp-api.php'),
    path.join(ROOT, 'plugin', 'clientbrief-wp', 'includes', 'class-cbwp-admin.php'),
  ];
  for (const file of phpFiles) {
    const code = fs.readFileSync(file, 'utf8');
    assert.ok(code.includes("defined( 'ABSPATH' ) || exit;"), `${file} missing ABSPATH guard`);
    assert.ok(!/\b(eval|shell_exec|passthru|system|proc_open|unserialize)\s*\(/.test(code), `${file} contains banned PHP call`);
  }
  const adminCode = fs.readFileSync(phpFiles[2], 'utf8');
  assert.ok(adminCode.includes("current_user_can( 'manage_options' )"));
  assert.ok(adminCode.includes('check_admin_referer('));
  assert.ok(adminCode.includes("'post_status'  => 'draft'"));
  assert.ok(!adminCode.includes('admin_notices'), 'Must not register global admin upsell notices');

  const apiCode = fs.readFileSync(phpFiles[1], 'utf8');
  assert.ok(apiCode.includes('has_consent()'));
  assert.ok(apiCode.includes("'timeout'     => 15"));

  const uninstall = fs.readFileSync(path.join(ROOT, 'plugin', 'clientbrief-wp', 'uninstall.php'), 'utf8');
  assert.ok(uninstall.includes("defined( 'WP_UNINSTALL_PLUGIN' ) || exit;"));
});

test('22. readme.txt discloses external SaaS, Privacy, Terms, and Free tier', () => {
  const readme = fs.readFileSync(path.join(ROOT, 'plugin', 'clientbrief-wp', 'readme.txt'), 'utf8');
  assert.ok(readme.includes('External Services Disclosure'));
  assert.ok(readme.includes('/privacy'));
  assert.ok(readme.includes('/terms'));
  assert.ok(readme.includes('opt-in'));
  assert.ok(readme.includes('Polar.sh'));
});

test('23. playground/blueprint.json is valid JSON with networking:true and zero-PII stub', () => {
  const raw = fs.readFileSync(path.join(ROOT, 'playground', 'blueprint.json'), 'utf8');
  const bp = JSON.parse(raw);
  assert.equal(bp.features.networking, true);
  assert.ok(raw.includes('pre_wp_mail'));
  assert.ok(raw.includes('installPlugin'));
});

test('24. Plugin zip exists, is non-empty, and starts with PK zip signature', () => {
  const zipPath = path.join(ROOT, 'dist', 'clientbrief-wp-0.1.0.zip');
  assert.ok(fs.existsSync(zipPath), 'dist/clientbrief-wp-0.1.0.zip must exist');
  const buf = fs.readFileSync(zipPath);
  assert.ok(buf.length > 2000, 'zip looks too small');
  assert.equal(buf[0], 0x50);
  assert.equal(buf[1], 0x4b);
  assert.equal(buf[2], 0x03);
  assert.equal(buf[3], 0x04);
});

test('25. Zero OPSEC leaks across all project files', () => {
  const banned = [
    new RegExp(Buffer.from('UGF1bG8yMU1vbnRhbmE=', 'base64').toString('utf8'), 'i'),
    new RegExp(Buffer.from('anBjZ3U=', 'base64').toString('utf8'), 'i'),
    new RegExp(Buffer.from('QzpcXFVzZXJzXFw=', 'base64').toString('utf8'), 'i'),
    /gmail\.com/i,
  ];
  const scanFiles = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'assets') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(js|mjs|php|sql|json|jsonc|txt|md|pot)$/i.test(entry.name)) scanFiles.push(full);
    }
  }
  walk(ROOT);
  const hits = [];
  for (const f of scanFiles) {
    const content = fs.readFileSync(f, 'utf8');
    for (const re of banned) {
      if (re.test(content)) hits.push(`${path.relative(ROOT, f)} matched ${re}`);
    }
  }
  assert.deepEqual(hits, [], `OPSEC hits detected:\n${hits.join('\n')}`);
});

test('26. HEAD requests on public routes return 200 OK with empty body and identical headers', async () => {
  const db = new MockD1();
  const env = makeEnv(db);
  for (const p of ['/health', '/', '/demo', '/privacy', '/terms', '/p/p_demo1234']) {
    const getRes = await req(env, p, { method: 'GET' });
    const headRes = await req(env, p, { method: 'HEAD' });
    assert.equal(getRes.status, 200, `GET ${p} should be 200`);
    assert.equal(headRes.status, 200, `HEAD ${p} should be 200`);
    assert.equal(await headRes.text(), '', `HEAD ${p} body must be empty`);
    assert.equal(headRes.headers.get('content-type'), getRes.headers.get('content-type'));
    assert.equal(headRes.headers.get('x-frame-options'), getRes.headers.get('x-frame-options'));
    assert.equal(headRes.headers.get('x-content-type-options'), getRes.headers.get('x-content-type-options'));
  }
  assert.equal(db.dailyCounters.size, 0, 'HEAD public routes must never write to D1');
});

test('27. /demo and /p/:id include Export CSV, WP Draft HTML preview modal, and valid vm.Script', async () => {
  const env = makeEnv();
  for (const p of ['/demo', '/p/p_demo1234']) {
    const res = await req(env, p);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes('id="cb-export-csv-btn"'), `${p} missing Export CSV button`);
    assert.ok(html.includes('id="cb-preview-html-btn"'), `${p} missing Preview WP Draft HTML button`);
    assert.ok(html.includes('id="cb-draft-modal"'), `${p} missing Draft HTML modal`);
    assert.ok(
      html.includes("'sort_order', 'section_key', 'title', 'status', 'char_target', 'asset_url', 'asset_label', 'content_text'") ||
        html.includes('sort_order,section_key,title,status,char_target,asset_url,asset_label,content_text'),
      `${p} missing RFC 4180 CSV columns`
    );
    assert.ok(html.includes('buildWpDraftHtml'), `${p} missing buildWpDraftHtml`);
    assert.ok(html.includes('csvEscape'), `${p} missing csvEscape`);
    assert.ok(html.includes('<h2>') && html.includes('<p>'), `${p} missing <h2>/<p> draft tags`);

    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    assert.ok(scriptMatch, `${p} missing client script`);
    assert.doesNotThrow(() => new vm.Script(scriptMatch[1]));
  }
});

test('28. WordPress Playground 1-click blueprint URL is present on /, /demo, and README.md', async () => {
  const expectedUrl =
    'https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/IberiaTools/clientbrief-wp/main/playground/blueprint.json';
  const env = makeEnv();
  const homeHtml = await (await req(env, '/')).text();
  const demoHtml = await (await req(env, '/demo')).text();
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');

  assert.ok(homeHtml.includes(expectedUrl), '/ missing Playground URL');
  assert.ok(demoHtml.includes(expectedUrl), '/demo missing Playground URL');
  assert.ok(readme.includes(expectedUrl), 'README.md missing Playground URL');
});

test('29. Bundled worker/dist/worker.mjs builds cleanly and exports fetch + scheduled', async () => {
  const distPath = path.join(ROOT, 'worker', 'dist', 'worker.mjs');
  assert.ok(fs.existsSync(distPath), 'worker/dist/worker.mjs must exist');
  const code = fs.readFileSync(distPath, 'utf8');
  assert.ok(code.includes('export default {'), 'Bundled worker must export default');
  assert.ok(code.includes('buildWpDraftHtml'), 'Bundled worker must include Draft HTML preview');
  assert.ok(code.includes('csvEscape'), 'Bundled worker must include CSV export');
  assert.ok(code.includes('isPublicRead'), 'Bundled worker must include HEAD handler');
});

test('30. /robots.txt blocks /p/ and /v1/, and /sitemap.xml lists public routes cleanly', async () => {
  const env = makeEnv();
  const robotsRes = await req(env, '/robots.txt');
  assert.equal(robotsRes.status, 200);
  const robotsText = await robotsRes.text();
  assert.ok(robotsText.includes('Disallow: /p/'));
  assert.ok(robotsText.includes('Disallow: /v1/'));
  assert.ok(robotsText.includes('sitemap.xml'));

  const smRes = await req(env, '/sitemap.xml');
  assert.equal(smRes.status, 200);
  const smXml = await smRes.text();
  assert.ok(smXml.includes('<urlset'));
  assert.ok(smXml.includes('/demo'));
  assert.ok(!smXml.includes('/p/'));

  const smHead = await req(env, '/sitemap.xml', { method: 'HEAD' });
  assert.equal(smHead.status, 200);
  assert.equal(await smHead.text(), '');
});

test('31. Landing page uses /go/*?ref=home attribution links and README wires live Polar.sh links', async () => {
  const pro = 'https://buy.polar.sh/polar_cl_jKKEsIjXET9ToHSJe0buyEJyix528sL2Cslxg0Xq9ft';
  const ag = 'https://buy.polar.sh/polar_cl_ws2sp6MWEp4yXCcQz9ZntiyeDdfrgr4SE7KUo2VeQwS';
  const env = makeEnv();
  const homeHtml = await (await req(env, '/')).text();
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  assert.ok(homeHtml.includes('/go/pro?ref=home'), '/ missing /go/pro?ref=home checkout link');
  assert.ok(homeHtml.includes('/go/agency?ref=home'), '/ missing /go/agency?ref=home checkout link');
  assert.equal((await req(env, '/go/pro?ref=home')).headers.get('location'), pro);
  assert.equal((await req(env, '/go/agency?ref=home')).headers.get('location'), ag);
  assert.ok(readme.includes(pro), 'README.md missing Polar Pro checkout URL');
  assert.ok(readme.includes(ag), 'README.md missing Polar Agency checkout URL');
});

test('32. WP.org Plugin Check compliance: Tested up to 7.2 and translators comments above placeholders', () => {
  const readme = fs.readFileSync(path.join(ROOT, 'plugin', 'clientbrief-wp', 'readme.txt'), 'utf8');
  assert.ok(readme.includes('Tested up to: 7.2'), 'readme.txt must set Tested up to: 7.2');

  const adminLines = fs.readFileSync(path.join(ROOT, 'plugin', 'clientbrief-wp', 'includes', 'class-cbwp-admin.php'), 'utf8').split(/\r?\n/);
  for (let i = 0; i < adminLines.length; i++) {
    if (/(__|_e|esc_html__)\(\s*'[^']*%[sd]/.test(adminLines[i])) {
      const prev = adminLines[i - 1] || '';
      assert.ok(prev.includes('translators:'), `Line ${i + 1} missing /* translators: */ comment above placeholder string`);
    }
  }
});

test('33. GET /go/:target?ref=demo returns 302 for all 7 targets, increments D1 counter with zero IP/cookies, and HEAD does not increment', async () => {
  const db = new MockD1();
  const env = makeEnv(db);
  const targets = ['pro', 'agency', 'bg-pro', 'bg-team', 'cra-pro', 'cra-team', 'isdoc-pro'];
  for (const t of targets) {
    const res = await req(env, `/go/${t}?ref=demo`);
    assert.equal(res.status, 302, `/go/${t} must return 302`);
    assert.equal(res.headers.get('location'), CHECKOUT_TARGETS[t]);
    assert.equal(res.headers.get('set-cookie'), null, 'Must never set cookies');
  }
  assert.equal(db.rateLimits.size, 0, '/go/:target must never log client IP into rate_limits');

  const headRes = await req(env, '/go/pro?ref=demo', { method: 'HEAD' });
  assert.equal(headRes.status, 302);
  assert.equal(headRes.headers.get('location'), CHECKOUT_TARGETS.pro);

  const day = utcDayString();
  assert.equal(db.checkoutClicks.get(`${day}|pro|demo`)?.clicks, 1, 'HEAD must not increment counter');
  assert.equal(db.checkoutClicks.size, 7);
});

test('34. /go/:target sanitizes invalid ref to direct, returns 404 on unknown target, and never blocks 302 on daily_counters fuse', async () => {
  const db = new MockD1();
  const env = makeEnv(db);

  const unknown = await req(env, '/go/unknown-sku?ref=demo');
  assert.equal(unknown.status, 404);

  const badRef = await req(env, '/go/bg-pro?ref=bad<script>slug');
  assert.equal(badRef.status, 302);
  assert.equal(badRef.headers.get('location'), CHECKOUT_TARGETS['bg-pro']);
  const day = utcDayString();
  assert.equal(db.checkoutClicks.get(`${day}|bg-pro|direct`)?.clicks, 1);

  db.dailyCounters.set(day, { day, writes: DAILY_WRITE_FUSE, reads: 0 });
  const fused = await req(env, '/go/pro?ref=cli');
  assert.equal(fused.status, 302, 'Redirect must never be blocked when daily write fuse trips');
  assert.equal(fused.headers.get('location'), CHECKOUT_TARGETS.pro);
  assert.equal(db.checkoutClicks.get(`${day}|pro|cli`), undefined);
});

test('35. GET /v1/metrics/public returns aggregate-only JSON with zero PII', async () => {
  const db = new MockD1();
  const env = makeEnv(db);
  await req(env, '/go/pro?ref=demo');
  await req(env, '/go/pro?ref=demo');
  await req(env, '/go/bg-pro?ref=cli');

  const res = await req(env, '/v1/metrics/public');
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.total_clicks, 3);
  assert.deepEqual(data.by_target, { pro: 2, 'bg-pro': 1 });
  assert.deepEqual(data.by_ref, { demo: 2, cli: 1 });
  assert.ok(typeof data.updated_at === 'string' && data.updated_at.endsWith('Z'));
  assert.equal(data.day, undefined);
  assert.equal(data.ip, undefined);
});

test('36. /demo #cb-receipt-box includes instant Aha-Moment CTA while /p/:id omits agency upsell', async () => {
  const env = makeEnv();
  const demoHtml = await (await req(env, '/demo')).text();
  assert.ok(demoHtml.includes('id="cb-demo-aha-cta"'));
  assert.ok(demoHtml.includes('Use this with real clients'));
  assert.ok(demoHtml.includes('/go/pro?ref=demo'));
  assert.ok(demoHtml.includes('/go/agency?ref=demo'));
  assert.ok(demoHtml.includes('Download Free Plugin (.zip)'));

  const portalHtml = await (await req(env, '/p/p_client123')).text();
  assert.ok(!portalHtml.includes('id="cb-demo-aha-cta"'), 'Client portal must not show agency sales CTA');
});

test('37. /go/:target filters bot/empty User-Agents from checkout_clicks while still returning 302, and counts human browsers', async () => {
  const db = new MockD1();
  const env = makeEnv(db);
  const day = utcDayString();

  const botAgents = [
    'curl/8.0',
    'Mozilla/5.0 (compatible; Googlebot/2.1)',
    '',
    null,
  ];
  for (const ua of botAgents) {
    const res = await req(env, '/go/pro?ref=bottest', { userAgent: ua });
    assert.equal(res.status, 302, `Bot UA (${String(ua)}) must still receive 302`);
    assert.equal(res.headers.get('location'), CHECKOUT_TARGETS.pro);
  }
  assert.equal(db.checkoutClicks.get(`${day}|pro|bottest`), undefined, 'Bot/empty UAs must not increment checkout_clicks');

  const humanUa = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36';
  const humanRes = await req(env, '/go/pro?ref=humantest', { userAgent: humanUa });
  assert.equal(humanRes.status, 302);
  assert.equal(humanRes.headers.get('location'), CHECKOUT_TARGETS.pro);
  assert.equal(db.checkoutClicks.get(`${day}|pro|humantest`)?.clicks, 1, 'Human UA must increment checkout_clicks by 1');
});
