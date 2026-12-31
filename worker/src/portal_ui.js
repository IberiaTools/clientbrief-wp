/**
 * ClientBrief WP — Server-Rendered SaaS Landing Page, Magic-Link Portal & Interactive Demo
 * Client-side JS is authored as real functions and emitted via fn.toString() to eliminate
 * nested template escaping bugs permanently.
 */

import { escapeHtml, sanitizeHexColor } from './security.js';

export const GITHUB_REPO_URL = 'https://github.com/IberiaTools/clientbrief-wp';
export const PLUGIN_ZIP_URL = 'https://github.com/IberiaTools/clientbrief-wp/releases/download/v0.1.0/clientbrief-wp-0.1.0.zip';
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
  <title>ClientBrief WP — No-Login Client Content & Sign-Off Portals for WordPress Agencies</title>
  <meta name="description" content="Collect structured website copy, HTTPS asset links, and SHA-256 sign-off receipts via magic links — then import approved content straight into WordPress as Drafts." />
  <style>${SHARED_CSS}
    .hero { padding: 64px 0 44px; text-align: center; }
    .hero h1 { font-size: clamp(34px, 5vw, 54px); line-height: 1.07; letter-spacing: -0.035em; margin: 18px auto 16px; max-width: 820px; }
    .hero p { font-size: 18px; line-height: 1.6; color: var(--muted); max-width: 650px; margin: 0 auto 28px; }
    .hero-ctas { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-bottom: 18px; }
    .hero-meta { font-size: 13px; color: var(--muted); }
    .flow-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin: 36px 0; }
    .flow-card { padding: 22px; }
    .flow-num { width: 28px; height: 28px; border-radius: 8px; background: #eff6ff; color: #1d4ed8; font-weight: 800; font-size: 13px; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px; }
    .flow-card h3 { margin: 0 0 8px; font-size: 17px; }
    .flow-card p { margin: 0; font-size: 14px; line-height: 1.55; color: var(--muted); }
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
    @media (max-width: 820px) { .flow-grid, .pricing, .sec-grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <header class="nav">
    <div class="wrap nav-inner">
      <a class="brand" href="/"><span class="brand-mark">CB</span> ClientBrief WP</a>
      <nav class="nav-links">
        <a class="hide-sm" href="#how">How it works</a>
        <a class="hide-sm" href="#pricing">Pricing</a>
        <a class="hide-sm" href="#security">Security</a>
        <a href="/demo">Live Demo</a>
        <a class="btn btn-primary" href="/demo">Try Sandbox &rarr;</a>
      </nav>
    </div>
  </header>

  <main class="wrap">
    <section class="hero">
      <span class="badge badge-blue">v0.1.0 &middot; WordPress 6.x + Cloudflare Edge</span>
      <h1>Stop chasing client copy across email threads, Docs, and WhatsApp.</h1>
      <p>Send a single magic link — zero client logins required. Collect structured website copy, HTTPS asset links, and a cryptographic <strong>Approve &amp; Lock</strong> receipt, then import directly into WordPress as <strong>Drafts</strong>.</p>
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
          <h3>Pick a Launch Template</h3>
          <p>Start from <strong>Agency Website Launch</strong>, <strong>WooCommerce Store Setup</strong>, or <strong>Local Clinic</strong> right inside wp-admin. Every section has clear guidance and character targets.</p>
        </div>
        <div class="card flow-card">
          <span class="flow-num">2</span>
          <h3>Send One Magic Link</h3>
          <p>Clients open <code class="mono">/p/&lt;id&gt;#t=&lt;secret&gt;</code> — the secret lives in the URL fragment, never sent in query logs. They draft copy, paste Drive/Figma links, and click <strong>Approve &amp; Lock</strong>.</p>
        </div>
        <div class="card flow-card">
          <span class="flow-num">3</span>
          <h3>Import Strictly as Draft</h3>
          <p>One click pulls approved copy into WordPress with <code class="mono">post_status =&gt; 'draft'</code> and attaches the SHA-256 receipt hash and UTC timestamp. Nothing overwrites live pages.</p>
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
            <li>HTTPS asset URL slots</li>
            <li>Approve &amp; Lock SHA-256 receipt</li>
            <li>Manual <code class="mono">wp_mail()</code> nudge (48h cooldown)</li>
            <li>1-click Draft import into WordPress</li>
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
            <li>Scheduled <code class="mono">wp_mail()</code> reminders</li>
            <li>Markdown &amp; CSV export</li>
            <li>50 sections per portal</li>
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
            <li>White-label client portal view</li>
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
          <h4>256-Bit Magic Tokens (Fragment-Only)</h4>
          <p>Raw tokens stay in <code class="mono">#t=</code> on the client side and travel only via <code class="mono">Authorization: Bearer</code>. Our D1 database stores only salted SHA-256 hashes checked in constant time.</p>
        </div>
        <div class="card sec-item">
          <h4>Rate Limits &amp; Brute-Force Lockout</h4>
          <p>64 KB JSON payload cap (<code class="mono">413</code>), 60/min read &amp; 15/min write limits, and automatic 15-minute lockout after 5 bad token attempts (<code class="mono">429</code>).</p>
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
      <div style="display:flex;gap:16px;">
        <a href="/demo">Live Demo</a>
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
    token: '',
    saving: false,
    dirty: false,
    toast: '',
  };

  const els = {
    banner: document.getElementById('cb-banner'),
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
    secTitle: document.getElementById('cb-sec-title'),
    secPrompt: document.getElementById('cb-sec-prompt'),
    textarea: document.getElementById('cb-textarea'),
    charText: document.getElementById('cb-char-text'),
    charBar: document.getElementById('cb-char-bar'),
    assetUrl: document.getElementById('cb-asset-url'),
    assetLabel: document.getElementById('cb-asset-label'),
    assetHint: document.getElementById('cb-asset-hint'),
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

  function renderNav() {
    els.navList.innerHTML = '';
    state.sections.forEach((sec, idx) => {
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
      els.navList.appendChild(btn);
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

  function renderEditor() {
    const sec = getActiveSection();
    if (!sec) return;
    const locked = isLocked();
    const st = statusLabel(sec.status);

    els.secBadge.className = st.cls;
    els.secBadge.textContent = sec.is_required ? st.text + ' · Required' : st.text + ' · Optional';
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

  function validateAssetUi() {
    const val = (els.assetUrl.value || '').trim();
    if (!val) {
      els.assetHint.textContent = 'Paste an HTTPS link (Google Drive, Dropbox, Figma, S3). No login required.';
      els.assetHint.style.color = '#64748b';
      return true;
    }
    if (!safeHttpsCheck(val)) {
      els.assetHint.textContent = 'Only secure https:// URLs are allowed.';
      els.assetHint.style.color = '#dc2626';
      return false;
    }
    els.assetHint.textContent = 'HTTPS link validated.';
    els.assetHint.style.color = '#059669';
    return true;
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
    const header = ['sort_order', 'section_key', 'title', 'status', 'char_target', 'asset_url', 'asset_label', 'content_text'];
    const rows = [header.join(',')];
    state.sections.forEach((s, idx) => {
      const row = [
        s.sort_order != null ? s.sort_order : idx + 1,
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
    state.sections.forEach((s) => {
      const secTitle = String(s.title || '').replace(/<[^>]*>/g, '');
      const rawText = String(s.content_text || '').trim();
      const assetUrl = String(s.asset_url || '').trim();
      const assetLabel = String(s.asset_label || '').trim() || 'External Asset';
      chunks.push('<h2>' + escHtml(secTitle) + '</h2>');
      if (rawText) {
        chunks.push('<p>' + escHtml(rawText).replace(/\r?\n/g, '<br />\n') + '</p>');
      }
      if (assetUrl && safeHttpsCheck(assetUrl)) {
        chunks.push('<p><strong>Asset:</strong> <a href="' + escHtml(assetUrl) + '" target="_blank" rel="noopener noreferrer">' + escHtml(assetLabel) + '</a></p>');
      }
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
    state.sections.forEach((s, idx) => {
      lines.push('## ' + (idx + 1) + '. ' + s.title);
      lines.push('');
      lines.push(s.content_text && s.content_text.trim() ? s.content_text.trim() : '_[Empty]_');
      if (s.asset_url) {
        lines.push('');
        lines.push('**Asset:** ' + (s.asset_label ? s.asset_label + ' — ' : '') + s.asset_url);
      }
      lines.push('');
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
    .workspace { display: none; grid-template-columns: 310px 1fr; gap: 20px; align-items: start; }
    .sidebar { padding: 18px; position: sticky; top: 84px; }
    .progress-row { display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; margin-bottom: 8px; }
    .progress-track { height: 8px; background: var(--surface-2); border-radius: 999px; overflow: hidden; margin-bottom: 16px; }
    .progress-fill { height: 100%; background: var(--accent); border-radius: 999px; transition: width .25s ease; }
    .cb-nav-list { display: flex; flex-direction: column; gap: 6px; }
    .cb-nav-item { width: 100%; text-align: left; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border: 1px solid transparent; background: transparent; border-radius: 10px; cursor: pointer; color: var(--text); transition: all .12s ease; }
    .cb-nav-item:hover { background: var(--surface-2); }
    .cb-nav-item.active { background: #eff6ff; border-color: #bfdbfe; }
    .cb-nav-title { font-size: 13.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 175px; }
    .cb-nav-meta { font-size: 11.5px; color: var(--muted); margin-top: 2px; }
    .editor { padding: 24px 28px; }
    .editor-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
    .editor h2 { margin: 0 0 8px; font-size: 22px; letter-spacing: -0.02em; }
    .editor-prompt { margin: 0 0 18px; color: var(--muted); font-size: 14px; line-height: 1.55; background: var(--bg); padding: 12px 14px; border-radius: 10px; border: 1px solid var(--border); }
    label.field-label { display: block; font-size: 13px; font-weight: 700; margin: 16px 0 6px; }
    textarea, input[type="url"], input[type="text"], input[type="password"] {
      width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px 14px; font-family: inherit; font-size: 14.5px; line-height: 1.55; color: var(--text); background: #fff; transition: border-color .15s ease, box-shadow .15s ease;
    }
    textarea { min-height: 220px; resize: vertical; }
    textarea:focus, input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px rgba(37, 99, 235, .12); }
    textarea:disabled, input:disabled { background: var(--bg); color: var(--muted); }
    .char-row { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--muted); margin-top: 8px; }
    .char-track { width: 140px; height: 6px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
    .char-bar { height: 100%; border-radius: 999px; transition: width .2s ease; }
    .asset-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 12px; }
    .asset-hint { font-size: 12px; margin-top: 6px; color: var(--muted); }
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
    .cb-draft-rendered h2 { font-size: 18px; margin: 16px 0 6px; }
    .cb-draft-rendered h2:first-child { margin-top: 0; }
    .cb-draft-rendered p { margin: 0 0 12px; color: var(--text); font-size: 14.5px; }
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

  ${isDemo ? `<div class="demo-bar" id="cb-banner"><div class="wrap demo-bar-inner"><span><strong>Zero-PII Interactive Sandbox:</strong> Edit copy, test HTTPS asset links, export Markdown/CSV, preview WordPress Draft HTML, and click <strong>Approve &amp; Lock</strong> to generate a real SHA-256 receipt. Zero data leaves your browser.</span><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;flex-shrink:0;"><a class="btn btn-primary" style="padding:5px 12px;font-size:12.5px;" href="${escapeHtml(WP_PLAYGROUND_URL)}" target="_blank" rel="noopener noreferrer">Launch in WordPress Playground</a><a class="btn" style="padding:5px 12px;font-size:12.5px;" href="${escapeHtml(PLUGIN_ZIP_URL)}">Get WP Plugin (.zip)</a></div></div></div>` : ''}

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
          <span>Completion</span>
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
          <span id="cb-sec-badge" class="badge badge-slate">Section</span>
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
            <input id="cb-asset-url" type="url" placeholder="https://drive.google.com/..." />
          </div>
          <div>
            <label class="field-label" for="cb-asset-label">Asset Label</label>
            <input id="cb-asset-label" type="text" placeholder="e.g. Logo pack & team photos" />
          </div>
        </div>
        <div id="cb-asset-hint" class="asset-hint">Paste an HTTPS link (Google Drive, Dropbox, Figma, S3). No login required.</div>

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
          <strong id="cb-draft-modal-title" style="font-size:16px;">WordPress Draft HTML Preview</strong>
          <div style="font-size:12.5px;color:var(--muted);">Exact <code class="mono">&lt;h2&gt;</code> / <code class="mono">&lt;p&gt;</code> markup imported with <code class="mono">post_status =&gt; 'draft'</code></div>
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

  <footer class="footer">
    <div class="wrap footer-inner">
      <div>Powered by <strong>ClientBrief WP</strong> &middot; Magic-link portal &middot; Zero trackers</div>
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
    <p><strong>No cookies, no analytics trackers, no ad networks.</strong> Magic tokens travel via URL fragment (<code class="mono">#t=</code>) and <code class="mono">Authorization: Bearer</code> header and are stored strictly as salted SHA-256 hashes.</p>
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
