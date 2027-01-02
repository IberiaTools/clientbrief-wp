/**
 * ClientBrief WP — Server-Rendered SaaS Landing Page, Magic-Link Portal, Read-Only Progress Share & Demo (v0.2.0)
 * Client-side JS is authored as real functions and emitted via fn.toString() to eliminate
 * nested template escaping bugs permanently.
 */

import { escapeHtml, sanitizeHexColor } from './security.js';

export const GITHUB_REPO_URL = 'https://github.com/IberiaTools/clientbrief-wp';
export const PLUGIN_ZIP_URL = 'https://github.com/IberiaTools/clientbrief-wp/releases/download/v0.2.0/clientbrief-wp-0.2.0.zip';
export const WP_PLAYGROUND_URL =
  'https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/IberiaTools/clientbrief-wp/main/playground/blueprint.json';
export const POLAR_PRO_CHECKOUT_URL = 'https://buy.polar.sh/polar_cl_jKKEsIjXET9ToHSJe0buyEJyix528sL2Cslxg0Xq9ft';
export const POLAR_AGENCY_CHECKOUT_URL = 'https://buy.polar.sh/polar_cl_ws2sp6MWEp4yXCcQz9ZntiyeDdfrgr4SE7KUo2VeQwS';

const SHARED_CSS = `
  :root {
    --bg: #f6f8fb;
    --surface: #ffffff;
    --surface-2: #f1f5f9;
    --text: #0f172a;
    --muted: #475569;
    --border: #e2e8f0;
    --accent: #2563eb;
    --accent-dark: #1d4ed8;
    --green: #059669;
    --green-bg: #ecfdf5;
    --amber: #b45309;
    --amber-bg: #fffbeb;
    --red: #dc2626;
    --red-bg: #fef2f2;
    --radius: 14px;
    --shadow: 0 1px 2px rgba(15, 23, 42, .05), 0 8px 24px rgba(15, 23, 42, .05);
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: var(--bg); color: var(--text); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif; -webkit-font-smoothing: antialiased; }
  a { color: var(--accent); text-decoration: none; }
  a:hover { text-decoration: underline; }
  .wrap { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
  .nav { background: rgba(255,255,255,.92); backdrop-filter: blur(8px); border-bottom: 1px solid var(--border); position: sticky; top: 0; z-index: 20; }
  .nav-inner { display: flex; align-items: center; justify-content: space-between; height: 64px; gap: 16px; }
  .brand { display: inline-flex; align-items: center; gap: 10px; font-weight: 800; font-size: 17px; color: var(--text); letter-spacing: -0.02em; }
  .brand:hover { text-decoration: none; }
  .brand-mark { width: 30px; height: 30px; border-radius: 8px; background: var(--accent); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 14px; }
  .nav-links { display: flex; align-items: center; gap: 20px; font-size: 14px; font-weight: 500; }
  .nav-links a { color: var(--muted); }
  .nav-links a:hover { color: var(--text); text-decoration: none; }
  .nav-links a.btn-primary { color: #fff; }
  .nav-links a.btn-primary:hover { color: #fff; background: var(--accent-dark); }
  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid var(--border); background: var(--surface); color: var(--text); padding: 10px 16px; border-radius: 10px; font-weight: 600; font-size: 14px; cursor: pointer; transition: all .15s ease; }
  .btn:hover { background: var(--surface-2); text-decoration: none; }
  .btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; }
  .btn-primary:hover { background: var(--accent-dark); border-color: var(--accent-dark); color: #fff; }
  .btn-success { background: var(--green); border-color: var(--green); color: #fff; }
  .btn-success:hover { background: #047857; color: #fff; }
  .btn:disabled { opacity: .55; cursor: not-allowed; }
  .badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; }
  .badge-blue { background: #eff6ff; color: #1d4ed8; }
  .badge-green { background: var(--green-bg); color: var(--green); }
  .badge-amber { background: var(--amber-bg); color: var(--amber); }
  .badge-red { background: var(--red-bg); color: var(--red); }
  .badge-slate { background: var(--surface-2); color: var(--muted); }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow); }
  .footer { margin-top: 64px; padding: 28px 0 40px; border-top: 1px solid var(--border); color: var(--muted); font-size: 13px; }
  .footer-inner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
  .footer a { color: var(--muted); }
  .viral-pill-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
  .viral-pill { display: inline-flex; align-items: center; gap: 8px; padding: 7px 13px; border-radius: 999px; background: #eff6ff; border: 1px solid #bfdbfe; color: #1e40af !important; font-size: 12.5px; font-weight: 700; }
  .viral-pill:hover { background: #dbeafe; text-decoration: none; }
  .viral-unlock { font-size: 12px; font-weight: 600; color: var(--muted) !important; }
  .viral-unlock:hover { color: var(--accent) !important; }
  code.mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; background: var(--surface-2); border: 1px solid var(--border); padding: 2px 6px; border-radius: 6px; font-size: 12px; }
  @media (max-width: 820px) { .nav-links .hide-sm { display: none; } }
`;

export function renderLandingPage() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="google-site-verification" content="w6h7mTYAB1uCbo2Ozti_wL2TNCcVjSQgF3iS84qwPoQ" />
  <title>ClientBrief WP — Agency Portal OS for WordPress Client Content & Sign-Off</title>
  <meta name="description" content="Collect multi-page sitemap copy, live Figma/Loom/Canva embeds, read-only stakeholder progress links, and SHA-256 sign-off receipts — then import straight into WordPress as Drafts." />
  <style>${SHARED_CSS}
    .hero { padding: 64px 0 44px; text-align: center; }
    .hero h1 { font-size: clamp(34px, 5vw, 54px); line-height: 1.07; letter-spacing: -0.035em; margin: 18px auto 16px; max-width: 840px; }
    .hero p { font-size: 18px; line-height: 1.6; color: var(--muted); max-width: 680px; margin: 0 auto 28px; }
    .hero-ctas { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-bottom: 18px; }
    .hero-meta { font-size: 13px; color: var(--muted); }
    .flow-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin: 36px 0; }
    .flow-card { padding: 22px; }
    .flow-num { width: 28px; height: 28px; border-radius: 8px; background: #eff6ff; color: #1d4ed8; font-weight: 800; font-size: 13px; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px; }
    .flow-card h3 { margin: 0 0 8px; font-size: 17px; }
    .flow-card p { margin: 0; font-size: 14px; line-height: 1.55; color: var(--muted); }
    .v2-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin: 22px 0 10px; }
    .v2-card { padding: 16px 18px; }
    .v2-card h4 { margin: 6px 0 4px; font-size: 14.5px; }
    .v2-card p { margin: 0; font-size: 13px; color: var(--muted); line-height: 1.5; }
    .section-title { text-align: center; font-size: 28px; letter-spacing: -0.025em; margin: 56px 0 10px; }
    .section-sub { text-align: center; color: var(--muted); margin: 0 0 28px; font-size: 15px; }
    .pricing { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
    .tier { padding: 26px; display: flex; flex-direction: column; }
    .tier.featured { border: 2px solid var(--accent); position: relative; }
    .tier-price { font-size: 36px; font-weight: 800; letter-spacing: -0.03em; margin: 10px 0 4px; }
    .tier-price span { font-size: 15px; color: var(--muted); font-weight: 500; }
    .tier ul { list-style: none; padding: 0; margin: 18px 0 22px; font-size: 14px; color: var(--muted); flex: 1; }
    .tier li { padding: 6px 0; border-bottom: 1px dashed var(--border); }
    .tier li:last-child { border-bottom: none; }
    .sec-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-top: 24px; }
    .sec-item { padding: 18px 20px; }
    .sec-item h4 { margin: 0 0 6px; font-size: 15px; }
    .sec-item p { margin: 0; font-size: 13.5px; color: var(--muted); line-height: 1.5; }
    @media (max-width: 900px) { .v2-strip { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 820px) { .flow-grid, .pricing, .sec-grid, .v2-strip { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <header class="nav">
    <div class="wrap nav-inner">
      <a class="brand" href="/"><span class="brand-mark">CB</span> ClientBrief WP</a>
      <nav class="nav-links">
        <a class="hide-sm" href="#how">How it works</a>
        <a class="hide-sm" href="#whats-new">v0.2 Agency OS</a>
        <a class="hide-sm" href="#pricing">Pricing</a>
        <a class="hide-sm" href="#security">Security</a>
        <a href="/demo">Live Demo</a>
        <a class="btn btn-primary" href="/demo">Try Sandbox &rarr;</a>
      </nav>
    </div>
  </header>

  <main class="wrap">
    <section class="hero">
      <span class="badge badge-blue">v0.2.0 Agency Portal OS &middot; WordPress 6.2&ndash;7.2 + Cloudflare Edge</span>
      <h1>Stop chasing client copy across email threads, Docs, and WhatsApp.</h1>
      <p>Send a single magic link &mdash; zero client logins required. Organize requests by <strong>multi-page sitemap</strong>, preview live <strong>Figma, Loom &amp; Canva</strong> links inline, share <strong>read-only progress links</strong>, and import approved copy into WordPress strictly as <strong>Drafts</strong>.</p>
      <div class="hero-ctas">
        <a class="btn btn-primary" href="/demo">Open Interactive Client Portal Demo</a>
        <a class="btn btn-success" href="${escapeHtml(WP_PLAYGROUND_URL)}" target="_blank" rel="noopener noreferrer">Launch in WordPress Playground</a>
        <a class="btn" href="${escapeHtml(PLUGIN_ZIP_URL)}">Download WP Plugin (.zip)</a>
        <a class="btn" href="${escapeHtml(GITHUB_REPO_URL)}">View Source on GitHub</a>
      </div>
      <div class="hero-meta">No cookies &middot; No client passwords &middot; Reminders via your own <code class="mono">wp_mail()</code> / SMTP &middot; Strict GDPR Art. 17 delete</div>
    </section>

    <section id="how">
      <div class="flow-grid">
        <div class="card flow-card">
          <span class="flow-num">1</span>
          <h3>Pick from 5 Agency Templates</h3>
          <p>Launch with <strong>Agency Website Launch</strong>, <strong>WooCommerce Store</strong>, <strong>Local Clinic</strong>, <strong>SaaS Marketing Site</strong>, or <strong>Content Snare Switcher</strong> right inside wp-admin.</p>
        </div>
        <div class="card flow-card">
          <span class="flow-num">2</span>
          <h3>Send Magic + Progress Links</h3>
          <p>Clients edit via <code class="mono">/p/&lt;id&gt;#t=&lt;secret&gt;</code> with live Figma/Loom/Canva embeds, while PMs track completion via read-only <code class="mono">/s/&lt;id&gt;#r=&lt;token&gt;</code>.</p>
        </div>
        <div class="card flow-card">
          <span class="flow-num">3</span>
          <h3>Import Single or Separate Drafts</h3>
          <p>Import everything into one page or create <strong>Separate Draft Pages by Sitemap Group</strong> &mdash; always <code class="mono">post_status =&gt; 'draft'</code> with the SHA-256 receipt.</p>
        </div>
      </div>
    </section>

    <section id="whats-new">
      <h2 class="section-title">What&rsquo;s New in v0.2 &mdash; Agency Portal OS</h2>
      <p class="section-sub">Built to replace bloated $59/mo client-intake subscriptions without compromising WordPress security or speed.</p>
      <div class="v2-strip">
        <div class="card v2-card">
          <span class="badge badge-blue">Sitemap Tree</span>
          <h4>Multi-Page Sitemap Groups</h4>
          <p>Collapsible Home, About, Services, Policies, and Brand Assets groups &mdash; plus separate Draft page import in wp-admin.</p>
        </div>
        <div class="card v2-card">
          <span class="badge badge-green">Live Embeds</span>
          <h4>Figma, Loom &amp; Canva Previews</h4>
          <p>Paste an official HTTPS Figma, Loom, or Canva URL to render an inline sandboxed preview inside the portal.</p>
        </div>
        <div class="card v2-card">
          <span class="badge badge-amber">Read-Only Share</span>
          <h4>Executive Progress Link</h4>
          <p>Share <code class="mono">/s/:id#r=...</code> with project managers or founders to track group completion &amp; receipt status with zero edit access.</p>
        </div>
        <div class="card v2-card">
          <span class="badge badge-slate">5 Presets</span>
          <h4>Content Snare Switcher</h4>
          <p>Includes <strong>SaaS Marketing Site</strong> and <strong>Content Snare Switcher Sprint</strong> alongside Agency, WooCommerce, and Local Clinic.</p>
        </div>
      </div>
    </section>

    <section id="pricing">
      <h2 class="section-title">Simple Agency Pricing</h2>
      <p class="section-sub">Start free forever on one active portal. Upgrade via Polar.sh Merchant of Record when your pipeline grows.</p>
      <div class="pricing">
        <div class="card tier">
          <span class="badge badge-slate" style="align-self:flex-start;">Free</span>
          <div class="tier-price">$0<span>/mo</span></div>
          <p style="margin:0;color:var(--muted);font-size:14px;">Test a full client project end-to-end.</p>
          <ul>
            <li>1 active client portal</li>
            <li>Up to 25 structured sections</li>
            <li>Multi-page sitemap + Figma/Loom/Canva embeds</li>
            <li>Read-only progress share link (<code class="mono">/s/:id</code>)</li>
            <li>Approve &amp; Lock SHA-256 receipt</li>
            <li>1-click Single or Grouped Draft import</li>
          </ul>
          <a class="btn" href="${escapeHtml(PLUGIN_ZIP_URL)}">Download Free Plugin</a>
        </div>
        <div class="card tier featured">
          <span class="badge badge-blue" style="align-self:flex-start;">Pro &middot; Most Popular</span>
          <div class="tier-price">$19<span>/mo</span></div>
          <p style="margin:0;color:var(--muted);font-size:14px;">For solo WP freelancers &amp; studios.</p>
          <ul>
            <li>5 active client portals</li>
            <li>Custom brand name &amp; accent color</li>
            <li>White-label portal (removes ClientBrief footer)</li>
            <li>Scheduled <code class="mono">wp_mail()</code> reminders</li>
            <li>50 sections per portal &amp; CSV/MD export</li>
            <li>Priority email support</li>
          </ul>
          <a class="btn btn-primary" href="/go/pro?ref=home" target="_blank" rel="noopener noreferrer">Get Pro &mdash; $19/mo</a>
        </div>
        <div class="card tier">
          <span class="badge badge-slate" style="align-self:flex-start;">Agency</span>
          <div class="tier-price">$49<span>/mo</span></div>
          <p style="margin:0;color:var(--muted);font-size:14px;">For multi-site WordPress agencies.</p>
          <ul>
            <li>25 active client portals</li>
            <li>Up to 5 connected WordPress sites</li>
            <li>Full white-label portal &amp; progress view</li>
            <li>Team-ready approval receipts</li>
            <li>100 sections per portal</li>
            <li>GDPR Art. 17 instant purge controls</li>
          </ul>
          <a class="btn" href="/go/agency?ref=home" target="_blank" rel="noopener noreferrer">Get Agency &mdash; $49/mo</a>
        </div>
      </div>
    </section>

    <section id="security">
      <h2 class="section-title">Engineered for Agency Security &amp; GDPR</h2>
      <p class="section-sub">Zero bloat, zero trackers, and defensive defaults out of the box.</p>
      <div class="sec-grid">
        <div class="card sec-item">
          <h4>Split 256-Bit Edit &amp; Read-Only Tokens</h4>
          <p>Edit tokens (<code class="mono">#t=</code>) and executive progress tokens (<code class="mono">#r=</code>) are stored strictly as separate salted SHA-256 hashes checked in constant time.</p>
        </div>
        <div class="card sec-item">
          <h4>Strict Embed CSP &amp; Brute-Force Lockout</h4>
          <p>Only official HTTPS Figma, Loom, and Canva URLs render in sandboxed iframes (<code class="mono">frame-src</code> locked). 5 bad token attempts trigger a 15-min <code class="mono">429</code> lockout.</p>
        </div>
        <div class="card sec-item">
          <h4>Strict WP.org Compliance</h4>
          <p>Explicit admin opt-in before outbound requests, nonces &amp; capability checks on every action, zero global admin upsell nags, and clean <code class="mono">uninstall.php</code>.</p>
        </div>
        <div class="card sec-item">
          <h4>30-Day TTL Purge &amp; Art. 17 Erasure</h4>
          <p>Approved and expired portals automatically purge 30 days after expiry. Agencies can hard-delete any portal and its sections in one click.</p>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="wrap footer-inner">
      <div><strong>ClientBrief WP</strong> &middot; Built by IberiaTools &middot; Zero trackers, zero ads.</div>
      <div style="display:flex;flex-wrap:wrap;gap:16px;">
        <a href="/demo">Live Demo</a>
        <a href="/content-snare-alternative">Content Snare Alternative</a>
        <a href="/wordpress-client-onboarding-checklist">Onboarding Checklist</a>
        <a href="/privacy">Privacy Policy</a>
        <a href="/terms">Terms</a>
        <a href="${escapeHtml(GITHUB_REPO_URL)}">GitHub</a>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

function portalClientApp(config) {
  const isDemo = Boolean(config.isDemo);
  const portalId = config.portalId;
  let state = {
    portal: isDemo ? config.demoData : null,
    sections: isDemo ? config.demoData.sections.slice() : [],
    activeId: isDemo && config.demoData.sections.length ? config.demoData.sections[0].id : null,
    collapsedGroups: {},
    currentEmbedUrl: '',
    token: '',
    saving: false,
    dirty: false,
  };

  const els = {
    authGate: document.getElementById('cb-auth-gate'),
    workspace: document.getElementById('cb-workspace'),
    portalTitle: document.getElementById('cb-portal-title'),
    clientName: document.getElementById('cb-client-name'),
    brandName: document.getElementById('cb-brand-name'),
    statusPill: document.getElementById('cb-status-pill'),
    progressText: document.getElementById('cb-progress-text'),
    progressFill: document.getElementById('cb-progress-fill'),
    navList: document.getElementById('cb-nav-list'),
    secBadge: document.getElementById('cb-sec-badge'),
    secGroupBadge: document.getElementById('cb-sec-group-badge'),
    secTitle: document.getElementById('cb-sec-title'),
    secPrompt: document.getElementById('cb-sec-prompt'),
    textarea: document.getElementById('cb-textarea'),
    charText: document.getElementById('cb-char-text'),
    charBar: document.getElementById('cb-char-bar'),
    assetUrl: document.getElementById('cb-asset-url'),
    assetLabel: document.getElementById('cb-asset-label'),
    assetHint: document.getElementById('cb-asset-hint'),
    embedBox: document.getElementById('cb-embed-box'),
    embedLabel: document.getElementById('cb-embed-label'),
    embedOpen: document.getElementById('cb-embed-open'),
    embedFrameWrap: document.getElementById('cb-embed-frame-wrap'),
    saveState: document.getElementById('cb-save-state'),
    saveBtn: document.getElementById('cb-save-btn'),
    approveBtn: document.getElementById('cb-approve-btn'),
    exportBtn: document.getElementById('cb-export-btn'),
    exportCsvBtn: document.getElementById('cb-export-csv-btn'),
    previewHtmlBtn: document.getElementById('cb-preview-html-btn'),
    draftModal: document.getElementById('cb-draft-modal'),
    draftCloseBtn: document.getElementById('cb-draft-close-btn'),
    draftCode: document.getElementById('cb-draft-html-code'),
    draftRendered: document.getElementById('cb-draft-html-rendered'),
    draftCopyBtn: document.getElementById('cb-draft-copy-btn'),
    draftTabCode: document.getElementById('cb-draft-tab-code'),
    draftTabPreview: document.getElementById('cb-draft-tab-preview'),
    receiptBox: document.getElementById('cb-receipt-box'),
    receiptHash: document.getElementById('cb-receipt-hash'),
    receiptTime: document.getElementById('cb-receipt-time'),
    tokenInput: document.getElementById('cb-token-input'),
    tokenSubmit: document.getElementById('cb-token-submit'),
    authError: document.getElementById('cb-auth-error'),
    expiryText: document.getElementById('cb-expiry-text'),
    footerInner: document.getElementById('cb-portal-footer-inner'),
  };

  function isLocked() {
    return state.portal && (state.portal.status === 'approved' || state.portal.status === 'revoked' || state.portal.status === 'expired');
  }

  function safeHttpsCheck(url) {
    const t = String(url || '').trim();
    if (!t) return true;
    try {
      const u = new URL(t);
      return u.protocol === 'https:';
    } catch {
      return false;
    }
  }

  function resolveSafeEmbed(rawUrl) {
    const trimmed = String(rawUrl || '').trim();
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
          embedUrl: 'https://www.figma.com/embed?embed_host=clientbrief&url=' + encodeURIComponent(parsed.href),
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
          embedUrl: 'https://www.loom.com/embed/' + m[2],
          openUrl: parsed.href,
        };
      }
      return null;
    }

    if (host === 'canva.com' || host === 'www.canva.com') {
      if (/^\/design\/[a-zA-Z0-9_-]+\/(?:[a-zA-Z0-9_-]+\/)?view\/?$/.test(pathname)) {
        const embedUrl = parsed.search
          ? (parsed.searchParams.has('embed') ? parsed.href : parsed.origin + parsed.pathname + parsed.search + '&embed')
          : parsed.origin + parsed.pathname + '?embed';
        return {
          provider: 'canva',
          label: 'Canva Design Preview',
          embedUrl: embedUrl,
          openUrl: parsed.href,
        };
      }
      return null;
    }

    return null;
  }

  function statusLabel(s) {
    if (s === 'ready') return { text: 'Ready', cls: 'badge badge-green' };
    if (s === 'draft') return { text: 'Draft', cls: 'badge badge-amber' };
    return { text: 'Empty', cls: 'badge badge-slate' };
  }

  function inferSectionStatus(sec) {
    const txt = String(sec.content_text || '').trim();
    const asset = String(sec.asset_url || '').trim();
    if (!txt && !asset) return 'empty';
    const target = Number(sec.char_target) || 200;
    if (txt.length >= Math.min(target * 0.45, 120) || (asset && txt.length >= 20)) return 'ready';
    return 'draft';
  }

  function setSaveState(msg, color) {
    if (!els.saveState) return;
    els.saveState.textContent = msg;
    els.saveState.style.color = color || '#64748b';
  }

  function getActiveSection() {
    return state.sections.find((s) => s.id === state.activeId) || state.sections[0] || null;
  }

  function formatUtc(unixSec) {
    if (!unixSec) return '';
    return new Date(Number(unixSec) * 1000).toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  }

  function updateProgress() {
    const total = state.sections.length || 1;
    const readyCount = state.sections.filter((s) => s.status === 'ready').length;
    const draftCount = state.sections.filter((s) => s.status === 'draft').length;
    const pct = Math.round(((readyCount + draftCount * 0.5) / total) * 100);
    els.progressText.textContent = readyCount + ' / ' + total + ' ready (' + pct + '%)';
    els.progressFill.style.width = pct + '%';
  }

  function groupSectionsOrdered() {
    const map = new Map();
    state.sections.forEach((sec, idx) => {
      const pg = String(sec.page_group || 'General').trim() || 'General';
      if (!map.has(pg)) map.set(pg, []);
      map.get(pg).push({ sec: sec, idx: idx });
    });
    return Array.from(map.entries());
  }

  function renderNav() {
    els.navList.innerHTML = '';
    const groups = groupSectionsOrdered();
    groups.forEach(([groupName, items]) => {
      const readyInGroup = items.filter((item) => item.sec.status === 'ready').length;
      const collapsed = Boolean(state.collapsedGroups[groupName]);

      const groupWrap = document.createElement('div');
      groupWrap.className = 'cb-group';

      const headBtn = document.createElement('button');
      headBtn.type = 'button';
      headBtn.className = 'cb-group-head';
      headBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');

      const headLeft = document.createElement('span');
      headLeft.className = 'cb-group-name';
      headLeft.textContent = (collapsed ? '▸ ' : '▾ ') + groupName;

      const headBadge = document.createElement('span');
      headBadge.className = 'cb-group-count';
      headBadge.textContent = readyInGroup + '/' + items.length;

      headBtn.appendChild(headLeft);
      headBtn.appendChild(headBadge);
      headBtn.addEventListener('click', () => {
        state.collapsedGroups[groupName] = !Boolean(state.collapsedGroups[groupName]);
        renderNav();
      });
      groupWrap.appendChild(headBtn);

      if (!collapsed) {
        const itemsWrap = document.createElement('div');
        itemsWrap.className = 'cb-group-items';
        items.forEach(({ sec, idx }) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'cb-nav-item' + (sec.id === state.activeId ? ' active' : '');
          const st = statusLabel(sec.status);

          const left = document.createElement('div');
          left.style.minWidth = '0';
          const title = document.createElement('div');
          title.className = 'cb-nav-title';
          title.textContent = (idx + 1) + '. ' + sec.title;
          const meta = document.createElement('div');
          meta.className = 'cb-nav-meta';
          const words = (sec.content_text || '').trim() ? (sec.content_text || '').trim().split(/\s+/).length : 0;
          meta.textContent = words + ' words' + (sec.is_required ? ' · Required' : ' · Optional');
          left.appendChild(title);
          left.appendChild(meta);

          const badge = document.createElement('span');
          badge.className = st.cls;
          badge.textContent = st.text;

          btn.appendChild(left);
          btn.appendChild(badge);
          btn.addEventListener('click', () => {
            if (state.dirty && !isLocked()) {
              saveActiveSection(true);
            }
            state.activeId = sec.id;
            renderAll();
          });
          itemsWrap.appendChild(btn);
        });
        groupWrap.appendChild(itemsWrap);
      }

      els.navList.appendChild(groupWrap);
    });
  }

  function updateCharMeter(sec) {
    const len = (els.textarea.value || '').length;
    const target = Number(sec.char_target) || 300;
    const pct = Math.min(100, Math.round((len / target) * 100));
    els.charText.textContent = len + ' / ~' + target + ' chars';
    els.charBar.style.width = pct + '%';
    els.charBar.style.background = len >= Math.min(target * 0.45, 120) ? '#059669' : len > 0 ? '#f59e0b' : '#cbd5e1';
  }

  function renderEmbedPreview(rawUrl) {
    if (!els.embedBox || !els.embedFrameWrap) return;
    const info = resolveSafeEmbed(rawUrl);
    if (!info) {
      state.currentEmbedUrl = '';
      els.embedBox.style.display = 'none';
      els.embedFrameWrap.innerHTML = '';
      return;
    }

    els.embedBox.style.display = 'block';
    if (els.embedLabel) els.embedLabel.textContent = info.label;
    if (els.embedOpen) {
      els.embedOpen.href = info.openUrl;
    }

    if (state.currentEmbedUrl !== info.embedUrl) {
      state.currentEmbedUrl = info.embedUrl;
      els.embedFrameWrap.innerHTML = '';
      const iframe = document.createElement('iframe');
      iframe.src = info.embedUrl;
      iframe.title = info.label;
      iframe.className = 'cb-embed-iframe';
      iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups');
      iframe.setAttribute('loading', 'lazy');
      iframe.setAttribute('referrerpolicy', 'no-referrer');
      els.embedFrameWrap.appendChild(iframe);
    }
  }

  function validateAssetUi() {
    const val = (els.assetUrl.value || '').trim();
    if (!val) {
      els.assetHint.textContent = 'Paste an HTTPS link (Figma, Loom, Canva, Google Drive, Dropbox, S3). No login required.';
      els.assetHint.style.color = '#64748b';
      renderEmbedPreview('');
      return true;
    }
    if (!safeHttpsCheck(val)) {
      els.assetHint.textContent = 'Only secure https:// URLs are allowed.';
      els.assetHint.style.color = '#dc2626';
      renderEmbedPreview('');
      return false;
    }
    const embed = resolveSafeEmbed(val);
    if (embed) {
      els.assetHint.textContent = 'HTTPS ' + embed.label + ' detected — inline preview active below.';
      els.assetHint.style.color = '#059669';
      renderEmbedPreview(val);
    } else {
      els.assetHint.textContent = 'HTTPS link validated.';
      els.assetHint.style.color = '#059669';
      renderEmbedPreview('');
    }
    return true;
  }

  function renderEditor() {
    const sec = getActiveSection();
    if (!sec) return;
    const locked = isLocked();
    const st = statusLabel(sec.status);

    els.secBadge.className = st.cls;
    els.secBadge.textContent = sec.is_required ? st.text + ' · Required' : st.text + ' · Optional';
    if (els.secGroupBadge) {
      els.secGroupBadge.textContent = sec.page_group || 'General';
    }
    els.secTitle.textContent = sec.title;
    els.secPrompt.textContent = sec.prompt || 'Write clear final copy for this section.';
    els.textarea.value = sec.content_text || '';
    els.textarea.disabled = locked;
    els.assetUrl.value = sec.asset_url || '';
    els.assetUrl.disabled = locked;
    els.assetLabel.value = sec.asset_label || '';
    els.assetLabel.disabled = locked;
    els.saveBtn.disabled = locked;
    els.approveBtn.disabled = locked;
    els.approveBtn.textContent = locked ? 'Portal Approved & Locked' : 'Approve & Lock Portal';
    updateCharMeter(sec);
    validateAssetUi();
  }

  function renderPortalFooter() {
    if (!els.footerInner || !state.portal) return;
    const plan = String(state.portal.plan || 'free').toLowerCase();
    const brand = String(state.portal.brand_name || 'ClientBrief WP');
    const isPaidWhiteLabel = !isDemo && (plan === 'pro' || plan === 'agency');

    els.footerInner.innerHTML = '';

    const left = document.createElement('div');
    if (isPaidWhiteLabel) {
      const strong = document.createElement('strong');
      strong.textContent = brand;
      left.appendChild(strong);
      left.appendChild(document.createTextNode(' · Client Content Portal'));
    } else {
      left.className = 'viral-pill-row';
      const pill = document.createElement('a');
      pill.className = 'viral-pill';
      pill.href = '/?ref=portal-footer';
      pill.textContent = 'Collected with ClientBrief WP — build your own free client portal →';

      const unlock = document.createElement('a');
      unlock.className = 'viral-unlock';
      unlock.href = '/go/pro?ref=footer-unlock';
      unlock.target = '_blank';
      unlock.rel = 'noopener noreferrer';
      unlock.textContent = 'Remove branding → Pro $19/mo';

      left.appendChild(pill);
      left.appendChild(unlock);
    }

    const right = document.createElement('div');
    right.style.display = 'flex';
    right.style.gap = '16px';
    const priv = document.createElement('a');
    priv.href = '/privacy';
    priv.textContent = 'Privacy Policy';
    const terms = document.createElement('a');
    terms.href = '/terms';
    terms.textContent = 'Terms';
    right.appendChild(priv);
    right.appendChild(terms);

    els.footerInner.appendChild(left);
    els.footerInner.appendChild(right);
  }

  function renderHeader() {
    const p = state.portal;
    if (!p) return;
    els.portalTitle.textContent = p.title;
    els.clientName.textContent = 'Prepared for ' + p.client_name;
    els.brandName.textContent = p.brand_name || 'ClientBrief WP';
    if (p.brand_color) {
      document.documentElement.style.setProperty('--accent', p.brand_color);
    }
    els.expiryText.textContent = p.expires_at ? 'Link expires ' + formatUtc(p.expires_at).slice(0, 10) : '';

    if (p.status === 'approved') {
      els.statusPill.className = 'badge badge-green';
      els.statusPill.textContent = 'Approved & Locked';
      els.receiptBox.style.display = 'block';
      els.receiptHash.textContent = p.approval_receipt_hash || '';
      els.receiptTime.textContent = formatUtc(p.approved_at);
    } else if (p.status === 'revoked' || p.status === 'expired') {
      els.statusPill.className = 'badge badge-red';
      els.statusPill.textContent = p.status === 'revoked' ? 'Revoked' : 'Expired';
      els.receiptBox.style.display = 'none';
    } else {
      els.statusPill.className = 'badge badge-blue';
      els.statusPill.textContent = isDemo ? 'Interactive Sandbox' : 'Awaiting Approval';
      els.receiptBox.style.display = 'none';
    }
  }

  function renderAll() {
    renderHeader();
    updateProgress();
    renderNav();
    renderEditor();
    renderPortalFooter();
  }

  async function computeClientSha256(str) {
    const enc = new TextEncoder().encode(str);
    const digest = await crypto.subtle.digest('SHA-256', enc);
    const arr = Array.from(new Uint8Array(digest));
    return arr.map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  async function saveActiveSection(silent) {
    const sec = getActiveSection();
    if (!sec || isLocked()) return;
    if (!validateAssetUi()) {
      setSaveState('Fix asset URL (https:// required)', '#dc2626');
      return;
    }

    sec.content_text = els.textarea.value;
    sec.asset_url = (els.assetUrl.value || '').trim();
    sec.asset_label = (els.assetLabel.value || '').trim();
    sec.status = inferSectionStatus(sec);
    state.dirty = false;

    if (isDemo) {
      setSaveState('Saved locally in sandbox (zero data uploaded)', '#059669');
      updateProgress();
      renderNav();
      els.secBadge.className = statusLabel(sec.status).cls;
      els.secBadge.textContent = sec.is_required ? statusLabel(sec.status).text + ' · Required' : statusLabel(sec.status).text + ' · Optional';
      return;
    }

    if (state.saving) return;
    state.saving = true;
    if (!silent) setSaveState('Saving...', '#64748b');

    try {
      const resp = await fetch('/v1/portal/' + encodeURIComponent(portalId) + '/sections/' + encodeURIComponent(sec.id), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + state.token,
        },
        body: JSON.stringify({
          content_text: sec.content_text,
          asset_url: sec.asset_url,
          asset_label: sec.asset_label,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setSaveState(data.error || 'Save failed (HTTP ' + resp.status + ')', '#dc2626');
        return;
      }
      if (data.section && data.section.status) {
        sec.status = data.section.status;
      }
      setSaveState('Saved ' + new Date().toISOString().slice(11, 19) + ' UTC', '#059669');
      updateProgress();
      renderNav();
      const st = statusLabel(sec.status);
      els.secBadge.className = st.cls;
      els.secBadge.textContent = sec.is_required ? st.text + ' · Required' : st.text + ' · Optional';
    } catch {
      setSaveState('Network error — retry save', '#dc2626');
    } finally {
      state.saving = false;
    }
  }

  async function approvePortal() {
    if (isLocked()) return;
    if (state.dirty) {
      await saveActiveSection(true);
    }

    if (isDemo) {
      const canonical = JSON.stringify({
        portal_id: state.portal.id,
        title: state.portal.title,
        client_name: state.portal.client_name,
        sections: state.sections.map((s) => ({
          section_key: s.section_key,
          title: s.title,
          content_text: s.content_text || '',
          asset_url: s.asset_url || '',
          asset_label: s.asset_label || '',
        })),
      });
      const hash = await computeClientSha256(canonical);
      state.portal.status = 'approved';
      state.portal.approved_at = Math.floor(Date.now() / 1000);
      state.portal.approval_receipt_hash = hash;
      setSaveState('Demo locked with real browser SHA-256 receipt', '#059669');
      renderAll();
      return;
    }

    setSaveState('Generating approval receipt...', '#64748b');
    try {
      const resp = await fetch('/v1/portal/' + encodeURIComponent(portalId) + '/approve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + state.token,
        },
        body: JSON.stringify({ confirm: true }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setSaveState(data.error || 'Could not approve (HTTP ' + resp.status + ')', '#dc2626');
        return;
      }
      state.portal.status = 'approved';
      state.portal.approved_at = data.approved_at;
      state.portal.approval_receipt_hash = data.approval_receipt_hash;
      setSaveState('Approved & locked — receipt recorded', '#059669');
      renderAll();
    } catch {
      setSaveState('Network error during approval', '#dc2626');
    }
  }

  function syncActiveDraftInputs() {
    const sec = getActiveSection();
    if (!sec || isLocked()) return;
    sec.content_text = els.textarea.value;
    sec.asset_url = (els.assetUrl.value || '').trim();
    sec.asset_label = (els.assetLabel.value || '').trim();
  }

  function csvEscape(val) {
    const str = String(val == null ? '' : val).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function exportCsv() {
    const p = state.portal;
    if (!p) return;
    syncActiveDraftInputs();
    const header = ['sort_order', 'page_group', 'section_key', 'title', 'status', 'char_target', 'asset_url', 'asset_label', 'content_text'];
    const rows = [header.join(',')];
    state.sections.forEach((s, idx) => {
      const row = [
        s.sort_order != null ? s.sort_order : idx + 1,
        s.page_group || 'General',
        s.section_key || '',
        s.title || '',
        s.status || '',
        s.char_target != null ? s.char_target : '',
        s.asset_url || '',
        s.asset_label || '',
        s.content_text || '',
      ].map(csvEscape);
      rows.push(row.join(','));
    });
    const blob = new Blob([rows.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (p.id || 'clientbrief') + '.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 200);
  }

  function escHtml(raw) {
    return String(raw == null ? '' : raw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildWpDraftHtml() {
    const p = state.portal;
    if (!p) return '';
    syncActiveDraftInputs();
    const chunks = [];
    const groups = groupSectionsOrdered();
    groups.forEach(([groupName, items]) => {
      chunks.push('<!-- Page Group: ' + escHtml(groupName) + ' -->');
      chunks.push('<h2>' + escHtml(groupName) + '</h2>');
      items.forEach(({ sec }) => {
        const secTitle = String(sec.title || '').replace(/<[^>]*>/g, '');
        const rawText = String(sec.content_text || '').trim();
        const assetUrl = String(sec.asset_url || '').trim();
        const assetLabel = String(sec.asset_label || '').trim() || 'External Asset';
        chunks.push('<h3>' + escHtml(secTitle) + '</h3>');
        if (rawText) {
          chunks.push('<p>' + escHtml(rawText).replace(/\r?\n/g, '<br />\n') + '</p>');
        }
        if (assetUrl && safeHttpsCheck(assetUrl)) {
          chunks.push('<p><strong>Asset:</strong> <a href="' + escHtml(assetUrl) + '" target="_blank" rel="noopener noreferrer">' + escHtml(assetLabel) + '</a></p>');
        }
      });
    });
    if (p.approval_receipt_hash) {
      chunks.push('<hr /><p><small><strong>ClientBrief Approval Receipt (SHA-256):</strong> <code>' + escHtml(p.approval_receipt_hash) + '</code> (' + escHtml(formatUtc(p.approved_at)) + ')</small></p>');
    }
    return chunks.join('\n\n');
  }

  function openDraftModal() {
    if (!els.draftModal) return;
    const html = buildWpDraftHtml();
    if (els.draftCode) els.draftCode.textContent = html;
    if (els.draftRendered) els.draftRendered.innerHTML = html;
    els.draftModal.style.display = 'flex';
  }

  function closeDraftModal() {
    if (!els.draftModal) return;
    els.draftModal.style.display = 'none';
  }

  function exportMarkdown() {
    const p = state.portal;
    if (!p) return;
    const lines = [
      '# ' + p.title,
      '',
      '- **Client:** ' + p.client_name,
      '- **Status:** ' + p.status,
    ];
    if (p.approval_receipt_hash) {
      lines.push('- **Approval Receipt (SHA-256):** `' + p.approval_receipt_hash + '`');
      lines.push('- **Approved At:** ' + formatUtc(p.approved_at));
    }
    lines.push('');
    groupSectionsOrdered().forEach(([groupName, items]) => {
      lines.push('## ' + groupName);
      lines.push('');
      items.forEach(({ sec, idx }) => {
        lines.push('### ' + (idx + 1) + '. ' + sec.title);
        lines.push('');
        lines.push(sec.content_text && sec.content_text.trim() ? sec.content_text.trim() : '_[Empty]_');
        if (sec.asset_url) {
          lines.push('');
          lines.push('**Asset:** ' + (sec.asset_label ? sec.asset_label + ' — ' : '') + sec.asset_url);
        }
        lines.push('');
      });
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (p.id || 'clientbrief') + '.md';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 200);
  }

  async function loadLivePortal(token) {
    els.authError.textContent = '';
    try {
      const resp = await fetch('/v1/portal/' + encodeURIComponent(portalId), {
        headers: { 'Authorization': 'Bearer ' + token },
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        els.authGate.style.display = 'block';
        els.workspace.style.display = 'none';
        els.authError.textContent = data.error || 'Access denied (HTTP ' + resp.status + '). Check your magic link.';
        return;
      }
      state.token = token;
      state.portal = data.portal;
      state.sections = data.sections || [];
      state.activeId = state.sections.length ? state.sections[0].id : null;
      els.authGate.style.display = 'none';
      els.workspace.style.display = 'grid';
      renderAll();
    } catch {
      els.authGate.style.display = 'block';
      els.workspace.style.display = 'none';
      els.authError.textContent = 'Could not reach portal server. Please retry.';
    }
  }

  let saveTimer = null;
  function scheduleAutosave() {
    if (isLocked()) return;
    state.dirty = true;
    const sec = getActiveSection();
    if (sec) updateCharMeter(sec);
    validateAssetUi();
    setSaveState('Unsaved changes...', '#b45309');
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveActiveSection(true);
    }, 800);
  }

  els.textarea.addEventListener('input', scheduleAutosave);
  els.assetUrl.addEventListener('input', scheduleAutosave);
  els.assetLabel.addEventListener('input', scheduleAutosave);
  els.saveBtn.addEventListener('click', () => saveActiveSection(false));
  els.approveBtn.addEventListener('click', approvePortal);
  els.exportBtn.addEventListener('click', exportMarkdown);
  if (els.exportCsvBtn) els.exportCsvBtn.addEventListener('click', exportCsv);
  if (els.previewHtmlBtn) {
    els.previewHtmlBtn.addEventListener('click', () => {
      if (els.draftModal && els.draftModal.style.display === 'flex') closeDraftModal();
      else openDraftModal();
    });
  }
  if (els.draftCloseBtn) els.draftCloseBtn.addEventListener('click', closeDraftModal);
  if (els.draftModal) {
    els.draftModal.addEventListener('click', (ev) => {
      if (ev.target === els.draftModal) closeDraftModal();
    });
  }
  if (els.draftTabCode && els.draftTabPreview) {
    els.draftTabCode.addEventListener('click', () => {
      els.draftTabCode.classList.add('active');
      els.draftTabPreview.classList.remove('active');
      if (els.draftCode) els.draftCode.style.display = 'block';
      if (els.draftRendered) els.draftRendered.style.display = 'none';
    });
    els.draftTabPreview.addEventListener('click', () => {
      els.draftTabPreview.classList.add('active');
      els.draftTabCode.classList.remove('active');
      if (els.draftCode) els.draftCode.style.display = 'none';
      if (els.draftRendered) els.draftRendered.style.display = 'block';
    });
  }
  if (els.draftCopyBtn) {
    els.draftCopyBtn.addEventListener('click', () => {
      const html = buildWpDraftHtml();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(html);
      }
      els.draftCopyBtn.textContent = 'Copied Draft HTML!';
      setTimeout(() => {
        els.draftCopyBtn.textContent = 'Copy Draft HTML';
      }, 1800);
    });
  }

  if (els.tokenSubmit) {
    els.tokenSubmit.addEventListener('click', () => {
      const val = (els.tokenInput.value || '').trim();
      if (val.length < 16) {
        els.authError.textContent = 'Enter a valid magic token from your invitation link.';
        return;
      }
      loadLivePortal(val);
    });
  }

  if (isDemo) {
    els.authGate.style.display = 'none';
    els.workspace.style.display = 'grid';
    renderAll();
    setSaveState('Interactive mode — edits stay in your browser', '#2563eb');
  } else {
    const hash = window.location.hash || '';
    const match = hash.match(/[#&]t=([^&]+)/);
    if (match && match[1]) {
      loadLivePortal(decodeURIComponent(match[1]));
    } else {
      els.authGate.style.display = 'block';
      els.workspace.style.display = 'none';
    }
  }
}

function progressClientApp(config) {
  const portalId = config.portalId;
  const els = {
    authGate: document.getElementById('cb-progress-auth'),
    board: document.getElementById('cb-progress-board'),
    tokenInput: document.getElementById('cb-read-token-input'),
    tokenSubmit: document.getElementById('cb-read-token-submit'),
    authError: document.getElementById('cb-read-auth-error'),
    brandName: document.getElementById('cb-brand-name'),
    statusPill: document.getElementById('cb-progress-status'),
    title: document.getElementById('cb-progress-title'),
    clientName: document.getElementById('cb-progress-client'),
    expiryText: document.getElementById('cb-progress-expiry'),
    percentLabel: document.getElementById('cb-progress-pct'),
    summaryLabel: document.getElementById('cb-progress-summary'),
    barFill: document.getElementById('cb-progress-bar-fill'),
    receiptBox: document.getElementById('cb-progress-receipt'),
    receiptHash: document.getElementById('cb-progress-receipt-hash'),
    receiptTime: document.getElementById('cb-progress-receipt-time'),
    groupsWrap: document.getElementById('cb-progress-groups'),
    footerInner: document.getElementById('cb-portal-footer-inner'),
  };

  function formatUtc(unixSec) {
    if (!unixSec) return '';
    return new Date(Number(unixSec) * 1000).toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  }

  function statusBadge(st) {
    if (st === 'ready') return { text: 'Ready', cls: 'badge badge-green' };
    if (st === 'draft') return { text: 'Draft', cls: 'badge badge-amber' };
    return { text: 'Empty', cls: 'badge badge-slate' };
  }

  function renderFooter(plan, brand) {
    if (!els.footerInner) return;
    const isPaidWhiteLabel = plan === 'pro' || plan === 'agency';
    els.footerInner.innerHTML = '';

    const left = document.createElement('div');
    if (isPaidWhiteLabel) {
      const strong = document.createElement('strong');
      strong.textContent = brand || 'ClientBrief WP';
      left.appendChild(strong);
      left.appendChild(document.createTextNode(' · Read-Only Project Status'));
    } else {
      left.className = 'viral-pill-row';
      const pill = document.createElement('a');
      pill.className = 'viral-pill';
      pill.href = '/?ref=portal-footer';
      pill.textContent = 'Collected with ClientBrief WP — build your own free client portal →';

      const unlock = document.createElement('a');
      unlock.className = 'viral-unlock';
      unlock.href = '/go/pro?ref=footer-unlock';
      unlock.target = '_blank';
      unlock.rel = 'noopener noreferrer';
      unlock.textContent = 'Remove branding → Pro $19/mo';

      left.appendChild(pill);
      left.appendChild(unlock);
    }

    const right = document.createElement('div');
    right.style.display = 'flex';
    right.style.gap = '16px';
    const priv = document.createElement('a');
    priv.href = '/privacy';
    priv.textContent = 'Privacy Policy';
    const terms = document.createElement('a');
    terms.href = '/terms';
    terms.textContent = 'Terms';
    right.appendChild(priv);
    right.appendChild(terms);

    els.footerInner.appendChild(left);
    els.footerInner.appendChild(right);
  }

  function renderProgress(data) {
    const p = data.portal || {};
    const prog = data.progress || { total: 0, ready: 0, draft: 0, empty: 0, percent: 0 };
    const groups = Array.isArray(data.groups) ? data.groups : [];

    if (p.brand_color) {
      document.documentElement.style.setProperty('--accent', p.brand_color);
    }
    if (els.brandName) els.brandName.textContent = p.brand_name || 'ClientBrief WP';
    if (els.title) els.title.textContent = p.title || 'Project Progress';
    if (els.clientName) els.clientName.textContent = 'Client: ' + (p.client_name || '');
    if (els.expiryText) els.expiryText.textContent = p.expires_at ? 'Link expires ' + formatUtc(p.expires_at).slice(0, 10) : '';

    if (els.statusPill) {
      if (p.status === 'approved') {
        els.statusPill.className = 'badge badge-green';
        els.statusPill.textContent = 'Approved & Locked';
      } else {
        els.statusPill.className = 'badge badge-blue';
        els.statusPill.textContent = 'In Progress · Read-Only';
      }
    }

    if (els.percentLabel) els.percentLabel.textContent = prog.percent + '% Complete';
    if (els.summaryLabel) {
      els.summaryLabel.textContent = prog.ready + ' ready · ' + prog.draft + ' draft · ' + prog.empty + ' empty (' + prog.total + ' total)';
    }
    if (els.barFill) els.barFill.style.width = prog.percent + '%';

    if (p.approval_receipt_hash && els.receiptBox) {
      els.receiptBox.style.display = 'block';
      if (els.receiptHash) els.receiptHash.textContent = p.approval_receipt_hash;
      if (els.receiptTime) els.receiptTime.textContent = formatUtc(p.approved_at);
    } else if (els.receiptBox) {
      els.receiptBox.style.display = 'none';
    }

    if (els.groupsWrap) {
      els.groupsWrap.innerHTML = '';
      groups.forEach((g) => {
        const card = document.createElement('div');
        card.className = 'card pg-card';

        const head = document.createElement('div');
        head.className = 'pg-card-head';
        const gTitle = document.createElement('h3');
        gTitle.textContent = g.page_group || 'General';
        const gBadge = document.createElement('span');
        gBadge.className = g.ready === g.total && g.total > 0 ? 'badge badge-green' : 'badge badge-slate';
        gBadge.textContent = g.ready + ' / ' + g.total + ' ready';
        head.appendChild(gTitle);
        head.appendChild(gBadge);
        card.appendChild(head);

        const list = document.createElement('ul');
        list.className = 'pg-list';
        (g.sections || []).forEach((s) => {
          const li = document.createElement('li');
          li.className = 'pg-row';
          const nameWrap = document.createElement('span');
          nameWrap.textContent = s.title + (s.is_required ? ' · Required' : ' · Optional');
          const sb = statusBadge(s.status);
          const badge = document.createElement('span');
          badge.className = sb.cls;
          badge.textContent = sb.text;
          li.appendChild(nameWrap);
          li.appendChild(badge);
          list.appendChild(li);
        });
        card.appendChild(list);
        els.groupsWrap.appendChild(card);
      });
    }

    renderFooter(String(p.plan || 'free').toLowerCase(), p.brand_name || 'ClientBrief WP');
  }

  async function loadProgress(token) {
    els.authError.textContent = '';
    try {
      const resp = await fetch('/v1/progress/' + encodeURIComponent(portalId), {
        headers: { 'Authorization': 'Bearer ' + token },
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        els.authGate.style.display = 'block';
        els.board.style.display = 'none';
        els.authError.textContent = data.error || 'Access denied (HTTP ' + resp.status + '). Check your read-only link.';
        return;
      }
      els.authGate.style.display = 'none';
      els.board.style.display = 'block';
      renderProgress(data);
    } catch {
      els.authGate.style.display = 'block';
      els.board.style.display = 'none';
      els.authError.textContent = 'Could not reach server. Please retry.';
    }
  }

  if (els.tokenSubmit) {
    els.tokenSubmit.addEventListener('click', () => {
      const val = (els.tokenInput.value || '').trim();
      if (val.length < 16) {
        els.authError.textContent = 'Enter a valid read-only progress token from your link.';
        return;
      }
      loadProgress(val);
    });
  }

  const hash = window.location.hash || '';
  const match = hash.match(/[#&]r=([^&]+)/);
  if (match && match[1]) {
    loadProgress(decodeURIComponent(match[1]));
  } else {
    els.authGate.style.display = 'block';
    els.board.style.display = 'none';
  }
}

export function renderPortalPage({ portalId, isDemo = false, demoData = null }) {
  const accent = isDemo && demoData?.brand_color ? sanitizeHexColor(demoData.brand_color) : '#2563eb';
  const clientConfig = { portalId, isDemo, demoData };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${isDemo ? 'Interactive Demo — ClientBrief WP' : 'Client Content Portal — ClientBrief WP'}</title>
  <meta name="robots" content="noindex, nofollow" />
  <style>${SHARED_CSS}
    :root { --accent: ${accent}; }
    .demo-bar { background: #eff6ff; border-bottom: 1px solid #bfdbfe; color: #1e3a8a; font-size: 13px; padding: 10px 0; }
    .demo-bar-inner { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: nowrap; }
    @media (max-width: 900px) { .demo-bar-inner { flex-wrap: wrap; } }
    .portal-head { padding: 26px 0 18px; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; }
    .portal-head h1 { margin: 8px 0 4px; font-size: clamp(24px, 3vw, 32px); letter-spacing: -0.025em; }
    .portal-head-sub { color: var(--muted); font-size: 14px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
    .portal-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    .receipt { display: none; margin-bottom: 18px; padding: 16px 20px; background: var(--green-bg); border: 1px solid #a7f3d0; border-radius: var(--radius); }
    .receipt strong { color: #065f46; }
    .receipt-code { display: block; margin-top: 6px; word-break: break-all; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; background: #fff; padding: 8px 10px; border-radius: 8px; border: 1px solid #a7f3d0; color: #064e3b; }
    .workspace { display: none; grid-template-columns: 320px 1fr; gap: 20px; align-items: start; }
    .sidebar { padding: 18px; position: sticky; top: 84px; }
    .progress-row { display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; margin-bottom: 8px; }
    .progress-track { height: 8px; background: var(--surface-2); border-radius: 999px; overflow: hidden; margin-bottom: 16px; }
    .progress-fill { height: 100%; background: var(--accent); border-radius: 999px; transition: width .25s ease; }
    .cb-nav-list { display: flex; flex-direction: column; gap: 10px; }
    .cb-group { border: 1px solid var(--border); border-radius: 10px; background: #fcfdff; overflow: hidden; }
    .cb-group-head { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 11px; border: 0; background: var(--surface-2); color: var(--text); font-size: 12px; font-weight: 800; letter-spacing: .01em; cursor: pointer; text-align: left; }
    .cb-group-head:hover { background: #e2e8f0; }
    .cb-group-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cb-group-count { font-size: 11px; font-weight: 700; color: var(--muted); background: #fff; padding: 2px 7px; border-radius: 999px; border: 1px solid var(--border); flex-shrink: 0; }
    .cb-group-items { display: flex; flex-direction: column; gap: 4px; padding: 6px; }
    .cb-nav-item { width: 100%; text-align: left; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 10px; border: 1px solid transparent; background: transparent; border-radius: 8px; cursor: pointer; color: var(--text); transition: all .12s ease; }
    .cb-nav-item:hover { background: var(--surface-2); }
    .cb-nav-item.active { background: #eff6ff; border-color: #bfdbfe; }
    .cb-nav-title { font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 170px; }
    .cb-nav-meta { font-size: 11px; color: var(--muted); margin-top: 2px; }
    .editor { padding: 24px 28px; }
    .editor-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
    .editor h2 { margin: 0 0 8px; font-size: 22px; letter-spacing: -0.02em; }
    .editor-prompt { margin: 0 0 18px; color: var(--muted); font-size: 14px; line-height: 1.55; background: var(--bg); padding: 12px 14px; border-radius: 10px; border: 1px solid var(--border); }
    label.field-label { display: block; font-size: 13px; font-weight: 700; margin: 16px 0 6px; }
    textarea, input[type="url"], input[type="text"], input[type="password"] {
      width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px 14px; font-family: inherit; font-size: 14.5px; line-height: 1.55; color: var(--text); background: #fff; transition: border-color .15s ease, box-shadow .15s ease;
    }
    textarea { min-height: 210px; resize: vertical; }
    textarea:focus, input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px rgba(37, 99, 235, .12); }
    textarea:disabled, input:disabled { background: var(--bg); color: var(--muted); }
    .char-row { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--muted); margin-top: 8px; }
    .char-track { width: 140px; height: 6px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
    .char-bar { height: 100%; border-radius: 999px; transition: width .2s ease; }
    .asset-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 12px; }
    .asset-hint { font-size: 12px; margin-top: 6px; color: var(--muted); }
    .cb-embed-box { display: none; margin-top: 14px; padding: 12px; border: 1px solid #bfdbfe; border-radius: 12px; background: #f8fafc; }
    .cb-embed-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; font-size: 12.5px; font-weight: 700; color: #1e3a8a; }
    .cb-embed-iframe { width: 100%; height: 320px; border: 1px solid var(--border); border-radius: 8px; background: #fff; display: block; }
    .editor-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-top: 22px; padding-top: 16px; border-top: 1px solid var(--border); }
    .auth-gate { max-width: 460px; margin: 56px auto; padding: 28px; text-align: center; display: none; }
    .cb-modal-backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, .55); z-index: 60; display: none; align-items: center; justify-content: center; padding: 20px; }
    .cb-modal { width: 100%; max-width: 780px; max-height: 86vh; display: flex; flex-direction: column; overflow: hidden; }
    .cb-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 20px; border-bottom: 1px solid var(--border); }
    .cb-modal-tabs { display: flex; gap: 8px; padding: 12px 20px 0; }
    .cb-tab-btn { border: 1px solid var(--border); background: var(--surface-2); color: var(--muted); border-radius: 8px; padding: 6px 12px; font-size: 13px; font-weight: 600; cursor: pointer; }
    .cb-tab-btn.active { background: var(--accent); border-color: var(--accent); color: #fff; }
    .cb-modal-body { padding: 16px 20px 20px; overflow-y: auto; }
    .cb-draft-pre { margin: 0; background: #0f172a; color: #e2e8f0; padding: 14px 16px; border-radius: 10px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12.5px; line-height: 1.55; white-space: pre-wrap; word-break: break-word; }
    .cb-draft-rendered { display: none; background: var(--bg); border: 1px solid var(--border); border-radius: 10px; padding: 16px 20px; line-height: 1.6; }
    .cb-draft-rendered h2 { font-size: 19px; margin: 18px 0 6px; border-bottom: 1px solid var(--border); padding-bottom: 4px; }
    .cb-draft-rendered h2:first-child { margin-top: 0; }
    .cb-draft-rendered h3 { font-size: 15.5px; margin: 12px 0 4px; }
    .cb-draft-rendered p { margin: 0 0 10px; color: var(--text); font-size: 14px; }
    @media (max-width: 900px) { .workspace { grid-template-columns: 1fr; } .sidebar { position: static; } .asset-grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <header class="nav">
    <div class="wrap nav-inner">
      <a class="brand" href="/"><span class="brand-mark">CB</span> <span id="cb-brand-name">ClientBrief WP</span></a>
      <div class="nav-links">
        <a href="/privacy">Privacy</a>
        <a href="/">Back to Home</a>
      </div>
    </div>
  </header>

  ${isDemo ? `<div class="demo-bar" id="cb-banner"><div class="wrap demo-bar-inner"><span><strong>Zero-PII Interactive Sandbox:</strong> Browse multi-page sitemap groups, inspect the live Figma &amp; Loom embeds, export Markdown/CSV, preview Draft HTML, and click <strong>Approve &amp; Lock</strong>.</span><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;flex-shrink:0;"><a class="btn btn-primary" style="padding:5px 12px;font-size:12.5px;" href="${escapeHtml(WP_PLAYGROUND_URL)}" target="_blank" rel="noopener noreferrer">Launch in WordPress Playground</a><a class="btn" style="padding:5px 12px;font-size:12.5px;" href="${escapeHtml(PLUGIN_ZIP_URL)}">Get WP Plugin (.zip)</a></div></div></div>` : ''}

  <main class="wrap">
    <div id="cb-auth-gate" class="card auth-gate">
      <h2 style="margin:0 0 8px;">Magic Link Required</h2>
      <p style="margin:0 0 18px;font-size:14px;color:var(--muted);">Open the full invitation link sent by your agency (including <code class="mono">#t=...</code>), or paste your token below.</p>
      <input id="cb-token-input" type="password" placeholder="Paste magic token..." autocomplete="off" />
      <div id="cb-auth-error" style="color:var(--red);font-size:13px;min-height:18px;margin:10px 0;"></div>
      <button id="cb-token-submit" class="btn btn-primary" style="width:100%;" type="button">Unlock Portal</button>
    </div>

    <div class="portal-head">
      <div>
        <span id="cb-status-pill" class="badge badge-blue">Loading...</span>
        <h1 id="cb-portal-title">${isDemo ? escapeHtml(demoData.title) : 'Client Content Portal'}</h1>
        <div class="portal-head-sub">
          <span id="cb-client-name">${isDemo ? 'Prepared for ' + escapeHtml(demoData.client_name) : ''}</span>
          <span id="cb-expiry-text"></span>
        </div>
      </div>
      <div class="portal-actions">
        <button id="cb-preview-html-btn" class="btn" type="button">Preview WP Draft HTML</button>
        <button id="cb-export-csv-btn" class="btn" type="button">Export CSV</button>
        <button id="cb-export-btn" class="btn" type="button">Export Markdown</button>
        <button id="cb-approve-btn" class="btn btn-success" type="button">Approve &amp; Lock Portal</button>
      </div>
    </div>

    <div id="cb-receipt-box" class="receipt">
      <strong>&#10003; Approved &amp; Cryptographically Locked</strong> &mdash; Approved at <span id="cb-receipt-time"></span>. Future edits are blocked unless the agency rotates/reopens the portal.
      <span id="cb-receipt-hash" class="receipt-code"></span>
      ${isDemo ? `<div id="cb-demo-aha-cta" style="margin-top:10px;padding-top:10px;border-top:1px solid #a7f3d0;font-size:13.5px;color:#064e3b;">Use this with real clients &rarr; <a href="${escapeHtml(PLUGIN_ZIP_URL)}" style="font-weight:700;color:#047857;">Download Free Plugin (.zip)</a> &middot; <a href="/go/pro?ref=demo" target="_blank" rel="noopener noreferrer" style="font-weight:700;color:#047857;">Pro $19/mo</a> &middot; <a href="/go/agency?ref=demo" target="_blank" rel="noopener noreferrer" style="font-weight:700;color:#047857;">Agency $49/mo</a></div>` : ''}
    </div>

    <section id="cb-workspace" class="workspace">
      <aside class="card sidebar">
        <div class="progress-row">
          <span>Sitemap Progress</span>
          <span id="cb-progress-text">0 / 0 ready</span>
        </div>
        <div class="progress-track"><div id="cb-progress-fill" class="progress-fill" style="width:0%;"></div></div>
        <div id="cb-nav-list" class="cb-nav-list"></div>
        <p style="margin:16px 0 0;font-size:12px;color:var(--muted);line-height:1.45;">
          No login or cookies. Your agency is the Data Controller; content auto-purges 30 days after expiry. <a href="/privacy">Privacy details</a>.
        </p>
      </aside>

      <article class="card editor">
        <div class="editor-top">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span id="cb-sec-group-badge" class="badge badge-blue">Home</span>
            <span id="cb-sec-badge" class="badge badge-slate">Section</span>
          </div>
          <span id="cb-save-state" style="font-size:12.5px;font-weight:600;color:var(--muted);">Ready</span>
        </div>
        <h2 id="cb-sec-title">Loading section...</h2>
        <p id="cb-sec-prompt" class="editor-prompt"></p>

        <label class="field-label" for="cb-textarea">Approved Website Copy</label>
        <textarea id="cb-textarea" placeholder="Write or paste your final copy here..."></textarea>
        <div class="char-row">
          <span id="cb-char-text">0 / ~300 chars</span>
          <div class="char-track"><div id="cb-char-bar" class="char-bar" style="width:0%;"></div></div>
        </div>

        <div class="asset-grid">
          <div>
            <label class="field-label" for="cb-asset-url">External Asset Link (optional, HTTPS only)</label>
            <input id="cb-asset-url" type="url" placeholder="https://www.figma.com/file/... or https://www.loom.com/share/..." />
          </div>
          <div>
            <label class="field-label" for="cb-asset-label">Asset Label</label>
            <input id="cb-asset-label" type="text" placeholder="e.g. Figma Hero Wireframe" />
          </div>
        </div>
        <div id="cb-asset-hint" class="asset-hint">Paste an HTTPS link (Figma, Loom, Canva, Google Drive, Dropbox, S3). No login required.</div>

        <div id="cb-embed-box" class="cb-embed-box">
          <div class="cb-embed-head">
            <span id="cb-embed-label">Live Inline Preview</span>
            <a id="cb-embed-open" href="#" target="_blank" rel="noopener noreferrer">Open in new tab &rarr;</a>
          </div>
          <div id="cb-embed-frame-wrap"></div>
        </div>

        <div class="editor-foot">
          <span style="font-size:12.5px;color:var(--muted);">Tip: Changes auto-save as you type. Click <strong>Approve &amp; Lock</strong> once all sections are ready.</span>
          <button id="cb-save-btn" class="btn btn-primary" type="button">Save Section</button>
        </div>
      </article>
    </section>
  </main>

  <div id="cb-draft-modal" class="cb-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="cb-draft-modal-title">
    <div class="card cb-modal">
      <div class="cb-modal-head">
        <div>
          <strong id="cb-draft-modal-title" style="font-size:16px;">WordPress Draft HTML Preview (Grouped by Sitemap)</strong>
          <div style="font-size:12.5px;color:var(--muted);">Exact <code class="mono">&lt;h2&gt;</code> / <code class="mono">&lt;h3&gt;</code> / <code class="mono">&lt;p&gt;</code> markup imported with <code class="mono">post_status =&gt; 'draft'</code></div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <button id="cb-draft-copy-btn" class="btn btn-primary" type="button" style="padding:7px 12px;font-size:13px;">Copy Draft HTML</button>
          <button id="cb-draft-close-btn" class="btn" type="button" style="padding:7px 12px;font-size:13px;">Close</button>
        </div>
      </div>
      <div class="cb-modal-tabs">
        <button id="cb-draft-tab-code" class="cb-tab-btn active" type="button">Draft HTML Source</button>
        <button id="cb-draft-tab-preview" class="cb-tab-btn" type="button">Rendered Draft Preview</button>
      </div>
      <div class="cb-modal-body">
        <pre id="cb-draft-html-code" class="cb-draft-pre"></pre>
        <div id="cb-draft-html-rendered" class="cb-draft-rendered"></div>
      </div>
    </div>
  </div>

  <footer class="footer" id="cb-portal-footer">
    <div class="wrap footer-inner" id="cb-portal-footer-inner">
      ${isDemo ? `<div class="viral-pill-row"><a class="viral-pill" href="/?ref=portal-footer">Collected with ClientBrief WP — build your own free client portal &rarr;</a><a class="viral-unlock" href="/go/pro?ref=footer-unlock" target="_blank" rel="noopener noreferrer">Remove branding &rarr; Pro $19/mo</a></div>` : `<div>Client Content Portal &middot; Zero trackers</div>`}
      <div style="display:flex;gap:16px;">
        <a href="/privacy">Privacy Policy</a>
        <a href="/terms">Terms</a>
      </div>
    </div>
  </footer>

  <script>(${portalClientApp.toString()})(${JSON.stringify(clientConfig).replace(/</g, '\\u003c')});</script>
</body>
</html>`;
}

export function renderProgressPage({ portalId }) {
  const clientConfig = { portalId };
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Project Progress Status — ClientBrief WP</title>
  <meta name="robots" content="noindex, nofollow" />
  <style>${SHARED_CSS}
    .auth-gate { max-width: 460px; margin: 56px auto; padding: 28px; text-align: center; display: none; }
    input[type="password"] { width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px 14px; font-family: inherit; font-size: 14.5px; }
    .prog-board { display: none; padding: 28px 0 12px; }
    .prog-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 18px; }
    .prog-head h1 { margin: 8px 0 4px; font-size: clamp(24px, 3vw, 32px); letter-spacing: -0.025em; }
    .prog-meta { color: var(--muted); font-size: 14px; display: flex; flex-wrap: wrap; gap: 12px; }
    .summary-card { padding: 20px 24px; margin-bottom: 18px; }
    .summary-top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 10px; }
    .progress-track { height: 10px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
    .progress-fill { height: 100%; background: var(--accent); border-radius: 999px; transition: width .25s ease; }
    .receipt { display: none; margin-bottom: 18px; padding: 16px 20px; background: var(--green-bg); border: 1px solid #a7f3d0; border-radius: var(--radius); }
    .receipt-code { display: block; margin-top: 6px; word-break: break-all; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; background: #fff; padding: 8px 10px; border-radius: 8px; border: 1px solid #a7f3d0; color: #064e3b; }
    .pg-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
    .pg-card { padding: 18px 20px; }
    .pg-card-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px solid var(--border); }
    .pg-card-head h3 { margin: 0; font-size: 16px; }
    .pg-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; }
    .pg-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 13.5px; color: var(--text); }
    @media (max-width: 820px) { .pg-grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <header class="nav">
    <div class="wrap nav-inner">
      <a class="brand" href="/"><span class="brand-mark">CB</span> <span id="cb-brand-name">ClientBrief WP</span></a>
      <div class="nav-links">
        <span class="badge badge-slate">Read-Only Progress View</span>
        <a href="/privacy">Privacy</a>
      </div>
    </div>
  </header>

  <main class="wrap">
    <div id="cb-progress-auth" class="card auth-gate">
      <h2 style="margin:0 0 8px;">Read-Only Progress Token Required</h2>
      <p style="margin:0 0 18px;font-size:14px;color:var(--muted);">Open your progress share link (including <code class="mono">#r=...</code>), or paste the read-only token below.</p>
      <input id="cb-read-token-input" type="password" placeholder="Paste read-only token..." autocomplete="off" />
      <div id="cb-read-auth-error" style="color:var(--red);font-size:13px;min-height:18px;margin:10px 0;"></div>
      <button id="cb-read-token-submit" class="btn btn-primary" style="width:100%;" type="button">View Progress</button>
    </div>

    <section id="cb-progress-board" class="prog-board">
      <div class="prog-head">
        <div>
          <span id="cb-progress-status" class="badge badge-blue">In Progress</span>
          <h1 id="cb-progress-title">Project Progress</h1>
          <div class="prog-meta">
            <span id="cb-progress-client"></span>
            <span id="cb-progress-expiry"></span>
          </div>
        </div>
      </div>

      <div class="card summary-card">
        <div class="summary-top">
          <strong id="cb-progress-pct" style="font-size:17px;">0% Complete</strong>
          <span id="cb-progress-summary" style="font-size:13.5px;color:var(--muted);">0 ready</span>
        </div>
        <div class="progress-track"><div id="cb-progress-bar-fill" class="progress-fill" style="width:0%;"></div></div>
      </div>

      <div id="cb-progress-receipt" class="receipt">
        <strong>&#10003; Approved &amp; Cryptographically Locked</strong> &mdash; Approved at <span id="cb-progress-receipt-time"></span>.
        <span id="cb-progress-receipt-hash" class="receipt-code"></span>
      </div>

      <div id="cb-progress-groups" class="pg-grid"></div>
    </section>
  </main>

  <footer class="footer" id="cb-portal-footer">
    <div class="wrap footer-inner" id="cb-portal-footer-inner">
      <div>Read-Only Project Status &middot; Zero trackers</div>
      <div style="display:flex;gap:16px;">
        <a href="/privacy">Privacy Policy</a>
        <a href="/terms">Terms</a>
      </div>
    </div>
  </footer>

  <script>(${progressClientApp.toString()})(${JSON.stringify(clientConfig).replace(/</g, '\\u003c')});</script>
</body>
</html>`;
}

function renderLegalShell(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)} — ClientBrief WP</title>
  <style>${SHARED_CSS}
    .doc { max-width: 780px; margin: 36px auto; padding: 34px 38px; line-height: 1.65; }
    .doc h1 { margin-top: 0; font-size: 30px; letter-spacing: -0.025em; }
    .doc h2 { margin-top: 26px; font-size: 19px; }
    .doc p, .doc li { color: #334155; font-size: 15px; }
  </style>
</head>
<body>
  <header class="nav">
    <div class="wrap nav-inner">
      <a class="brand" href="/"><span class="brand-mark">CB</span> ClientBrief WP</a>
      <nav class="nav-links">
        <a href="/demo">Live Demo</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
      </nav>
    </div>
  </header>
  <main class="wrap"><article class="card doc">${bodyHtml}</article></main>
  <footer class="footer">
    <div class="wrap footer-inner">
      <div><strong>ClientBrief WP</strong> &middot; IberiaTools</div>
      <div style="display:flex;gap:16px;"><a href="/">Home</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div>
    </div>
  </footer>
</body>
</html>`;
}

export function renderPrivacyPage() {
  return renderLegalShell(
    'Privacy Policy',
    `<h1>Privacy Policy</h1>
    <p><strong>Effective date:</strong> December 30, 2026 &middot; <strong>Service:</strong> ClientBrief WP (by IberiaTools)</p>
    <h2>1. Roles under GDPR</h2>
    <p>When a WordPress agency creates a portal and invites its client, the <strong>agency is the Data Controller</strong> and <strong>IberiaTools acts solely as the Data Processor</strong> providing temporary structured content storage and sign-off receipts.</p>
    <h2>2. Data We Process</h2>
    <ul>
      <li><strong>WordPress Site Connection:</strong> site URL, hashed API key, selected plan tier, and optional agency brand name/color.</li>
      <li><strong>Portal Content:</strong> portal title, client display name, section copy, optional HTTPS external asset URLs, approval receipt SHA-256 hash, and UTC timestamps.</li>
      <li><strong>Security Logs:</strong> short-lived IP rate-limit counters (auto-purged within 24 hours).</li>
    </ul>
    <p><strong>No cookies, no analytics trackers, no ad networks.</strong> Magic tokens travel via URL fragment (<code class="mono">#t=</code> and <code class="mono">#r=</code>) and <code class="mono">Authorization: Bearer</code> header and are stored strictly as salted SHA-256 hashes.</p>
    <h2>3. Retention &amp; GDPR Art. 17 Erasure</h2>
    <p>Portals automatically purge from Cloudflare D1 <strong>30 days after expiry or approval</strong>. Agencies can permanently delete any portal and its sections immediately inside wp-admin via the one-click <strong>Delete / GDPR Erase</strong> action.</p>
    <h2>4. Email Reminders</h2>
    <p>Reminder emails are dispatched directly by the agency's WordPress site (<code class="mono">wp_mail()</code> / SMTP). ClientBrief WP does not store client email addresses on its servers.</p>
    <h2>5. Contact</h2>
    <p>For privacy requests, open an issue on <a href="${escapeHtml(GITHUB_REPO_URL)}">GitHub</a> or contact the agency that invited you to the portal.</p>`
  );
}

export function renderTermsPage() {
  return renderLegalShell(
    'Terms of Service',
    `<h1>Terms of Service</h1>
    <p><strong>Effective date:</strong> December 30, 2026 &middot; <strong>Service:</strong> ClientBrief WP (by IberiaTools)</p>
    <h2>1. Service Scope</h2>
    <p>ClientBrief WP provides a structured content collection and approval-receipt portal connected to WordPress via the ClientBrief WP plugin. Imported WordPress items are created strictly as <strong>Drafts</strong>; agencies remain responsible for reviewing and publishing content.</p>
    <h2>2. Plans &amp; Billing</h2>
    <p>The Free plan includes 1 active portal. Paid Pro ($19/mo) and Agency ($49/mo) subscriptions are processed by <strong>Polar.sh</strong> acting as Merchant of Record, handling taxes, receipts, and cancellations.</p>
    <h2>3. Acceptable Use</h2>
    <p>You may not use ClientBrief WP to store unlawful content, malware, phishing pages, or sensitive regulated data (e.g., medical records, payment card PANs, government IDs). Rate limits and daily write fuses protect service availability.</p>
    <h2>4. Backups &amp; Liability</h2>
    <p>Because portals automatically purge 30 days after expiry or approval, always import or export approved content into WordPress or Markdown. To the fullest extent permitted by law, the service is provided "as is" without warranties, and liability is capped at fees paid in the preceding 3 months.</p>
    <h2>5. Updates</h2>
    <p>Material changes will be published on this page and in our <a href="${escapeHtml(GITHUB_REPO_URL)}">public repository</a>.</p>`
  );
}

function renderSeoShell({ title, description, bodyHtml, extraCss = '', clientScript = '', lang = 'en', canonicalPath = '', hreflangs = [] }) {
  const baseUrl = 'https://clientbrief-wp.iberiatools.workers.dev';
  const canonicalTag = canonicalPath ? `<link rel="canonical" href="${escapeHtml(baseUrl + canonicalPath)}" />` : '';
  const hreflangTags = hreflangs
    .map(([code, path]) => `<link rel="alternate" hreflang="${escapeHtml(code)}" href="${escapeHtml(baseUrl + path)}" />`)
    .join('\n  ');
  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="google-site-verification" content="w6h7mTYAB1uCbo2Ozti_wL2TNCcVjSQgF3iS84qwPoQ" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  ${canonicalTag}
  ${hreflangTags}
  <style>${SHARED_CSS}
    .seo-hero { padding: 48px 0 28px; max-width: 820px; margin: 0 auto; text-align: center; }
    .seo-hero h1 { font-size: clamp(30px, 4.4vw, 46px); line-height: 1.1; letter-spacing: -0.03em; margin: 14px 0; }
    .seo-hero p { font-size: 17px; line-height: 1.6; color: var(--muted); margin: 0 auto 24px; max-width: 680px; }
    .seo-ctas { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
    .seo-doc { max-width: 920px; margin: 24px auto; padding: 28px 32px; line-height: 1.6; }
    .seo-doc h2 { font-size: 22px; letter-spacing: -0.02em; margin: 28px 0 12px; }
    .seo-doc h2:first-child { margin-top: 0; }
    .seo-doc p, .seo-doc li { color: #334155; font-size: 15px; }
    .comp-wrap { overflow-x: auto; margin: 18px 0; }
    table.comp { width: 100%; border-collapse: collapse; font-size: 14px; }
    table.comp th, table.comp td { text-align: left; padding: 12px 14px; border-bottom: 1px solid var(--border); vertical-align: top; }
    table.comp th { background: var(--surface-2); font-weight: 700; color: var(--text); }
    table.comp tr:last-child td { border-bottom: none; }
    .yes { color: var(--green); font-weight: 700; }
    .no { color: var(--muted); }
    .feat-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; margin: 18px 0; }
    .feat-card { border: 1px solid var(--border); border-radius: 12px; padding: 16px 18px; background: var(--surface); }
    .feat-card h3 { margin: 0 0 6px; font-size: 15.5px; }
    .feat-card p { margin: 0; font-size: 13.5px; color: var(--muted); }
    .cta-box { margin-top: 28px; padding: 24px; border-radius: 14px; background: #eff6ff; border: 1px solid #bfdbfe; text-align: center; }
    .cta-box h3 { margin: 0 0 8px; font-size: 20px; }
    .cta-box p { margin: 0 auto 16px; max-width: 600px; color: #1e3a8a; font-size: 14.5px; }
    @media (max-width: 720px) { .feat-grid { grid-template-columns: 1fr; } .seo-doc { padding: 20px; } }
    ${extraCss}
  </style>
</head>
<body>
  <header class="nav">
    <div class="wrap nav-inner">
      <a class="brand" href="/"><span class="brand-mark">CB</span> ClientBrief WP</a>
      <nav class="nav-links">
        <a class="hide-sm" href="/content-snare-alternative">vs Content Snare</a>
        <a class="hide-sm" href="/wordpress-client-onboarding-checklist">Checklist</a>
        <a class="hide-sm" href="/#pricing">Pricing</a>
        <a href="/demo">Live Demo</a>
        <a class="btn btn-primary" href="/demo">Try Sandbox &rarr;</a>
      </nav>
    </div>
  </header>
  <main class="wrap">${bodyHtml}</main>
  <footer class="footer">
    <div class="wrap footer-inner">
      <div><strong>ClientBrief WP</strong> &middot; Built by IberiaTools &middot; Zero trackers, zero ads.</div>
      <div style="display:flex;flex-wrap:wrap;gap:16px;">
        <a href="/">Home</a>
        <a href="/demo">Live Demo</a>
        <a href="/content-snare-alternative">Content Snare Alternative</a>
        <a href="/es/alternativa-content-snare">ES</a>
        <a href="/pt/alternativa-content-snare">PT-BR</a>
        <a href="/wordpress-client-onboarding-checklist">Onboarding Checklist</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <a href="${escapeHtml(GITHUB_REPO_URL)}">GitHub</a>
      </div>
    </div>
  </footer>
  ${clientScript ? `<script>${clientScript}</script>` : ''}
</body>
</html>`;
}

const CS_HREFLANGS = [
  ['en', '/content-snare-alternative'],
  ['es', '/es/alternativa-content-snare'],
  ['pt-BR', '/pt/alternativa-content-snare'],
  ['x-default', '/content-snare-alternative'],
];

export function renderContentSnareAltPage() {
  return renderSeoShell({
    lang: 'en',
    canonicalPath: '/content-snare-alternative',
    hreflangs: CS_HREFLANGS,
    title: 'Content Snare Alternative for WordPress Agencies ($19/mo White-Label) — ClientBrief WP',
    description:
      'Compare Content Snare ($42/mo Basic, $85/mo Plus for custom branding) vs ClientBrief WP ($0 Free, $19/mo Pro white-label, $49/mo Agency). Zero-login magic links, Figma/Loom/Canva embeds, and strict Draft-only WordPress import.',
    bodyHtml: `
      <section class="seo-hero">
        <span class="badge badge-blue">WordPress Agency Comparison &middot; 2027 Pricing</span>
        <h1>A lighter, white-label Content Snare alternative built for WordPress.</h1>
        <p>Why pay <strong>$85/mo</strong> just to put your own studio name on a client content form? ClientBrief WP gives WordPress agencies zero-login magic links, multi-page sitemap trees, and strict <strong>Draft-only</strong> WordPress imports starting at <strong>$0/mo</strong> &mdash; with full white-label at <strong>$19/mo</strong>.</p>
        <div class="seo-ctas">
          <a class="btn btn-primary" href="/demo">Try Interactive Demo (No Signup)</a>
          <a class="btn btn-success" href="${escapeHtml(WP_PLAYGROUND_URL)}" target="_blank" rel="noopener noreferrer">Launch in WordPress Playground</a>
          <a class="btn" href="/go/pro?ref=vs-cs" target="_blank" rel="noopener noreferrer">Start Pro &mdash; $19/mo</a>
          <a class="btn" href="/go/agency?ref=vs-cs" target="_blank" rel="noopener noreferrer">Start Agency &mdash; $49/mo</a>
        </div>
      </section>

      <section class="card seo-doc">
        <h2>Side-by-Side Pricing &amp; Feature Comparison</h2>
        <p style="font-size:13.5px;color:var(--muted);margin-top:0;">Comparison based on publicly listed Content Snare monthly pricing ($42/mo Basic, $85/mo Plus; annual discounts lower both plans). ClientBrief WP bills monthly via Polar.sh Merchant of Record.</p>
        <div class="comp-wrap">
          <table class="comp">
            <thead>
              <tr>
                <th>Feature</th>
                <th>Content Snare Basic ($42/mo)</th>
                <th>Content Snare Plus ($85/mo)</th>
                <th>ClientBrief WP Free ($0/mo)</th>
                <th>ClientBrief WP Pro ($19/mo)</th>
                <th>ClientBrief WP Agency ($49/mo)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Monthly price</strong></td>
                <td>$42/mo</td>
                <td>$85/mo</td>
                <td class="yes">$0/mo</td>
                <td class="yes">$19/mo (78% less than Plus)</td>
                <td class="yes">$49/mo (42% less than Plus)</td>
              </tr>
              <tr>
                <td><strong>White-label / remove branding</strong></td>
                <td class="no">No</td>
                <td class="yes">Yes</td>
                <td class="no">Footer link</td>
                <td class="yes">Yes (custom name &amp; color)</td>
                <td class="yes">Yes (5 WordPress sites)</td>
              </tr>
              <tr>
                <td><strong>Zero-login client magic link</strong></td>
                <td class="yes">Yes</td>
                <td class="yes">Yes</td>
                <td class="yes">Yes (<code class="mono">#t=</code> fragment)</td>
                <td class="yes">Yes (<code class="mono">#t=</code> fragment)</td>
                <td class="yes">Yes (<code class="mono">#t=</code> fragment)</td>
              </tr>
              <tr>
                <td><strong>Multi-page sitemap tree</strong></td>
                <td class="yes">Yes</td>
                <td class="yes">Yes</td>
                <td class="yes">Yes (collapsible groups)</td>
                <td class="yes">Yes (collapsible groups)</td>
                <td class="yes">Yes (collapsible groups)</td>
              </tr>
              <tr>
                <td><strong>Figma, Loom &amp; Canva embeds</strong></td>
                <td class="no">Links / uploads</td>
                <td class="no">Links / uploads</td>
                <td class="yes">Yes (sandboxed HTTPS)</td>
                <td class="yes">Yes (sandboxed HTTPS)</td>
                <td class="yes">Yes (sandboxed HTTPS)</td>
              </tr>
              <tr>
                <td><strong>Read-only progress link</strong></td>
                <td class="no">Dashboard only</td>
                <td class="no">Dashboard only</td>
                <td class="yes">Yes (<code class="mono">/s/:id#r=...</code>)</td>
                <td class="yes">Yes (<code class="mono">/s/:id#r=...</code>)</td>
                <td class="yes">Yes (<code class="mono">/s/:id#r=...</code>)</td>
              </tr>
              <tr>
                <td><strong>Strict Draft-only WP import</strong></td>
                <td class="no">Manual / Zapier</td>
                <td class="no">Manual / Zapier</td>
                <td class="yes">Native (<code class="mono">post_status='draft'</code>)</td>
                <td class="yes">Native (<code class="mono">post_status='draft'</code>)</td>
                <td class="yes">Native (<code class="mono">post_status='draft'</code>)</td>
              </tr>
              <tr>
                <td><strong>Open-source plugin (GPLv2+)</strong></td>
                <td class="no">Proprietary</td>
                <td class="no">Proprietary</td>
                <td class="yes">Yes (GitHub)</td>
                <td class="yes">Yes (GitHub)</td>
                <td class="yes">Yes (GitHub)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>Why WordPress Agencies Switch to ClientBrief WP</h2>
        <div class="feat-grid">
          <div class="feat-card">
            <h3>1. Zero Client Passwords, Zero Server Logs</h3>
            <p>Magic tokens live inside the URL <code class="mono">#t=</code> fragment so secrets never hit HTTP access logs or referrer headers. Verified with salted SHA-256 hashes in constant time.</p>
          </div>
          <div class="feat-card">
            <h3>2. Multi-Page Sitemap + 5 Ready Presets</h3>
            <p>Start in 10 seconds with <strong>Agency Launch</strong>, <strong>WooCommerce Store</strong>, <strong>Local Clinic</strong>, <strong>SaaS Marketing</strong>, or our <strong>Content Snare Switcher</strong> preset.</p>
          </div>
          <div class="feat-card">
            <h3>3. Read-Only Stakeholder Progress URL</h3>
            <p>Send project managers or founders <code class="mono">/s/:id#r=&lt;token&gt;</code> to track completion percentage and SHA-256 sign-off status with zero edit access.</p>
          </div>
          <div class="feat-card">
            <h3>4. Safe Embeds &amp; Direct WP Draft Import</h3>
            <p>Clients preview Figma, Loom, and Canva deliverables inline. When approved, pull content into WordPress as single or grouped <strong>Drafts</strong> &mdash; never overwriting live pages.</p>
          </div>
        </div>

        <h2>When Content Snare Is Still the Better Fit</h2>
        <p>Honest take: if you need heavy non-WordPress accounting/tax questionnaires, built-in client file storage uploads (e.g., 500MB video/raw photo batches), or deep Zapier/CRM automation today, Content Snare is a mature platform worth its price. If you build WordPress sites and want fast, white-label copy &amp; link collection with native Draft import at a fraction of the cost, ClientBrief WP fits right into your stack.</p>

        <div class="cta-box">
          <h3>Test the full portal in 15 seconds &mdash; no email required</h3>
          <p>Click through a real multi-page agency brief in the live sandbox, spin up the plugin in WordPress Playground, or unlock white-label portals today.</p>
          <div class="seo-ctas">
            <a class="btn btn-primary" href="/demo">Try Interactive Demo</a>
            <a class="btn btn-success" href="${escapeHtml(WP_PLAYGROUND_URL)}" target="_blank" rel="noopener noreferrer">Launch WP Playground</a>
            <a class="btn" href="/go/pro?ref=vs-cs" target="_blank" rel="noopener noreferrer">Start Pro ($19/mo)</a>
            <a class="btn" href="/go/agency?ref=vs-cs" target="_blank" rel="noopener noreferrer">Start Agency ($49/mo)</a>
          </div>
        </div>
      </section>
    `,
  });
}

function onboardingChecklistClientApp() {
  const btn = document.getElementById('cb-copy-md-btn');
  const status = document.getElementById('cb-copy-md-status');
  const pre = document.getElementById('cb-checklist-md');
  if (!btn || !pre) return;
  btn.addEventListener('click', function () {
    const text = pre.textContent || '';
    const done = function () {
      if (status) status.textContent = 'Copied Markdown checklist to clipboard.';
      btn.textContent = 'Copied!';
      setTimeout(function () {
        btn.textContent = 'Copy Markdown Checklist';
      }, 2200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        if (status) status.textContent = 'Select and copy the Markdown block below.';
      });
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        done();
      } catch (_err) {
        if (status) status.textContent = 'Select and copy the Markdown block below.';
      }
      document.body.removeChild(ta);
    }
  });
}

const ONBOARDING_CHECKLIST_MD = `# WordPress Client Onboarding & Content Collection Checklist

## 1. Homepage
- [ ] Primary headline (6–10 words: who you help + core outcome)
- [ ] Subheadline (1–2 sentences explaining your offer)
- [ ] Primary CTA button label & target URL (e.g., Book a Call)
- [ ] Top 3 benefits or differentiators
- [ ] Hero visual or Figma/Canva link

## 2. Services
- [ ] List of 3–6 core services or packages
- [ ] 1-paragraph description per service
- [ ] Starting prices or "Contact for quote" rules
- [ ] Typical timeline / deliverable summary
- [ ] Optional Loom walkthrough explaining complex offers

## 3. About & Proof
- [ ] Founder / team story (150–250 words)
- [ ] Team member names, roles & headshot links
- [ ] 3 client testimonials (with permission + name/role/company)
- [ ] Client logos, certifications, or case-study metrics
- [ ] 4–6 frequently asked questions (FAQ) & answers

## 4. Legal & Footer
- [ ] Registered business name, contact email & phone number
- [ ] Physical / postal address (if required for footer/invoicing)
- [ ] Social profile URLs (LinkedIn, Instagram, YouTube, X)
- [ ] Privacy Policy, Terms & Cookie/Refund Policy details
- [ ] Opening hours or service area

## 5. Brand Assets, Figma & Loom
- [ ] Primary & alternate logo links (PNG/WebP/Figma frame)
- [ ] Brand hex colors & approved font names
- [ ] Figma wireframe or design review link
- [ ] Loom video walkthrough link (feedback / brand tone)
- [ ] Canva brand kit or social banner templates`;

export function renderOnboardingChecklistPage() {
  return renderSeoShell({
    title: 'WordPress Client Onboarding & Content Collection Checklist — ClientBrief WP',
    description:
      'Copy-ready 5-group WordPress client onboarding and content intake checklist covering Homepage, Services, About & Proof, Legal & Footer, and Brand Assets (Figma, Loom, Canva).',
    extraCss: `
      .chk-group { border: 1px solid var(--border); border-radius: 12px; padding: 16px 20px; margin-bottom: 14px; background: var(--surface); }
      .chk-group h3 { margin: 0 0 8px; font-size: 16px; display: flex; align-items: center; gap: 8px; }
      .chk-group ul { margin: 0; padding-left: 20px; }
      .chk-group li { padding: 3px 0; font-size: 14.5px; color: #334155; }
      pre.md-box { background: #0f172a; color: #e2e8f0; border-radius: 12px; padding: 16px 18px; overflow-x: auto; font-size: 12.5px; line-height: 1.55; margin: 12px 0 0; }
      .copy-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 10px; }
    `,
    bodyHtml: `
      <section class="seo-hero">
        <span class="badge badge-green">Free Agency Template &middot; Copy-Ready Markdown</span>
        <h1>WordPress Client Onboarding &amp; Content Collection Checklist</h1>
        <p>Stop rebuilding your client intake doc for every project. Use this 5-group checklist to gather website copy, proof, legal details, and Figma/Loom/Canva links before you touch WordPress layout.</p>
        <div class="seo-ctas">
          <button type="button" id="cb-copy-md-btn" class="btn btn-primary">Copy Markdown Checklist</button>
          <a class="btn" href="/demo">Turn This Into a Live Client Portal &rarr;</a>
          <a class="btn" href="/content-snare-alternative">Compare vs Content Snare</a>
        </div>
        <div id="cb-copy-md-status" style="font-size:13px;color:var(--green);font-weight:600;margin-top:10px;min-height:18px;"></div>
      </section>

      <section class="card seo-doc">
        <h2>The 5 Intake Groups Every WordPress Launch Needs</h2>

        <div class="chk-group">
          <h3><span class="badge badge-blue">1</span> Homepage</h3>
          <ul>
            <li>Primary headline (6&ndash;10 words: who you help + core outcome)</li>
            <li>Subheadline (1&ndash;2 sentences explaining your offer)</li>
            <li>Primary CTA button label &amp; destination URL</li>
            <li>Top 3 benefits or differentiators</li>
            <li>Hero visual or Figma/Canva link</li>
          </ul>
        </div>

        <div class="chk-group">
          <h3><span class="badge badge-blue">2</span> Services</h3>
          <ul>
            <li>List of 3&ndash;6 core services or packages</li>
            <li>1-paragraph description per service</li>
            <li>Starting prices or &ldquo;Contact for quote&rdquo; guidance</li>
            <li>Typical timeline / deliverable summary</li>
            <li>Optional Loom walkthrough explaining complex offers</li>
          </ul>
        </div>

        <div class="chk-group">
          <h3><span class="badge badge-blue">3</span> About &amp; Proof</h3>
          <ul>
            <li>Founder / studio story (150&ndash;250 words)</li>
            <li>Team names, roles &amp; headshot links</li>
            <li>3 client testimonials (approved with attribution)</li>
            <li>Client logos, certifications, or case-study numbers</li>
            <li>4&ndash;6 frequently asked questions (FAQ) &amp; answers</li>
          </ul>
        </div>

        <div class="chk-group">
          <h3><span class="badge badge-blue">4</span> Legal &amp; Footer</h3>
          <ul>
            <li>Registered business name, contact email &amp; phone number</li>
            <li>Physical / postal address (where legally required)</li>
            <li>Social profile URLs (LinkedIn, Instagram, YouTube, X)</li>
            <li>Privacy Policy, Terms &amp; Cookie/Refund Policy text</li>
            <li>Opening hours or service area</li>
          </ul>
        </div>

        <div class="chk-group">
          <h3><span class="badge badge-blue">5</span> Brand Assets, Figma &amp; Loom</h3>
          <ul>
            <li>Primary &amp; alternate logo links (PNG, WebP, or Figma frame)</li>
            <li>Brand hex colors &amp; approved font names</li>
            <li>Figma wireframe or design review link</li>
            <li>Loom walkthrough link for feedback or brand tone</li>
            <li>Canva brand kit or banner template links</li>
          </ul>
        </div>

        <h2>Raw Markdown Template</h2>
        <p style="margin-top:0;font-size:14px;color:var(--muted);">Paste straight into Notion, Linear, GitHub, or your project intake email.</p>
        <pre id="cb-checklist-md" class="md-box">${escapeHtml(ONBOARDING_CHECKLIST_MD)}</pre>

        <div class="cta-box">
          <h3>Tired of chasing this checklist over 14 email replies?</h3>
          <p>ClientBrief WP turns these exact groups into a zero-login magic-link client portal with live Figma/Loom/Canva embeds, read-only progress links, and strict Draft-only WordPress imports.</p>
          <div class="seo-ctas">
            <a class="btn btn-primary" href="/demo">Open Interactive Demo</a>
            <a class="btn" href="/content-snare-alternative">See Content Snare Comparison</a>
            <a class="btn" href="/go/pro?ref=checklist" target="_blank" rel="noopener noreferrer">Unlock White-Label Pro ($19/mo)</a>
          </div>
        </div>
      </section>
    `,
    clientScript: `(${onboardingChecklistClientApp.toString()})();`,
  });
}

export function renderContentSnareAltEsPage() {
  return renderSeoShell({
    lang: 'es',
    canonicalPath: '/es/alternativa-content-snare',
    hreflangs: CS_HREFLANGS,
    title: 'Alternativa a Content Snare para Agencias WordPress ($19/mes Marca Blanca) — ClientBrief WP',
    description:
      'Compara Content Snare ($42/mes Basic, $85/mes Plus) frente a ClientBrief WP ($0 Gratis, $19/mes Pro marca blanca, $49/mes Agency). Instalación directa vía .zip o Composer sin esperar a WordPress.org, enlaces mágicos sin login e importación estricta como Borrador.',
    bodyHtml: `
      <section class="seo-hero">
        <span class="badge badge-blue">Portal de Clientes WordPress &middot; Instalaci&oacute;n Directa ZIP / Composer</span>
        <h1>La alternativa a Content Snare con marca blanca desde $19/mes para agencias WordPress</h1>
        <p>Deja de perseguir textos de clientes por correo y WhatsApp sin pagar <strong>$85/mes</strong> solo para quitar la marca de terceros. Env&iacute;a un enlace m&aacute;gico sin contrase&ntilde;as, incrusta prototipos de <strong>Figma, Loom y Canva</strong>, e importa todo en WordPress estrictamente como <strong>Borradores</strong> (<code>post_status =&gt; 'draft'</code>).</p>
        <div class="seo-ctas">
          <a class="btn btn-primary" href="/demo">Probar /demo Interactivo (Sin Registro)</a>
          <a class="btn btn-success" href="${escapeHtml(WP_PLAYGROUND_URL)}" target="_blank" rel="noopener noreferrer">Abrir en WordPress Playground</a>
          <a class="btn" href="${escapeHtml(PLUGIN_ZIP_URL)}">Descargar Plugin (.zip v0.2.0)</a>
          <a class="btn" href="/go/pro?ref=es_cs" target="_blank" rel="noopener noreferrer">Plan Pro &mdash; $19/mes</a>
          <a class="btn" href="/go/agency?ref=es_cs" target="_blank" rel="noopener noreferrer">Plan Agency &mdash; $49/mes</a>
        </div>
      </section>

      <section class="card seo-doc">
        <h2>Instalaci&oacute;n inmediata sin esperas en WordPress.org (.zip o Composer)</h2>
        <p>¿Tu agencia usa Bedrock, Roots, WP-CLI o despliegues por Git? Instala ClientBrief WP directamente hoy mismo mediante archivo <code>.zip</code> oficial de GitHub Releases o paquete Composer GPL-2.0-or-later, sin depender de colas de revisi&oacute;n externas:</p>
        <pre style="background:#0f172a;color:#e2e8f0;padding:14px 16px;border-radius:10px;overflow-x:auto;font-size:13px;">composer require iberiatools/clientbrief-wp
# O descarga directa del plugin listo para subir en wp-admin &rarr; Plugins &rarr; A&ntilde;adir nuevo:
# ${escapeHtml(PLUGIN_ZIP_URL)}</pre>

        <h2>Comparativa de precios y capacidades (2027)</h2>
        <p style="font-size:13.5px;color:var(--muted);margin-top:0;">Precios p&uacute;blicos mensuales de referencia: Content Snare Basic $42/mes ($35 anual) sin marca blanca; Plus $85/mes ($71 anual); Clustdoc desde 190 &euro;/mes; Client-Portal.io $199/a&ntilde;o. ClientBrief WP factura v&iacute;a Polar.sh Merchant of Record.</p>
        <div class="comp-wrap">
          <table class="comp">
            <thead>
              <tr>
                <th>Funci&oacute;n</th>
                <th>Content Snare Basic ($42/mes)</th>
                <th>Content Snare Plus ($85/mes)</th>
                <th>ClientBrief WP Free ($0/mes)</th>
                <th>ClientBrief WP Pro ($19/mes)</th>
                <th>ClientBrief WP Agency ($49/mes)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Precio mensual</strong></td>
                <td>$42/mes</td>
                <td>$85/mes</td>
                <td class="yes">$0/mes (1 portal)</td>
                <td class="yes">$19/mes (5 portales)</td>
                <td class="yes">$49/mes (5 sitios, 25 portales)</td>
              </tr>
              <tr>
                <td><strong>Marca blanca propia</strong></td>
                <td class="no">No incluida</td>
                <td class="yes">S&iacute;</td>
                <td class="no">Pie de p&aacute;gina discreto</td>
                <td class="yes">S&iacute; (nombre y color propios)</td>
                <td class="yes">S&iacute; (white-label completo)</td>
              </tr>
              <tr>
                <td><strong>Acceso cliente sin registro</strong></td>
                <td class="yes">S&iacute;</td>
                <td class="yes">S&iacute;</td>
                <td class="yes">S&iacute; (fragmento <code class="mono">#t=</code>)</td>
                <td class="yes">S&iacute; (fragmento <code class="mono">#t=</code>)</td>
                <td class="yes">S&iacute; (fragmento <code class="mono">#t=</code>)</td>
              </tr>
              <tr>
                <td><strong>Previsualizaci&oacute;n Figma / Loom / Canva</strong></td>
                <td class="no">Solo enlaces/subidas</td>
                <td class="no">Solo enlaces/subidas</td>
                <td class="yes">S&iacute; (embed HTTPS seguro)</td>
                <td class="yes">S&iacute; (embed HTTPS seguro)</td>
                <td class="yes">S&iacute; (embed HTTPS seguro)</td>
              </tr>
              <tr>
                <td><strong>Enlace de progreso solo lectura</strong></td>
                <td class="no">Solo panel interno</td>
                <td class="no">Solo panel interno</td>
                <td class="yes">S&iacute; (<code class="mono">/s/:id#r=...</code>)</td>
                <td class="yes">S&iacute; (<code class="mono">/s/:id#r=...</code>)</td>
                <td class="yes">S&iacute; (<code class="mono">/s/:id#r=...</code>)</td>
              </tr>
              <tr>
                <td><strong>Importaci&oacute;n WordPress en Borrador</strong></td>
                <td class="no">Manual / Zapier</td>
                <td class="no">Manual / Zapier</td>
                <td class="yes">Nativa (<code class="mono">post_status='draft'</code>)</td>
                <td class="yes">Nativa (<code class="mono">post_status='draft'</code>)</td>
                <td class="yes">Nativa (<code class="mono">post_status='draft'</code>)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>Dise&ntilde;ado para la seguridad y velocidad de agencias WordPress</h2>
        <div class="feat-grid">
          <div class="feat-card">
            <h3>1. Secretos en fragmento <code>#t=</code> y recibo SHA-256</h3>
            <p>El token nunca viaja en query strings ni registros HTTP. Al aprobar, <strong>Approve &amp; Lock</strong> genera un hash SHA-256 inmutable (<code class="mono">HTTP 409</code> ante cambios posteriores).</p>
          </div>
          <div class="feat-card">
            <h3>2. Sitemap multi-p&aacute;gina + 5 plantillas listas</h3>
            <p>Organiza Inicio, Servicios, Sobre nosotros, Legal y Marca. Importa todo junto o en <strong>p&aacute;ginas borrador separadas por grupo</strong> directamente en wp-admin.</p>
          </div>
          <div class="feat-card">
            <h3>3. Recordatorios con tu propio <code>wp_mail()</code> / SMTP</h3>
            <p>Los correos de cliente no se almacenan en nuestros servidores. Tus avisos salen desde tu propio WordPress con control anti-spam y purga autom&aacute;tica a los 30 d&iacute;as (GDPR Art. 17).</p>
          </div>
          <div class="feat-card">
            <h3>4. Vista ejecutiva de avance para PMs</h3>
            <p>Comparte <code class="mono">/s/:id#r=&lt;token&gt;</code> con directores o clientes internos para consultar porcentaje por secci&oacute;n sin exponer permisos de edici&oacute;n.</p>
          </div>
        </div>

        <div class="cta-box">
          <h3>Prueba el portal completo en 15 segundos desde tu navegador</h3>
          <p>Explora un proyecto real en el sandbox interactivo, abre wp-admin en WordPress Playground o activa tu plan Pro/Agency hoy mismo.</p>
          <div class="seo-ctas">
            <a class="btn btn-primary" href="/demo">Abrir /demo Interactivo</a>
            <a class="btn btn-success" href="${escapeHtml(WP_PLAYGROUND_URL)}" target="_blank" rel="noopener noreferrer">WordPress Playground</a>
            <a class="btn" href="${escapeHtml(PLUGIN_ZIP_URL)}">Descargar .zip (v0.2.0)</a>
            <a class="btn" href="/go/pro?ref=es_cs" target="_blank" rel="noopener noreferrer">Pro ($19/mes)</a>
            <a class="btn" href="/go/agency?ref=es_cs" target="_blank" rel="noopener noreferrer">Agency ($49/mes)</a>
          </div>
        </div>
      </section>
    `,
  });
}

export function renderContentSnareAltPtPage() {
  return renderSeoShell({
    lang: 'pt-BR',
    canonicalPath: '/pt/alternativa-content-snare',
    hreflangs: CS_HREFLANGS,
    title: 'Alternativa ao Content Snare para Ag\u00eancias WordPress ($19/m\u00eas White-Label) \u2014 ClientBrief WP',
    description:
      'Compare Content Snare ($42/m\u00eas Basic, $85/m\u00eas Plus) vs ClientBrief WP ($0 Gr\u00e1tis, $19/m\u00eas Pro white-label, $49/m\u00eas Agency). Instala\u00e7\u00e3o direta via .zip ou Composer sem fila no WordPress.org, links m\u00e1gicos sem login e importa\u00e7\u00e3o estrita como Rascunho.',
    bodyHtml: `
      <section class="seo-hero">
        <span class="badge badge-blue">Portal de Clientes WordPress &middot; Instala&ccedil;&atilde;o Direta ZIP / Composer</span>
        <h1>Alternativa ao Content Snare com marca pr&oacute;pria por $19/m&ecirc;s para ag&ecirc;ncias WordPress</h1>
        <p>Pare de cobrar textos de clientes por e-mail, Google Docs e WhatsApp sem pagar <strong>$85/m&ecirc;s</strong> s&oacute; para usar sua pr&oacute;pria marca. Envie um link m&aacute;gico sem senha, incorpore previews de <strong>Figma, Loom e Canva</strong> e importe o conte&uacute;do aprovado no WordPress estritamente como <strong>Rascunho</strong> (<code>post_status =&gt; 'draft'</code>).</p>
        <div class="seo-ctas">
          <a class="btn btn-primary" href="/demo">Testar /demo Interativo (Sem Cadastro)</a>
          <a class="btn btn-success" href="${escapeHtml(WP_PLAYGROUND_URL)}" target="_blank" rel="noopener noreferrer">Abrir no WordPress Playground</a>
          <a class="btn" href="${escapeHtml(PLUGIN_ZIP_URL)}">Baixar Plugin (.zip v0.2.0)</a>
          <a class="btn" href="/go/pro?ref=pt_cs" target="_blank" rel="noopener noreferrer">Plano Pro &mdash; $19/m&ecirc;s</a>
          <a class="btn" href="/go/agency?ref=pt_cs" target="_blank" rel="noopener noreferrer">Plano Agency &mdash; $49/m&ecirc;s</a>
        </div>
      </section>

      <section class="card seo-doc">
        <h2>Instala&ccedil;&atilde;o direta via .zip ou Composer &mdash; zero espera no WordPress.org</h2>
        <p>N&atilde;o espere meses por filas de revis&atilde;o de diret&oacute;rios para modernizar seu onboarding. Instale o ClientBrief WP agora via pacote oficial <code>.zip</code> no GitHub Releases ou direto pelo Composer (GPL-2.0-or-later) em projetos Bedrock/WP-CLI:</p>
        <pre style="background:#0f172a;color:#e2e8f0;padding:14px 16px;border-radius:10px;overflow-x:auto;font-size:13px;">composer require iberiatools/clientbrief-wp
# Ou baixe o .zip pronto para subir em wp-admin &rarr; Plugins &rarr; Adicionar novo:
# ${escapeHtml(PLUGIN_ZIP_URL)}</pre>

        <h2>Comparativo de pre&ccedil;os e recursos (2027)</h2>
        <p style="font-size:13.5px;color:var(--muted);margin-top:0;">Refer&ecirc;ncias p&uacute;blicas mensais: Content Snare Basic $42/m&ecirc;s ($35 anual) sem marca pr&oacute;pria; Plus $85/m&ecirc;s ($71 anual); Clustdoc a partir de &euro;190/m&ecirc;s; Client-Portal.io $199/ano. Assinaturas ClientBrief WP processadas em USD via cart&atilde;o internacional na Polar.sh (Merchant of Record).</p>
        <div class="comp-wrap">
          <table class="comp">
            <thead>
              <tr>
                <th>Recurso</th>
                <th>Content Snare Basic ($42/m&ecirc;s)</th>
                <th>Content Snare Plus ($85/m&ecirc;s)</th>
                <th>ClientBrief WP Free ($0/m&ecirc;s)</th>
                <th>ClientBrief WP Pro ($19/m&ecirc;s)</th>
                <th>ClientBrief WP Agency ($49/m&ecirc;s)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Pre&ccedil;o mensal</strong></td>
                <td>$42/m&ecirc;s</td>
                <td>$85/m&ecirc;s</td>
                <td class="yes">$0/m&ecirc;s (1 portal)</td>
                <td class="yes">$19/m&ecirc;s (5 portais)</td>
                <td class="yes">$49/m&ecirc;s (5 sites, 25 portais)</td>
              </tr>
              <tr>
                <td><strong>White-label / marca pr&oacute;pria</strong></td>
                <td class="no">N&atilde;o incluso</td>
                <td class="yes">Sim</td>
                <td class="no">Selo discreto no rodap&eacute;</td>
                <td class="yes">Sim (nome e cor da ag&ecirc;ncia)</td>
                <td class="yes">Sim (white-label total)</td>
              </tr>
              <tr>
                <td><strong>Cliente edita sem login/senha</strong></td>
                <td class="yes">Sim</td>
                <td class="yes">Sim</td>
                <td class="yes">Sim (fragmento <code class="mono">#t=</code>)</td>
                <td class="yes">Sim (fragmento <code class="mono">#t=</code>)</td>
                <td class="yes">Sim (fragmento <code class="mono">#t=</code>)</td>
              </tr>
              <tr>
                <td><strong>Embeds Figma, Loom e Canva</strong></td>
                <td class="no">Apenas links/anexos</td>
                <td class="no">Apenas links/anexos</td>
                <td class="yes">Sim (iframe HTTPS seguro)</td>
                <td class="yes">Sim (iframe HTTPS seguro)</td>
                <td class="yes">Sim (iframe HTTPS seguro)</td>
              </tr>
              <tr>
                <td><strong>Link de progresso somente leitura</strong></td>
                <td class="no">Painel interno</td>
                <td class="no">Painel interno</td>
                <td class="yes">Sim (<code class="mono">/s/:id#r=...</code>)</td>
                <td class="yes">Sim (<code class="mono">/s/:id#r=...</code>)</td>
                <td class="yes">Sim (<code class="mono">/s/:id#r=...</code>)</td>
              </tr>
              <tr>
                <td><strong>Importa&ccedil;&atilde;o WordPress em Rascunho</strong></td>
                <td class="no">Manual / Zapier</td>
                <td class="no">Manual / Zapier</td>
                <td class="yes">Nativa (<code class="mono">post_status='draft'</code>)</td>
                <td class="yes">Nativa (<code class="mono">post_status='draft'</code>)</td>
                <td class="yes">Nativa (<code class="mono">post_status='draft'</code>)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>Arquitetura pensada para ag&ecirc;ncias WordPress modernas</h2>
        <div class="feat-grid">
          <div class="feat-card">
            <h3>1. Tokens no fragmento <code>#t=</code> + recibo SHA-256</h3>
            <p>O segredo n&atilde;o aparece em logs de servidor nem URLs de refer&ecirc;ncia. Ao clicar em <strong>Approve &amp; Lock</strong>, um hash SHA-256 trava novas edi&ccedil;&otilde;es (<code class="mono">HTTP 409</code>).</p>
          </div>
          <div class="feat-card">
            <h3>2. Sitemap multi-p&aacute;gina + 5 presets prontos</h3>
            <p>Organize Home, Sobre, Servi&ccedil;os, Legal e Marca. Importe em uma p&aacute;gina ou crie <strong>Rascunhos separados por grupo de sitemap</strong> no wp-admin.</p>
          </div>
          <div class="feat-card">
            <h3>3. Lembretes via seu pr&oacute;prio <code>wp_mail()</code> / SMTP</h3>
            <p>Nenhum e-mail de cliente fica salvo no nosso servidor. Lembretes saem pelo seu pr&oacute;prio WordPress, com purga autom&aacute;tica em 30 dias (LGPD / GDPR).</p>
          </div>
          <div class="feat-card">
            <h3>4. Link somente leitura para gestores</h3>
            <p>Envie <code class="mono">/s/:id#r=&lt;token&gt;</code> para PMs ou s&oacute;cios acompanharem o progresso por p&aacute;gina sem risco de altera&ccedil;&otilde;es acidentais.</p>
          </div>
        </div>

        <div class="cta-box">
          <h3>Teste o portal completo em 15 segundos &mdash; sem criar conta</h3>
          <p>Navegue por um projeto real no sandbox, teste o plugin no WordPress Playground ou comece com o plano Pro/Agency hoje mesmo.</p>
          <div class="seo-ctas">
            <a class="btn btn-primary" href="/demo">Abrir /demo Interativo</a>
            <a class="btn btn-success" href="${escapeHtml(WP_PLAYGROUND_URL)}" target="_blank" rel="noopener noreferrer">WordPress Playground</a>
            <a class="btn" href="${escapeHtml(PLUGIN_ZIP_URL)}">Baixar .zip (v0.2.0)</a>
            <a class="btn" href="/go/pro?ref=pt_cs" target="_blank" rel="noopener noreferrer">Pro ($19/m&ecirc;s)</a>
            <a class="btn" href="/go/agency?ref=pt_cs" target="_blank" rel="noopener noreferrer">Agency ($49/m&ecirc;s)</a>
          </div>
        </div>
      </section>
    `,
  });
}
