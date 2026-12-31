/**
 * ClientBrief WP — Polar.sh License Validator (server-side, 24h D1 cache)
 * Org ID: 64b00d54-f5e2-4965-8573-1ea974c40cda (iberia-tools)
 */

import { hashWithPepper } from './security.js';

export const POLAR_ORG_ID = '64b00d54-f5e2-4965-8573-1ea974c40cda';
export const LICENSE_CACHE_TTL_SEC = 86400; // 24h

export const PLAN_LIMITS = {
  free: {
    name: 'Free',
    maxActivePortals: 1,
    maxSections: 25,
    maxSites: 1,
    customBranding: false,
    scheduledReminders: false,
    revisionHistory: false,
    aiCleanup: false,
    priceLabel: '$0/mo',
  },
  pro: {
    name: 'Pro',
    maxActivePortals: 5,
    maxSections: 50,
    maxSites: 1,
    customBranding: true,
    scheduledReminders: true,
    revisionHistory: true,
    aiCleanup: false,
    priceLabel: '$19/mo',
  },
  agency: {
    name: 'Agency',
    maxActivePortals: 25,
    maxSections: 100,
    maxSites: 5,
    customBranding: true,
    scheduledReminders: true,
    revisionHistory: true,
    aiCleanup: true,
    priceLabel: '$49/mo',
  },
};

export function getPlanLimits(plan) {
  return PLAN_LIMITS[plan] || PLAN_LIMITS.free;
}

export function inferPlanFromBenefitOrKey(key, data) {
  const hint = `${key || ''} ${data?.benefit?.description || ''} ${data?.product?.name || ''}`.toLowerCase();
  if (hint.includes('agency') || hint.includes('cbwp-ag')) return 'agency';
  if (hint.includes('pro') || hint.includes('cbwp-pro')) return 'pro';
  return 'pro';
}

export async function validatePolarLicense({ db, site, licenseKey, env = {}, nowSec = Math.floor(Date.now() / 1000) }) {
  if (!licenseKey || typeof licenseKey !== 'string' || licenseKey.trim().length < 8) {
    return { ok: false, plan: 'free', status: 'none', error: 'Invalid license key format.' };
  }

  const trimmed = licenseKey.trim();
  const keyHash = await hashWithPepper(trimmed, env.TOKEN_PEPPER);

  // Return cached verdict if validated within the last 24h for the same key
  if (
    site &&
    site.license_key_hash === keyHash &&
    nowSec - Number(site.license_checked_at || 0) < LICENSE_CACHE_TTL_SEC &&
    site.license_status === 'active'
  ) {
    return { ok: true, plan: site.plan, status: 'active', cached: true };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const resp = await fetch('https://api.polar.sh/v1/customer-portal/license-keys/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: trimmed,
        organization_id: env.POLAR_ORG_ID || POLAR_ORG_ID,
      }),
      signal: controller.signal,
    });

    if (!resp.ok) {
      await db
        .prepare(
          "UPDATE sites SET plan = 'free', license_key_hash = ?, license_status = 'invalid', license_checked_at = ?, updated_at = ? WHERE id = ?"
        )
        .bind(keyHash, nowSec, nowSec, site.id)
        .run();
      return { ok: false, plan: 'free', status: 'invalid', error: `Polar returned HTTP ${resp.status}. Reverted to Free tier.` };
    }

    const data = await resp.json();
    const rawStatus = String(data?.status || '').toLowerCase();
    const isActive = rawStatus === 'granted' || rawStatus === 'active';
    const nextPlan = isActive ? inferPlanFromBenefitOrKey(trimmed, data) : 'free';
    const nextStatus = isActive ? 'active' : rawStatus || 'revoked';

    await db
      .prepare(
        'UPDATE sites SET plan = ?, license_key_hash = ?, license_status = ?, license_checked_at = ?, updated_at = ? WHERE id = ?'
      )
      .bind(nextPlan, keyHash, nextStatus, nowSec, nowSec, site.id)
      .run();

    return { ok: isActive, plan: nextPlan, status: nextStatus, cached: false };
  } catch (err) {
    return {
      ok: false,
      plan: site?.plan || 'free',
      status: 'unreachable',
      error: `License check unreachable (${err?.name || 'error'}). Falling back gracefully.`,
    };
  } finally {
    clearTimeout(timer);
  }
}
