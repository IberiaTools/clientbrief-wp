-- ClientBrief WP — Cloudflare D1 Schema (v0.2.0)
-- Zero credit card required (D1 free tier: 5 GB total, 5M reads/day, 100K writes/day).
-- Magic tokens are stored strictly as SHA-256(pepper:token); raw secrets are never persisted.

CREATE TABLE IF NOT EXISTS sites (
  id TEXT PRIMARY KEY,
  site_url TEXT NOT NULL,
  api_key_hash TEXT NOT NULL UNIQUE,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'agency')),
  license_key_hash TEXT,
  license_status TEXT NOT NULL DEFAULT 'none',
  license_checked_at INTEGER NOT NULL DEFAULT 0,
  brand_name TEXT NOT NULL DEFAULT 'ClientBrief WP',
  brand_color TEXT NOT NULL DEFAULT '#2563eb',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS portals (
  id TEXT PRIMARY KEY,
  site_id TEXT NOT NULL,
  title TEXT NOT NULL,
  client_name TEXT NOT NULL,
  preset TEXT NOT NULL DEFAULT 'agency-launch',
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('draft', 'in_progress', 'approved', 'revoked', 'expired')),
  token_hash TEXT NOT NULL,
  read_token_hash TEXT,
  token_version INTEGER NOT NULL DEFAULT 1,
  approval_receipt_hash TEXT,
  approved_at INTEGER,
  expires_at INTEGER NOT NULL,
  purge_after INTEGER NOT NULL,
  brand_name TEXT NOT NULL DEFAULT 'ClientBrief WP',
  brand_color TEXT NOT NULL DEFAULT '#2563eb',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (site_id) REFERENCES sites(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sections (
  id TEXT PRIMARY KEY,
  portal_id TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  page_group TEXT NOT NULL DEFAULT 'General',
  section_key TEXT NOT NULL,
  title TEXT NOT NULL,
  prompt TEXT NOT NULL DEFAULT '',
  content_text TEXT NOT NULL DEFAULT '',
  char_target INTEGER NOT NULL DEFAULT 300,
  asset_url TEXT NOT NULL DEFAULT '',
  asset_label TEXT NOT NULL DEFAULT '',
  is_required INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'empty' CHECK (status IN ('empty', 'draft', 'ready')),
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (portal_id) REFERENCES portals(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL,
  locked_until INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS daily_counters (
  day TEXT PRIMARY KEY,
  writes INTEGER NOT NULL DEFAULT 0,
  reads INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS checkout_clicks (
  day TEXT NOT NULL,
  target TEXT NOT NULL,
  ref TEXT NOT NULL,
  clicks INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, target, ref)
);

CREATE INDEX IF NOT EXISTS idx_sites_api_key_hash ON sites(api_key_hash);
CREATE INDEX IF NOT EXISTS idx_portals_site_id ON portals(site_id);
CREATE INDEX IF NOT EXISTS idx_portals_expires_at ON portals(expires_at);
CREATE INDEX IF NOT EXISTS idx_portals_purge_after ON portals(purge_after);
CREATE INDEX IF NOT EXISTS idx_sections_portal_id ON sections(portal_id);
