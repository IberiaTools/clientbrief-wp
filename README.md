# ClientBrief WP

**No-login magic-link client content & sign-off portals for WordPress agencies.**  
Collect structured website copy, HTTPS asset links, and cryptographic **Approve & Lock** SHA-256 receipts — then import approved content straight into WordPress **strictly as Drafts** (`post_status => 'draft'`).

[![Live Interactive Demo](https://img.shields.io/badge/Live%20Demo-Zero--PII%20Sandbox-2563eb)](https://clientbrief-wp.iberiatools.workers.dev/demo)
[![Launch in WordPress Playground](https://img.shields.io/badge/WordPress%20Playground-1--Click%20Launch-3858e9)](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/IberiaTools/clientbrief-wp/main/playground/blueprint.json)
[![Download WP Plugin v0.2.0](https://img.shields.io/badge/WordPress%20Plugin-v0.2.0%20.zip-059669)](https://github.com/IberiaTools/clientbrief-wp/releases/download/v0.2.0/clientbrief-wp-0.2.0.zip)
[![Tests](https://img.shields.io/badge/Automated%20Tests-46%2F46%20Passing-16a34a)](#run-tests)
[![Privacy](https://img.shields.io/badge/Trackers-Zero%20Cookies-475569)](https://clientbrief-wp.iberiatools.workers.dev/privacy)

---

### Interactive Client Portal Sandbox
![ClientBrief WP Interactive Portal Demo](./assets/preview-portal-demo.png)

### Landing Page
![ClientBrief WP Landing Page](./assets/preview-landing.png)

---

## Try It Right Now (No Signup Required)
- **Live Interactive Portal Demo (Zero-PII):** https://clientbrief-wp.iberiatools.workers.dev/demo  
  Browse multi-page sitemap groups, inspect live **Figma & Loom** embeds, export Markdown or RFC 4180 CSV, preview grouped WordPress Draft HTML (`<h2>`/`<h3>`/`<p>`), and click **Approve & Lock** to generate a real browser SHA-256 receipt. Zero data leaves your browser.
- **Launch in WordPress Playground (1-Click wp-admin Sandbox):** https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/IberiaTools/clientbrief-wp/main/playground/blueprint.json
- **WordPress Plugin `.zip` (v0.2.0):** https://github.com/IberiaTools/clientbrief-wp/releases/download/v0.2.0/clientbrief-wp-0.2.0.zip
- **WordPress Playground Blueprint:** [`playground/blueprint.json`](./playground/blueprint.json) (`networking: true`, zero-PII seed, stubbed `wp_mail()`)
- **Service Homepage / Pricing:** https://clientbrief-wp.iberiatools.workers.dev/

## Why Agencies Use ClientBrief WP (v0.2.0 — Agency Portal OS)
- **Zero Client Logins:** Share `/p/<id>#t=<secret>`. Clients open one link and start filling structured sections immediately.
- **Multi-Page Sitemap Tree & 5 Onboarding Presets:** Collapsible page groups (`Home`, `About`, `Services`, `Pricing`, `Policies`, `Brand Assets`) across **Agency Website Launch**, **WooCommerce Store Setup**, **Local Clinic**, **SaaS Marketing Site**, and **Content Snare Switcher Sprint**.
- **Live Inline Embeds (Strict Allowlist):** Official HTTPS **Figma**, **Loom**, and **Canva** links render inside sandboxed inline previews (`frame-src` locked).
- **Read-Only Executive Progress Share (`/s/:id#r=<token>`):** Share a separate read-only status URL with project managers or stakeholders showing group completion & SHA-256 receipt status with zero editable content leaked.
- **Cryptographic Sign-Off Receipt:** Clicking **Approve & Lock** hashes the canonical content payload with SHA-256, records a UTC timestamp, and blocks subsequent edits (`HTTP 409`).
- **Single or Separate Draft Pages Import:** Click **Import as Single Draft** or **Import as Separate Draft Pages (by Sitemap Group)** in wp-admin — always `post_status => 'draft'`. Live pages are never overwritten.
- **Plan-Gated Portal Footer:** Free portals include a subtle `"Collected with ClientBrief WP"` viral pill; Pro ($19/mo) & Agency ($49/mo) render pure white-label portals under your `brand_name`.
- **Zero SaaS Email Cost / Zero Client Email Storage:** Reminders dispatch via the agency's own WordPress `wp_mail()` / SMTP with a 48h cooldown and 5/week Free cap.

## Security & GDPR Architecture
| Control | Implementation |
| --- | --- |
| Magic-Token Storage | 256-bit CSPRNG secret in URL fragment (`#t=`), sent via `Authorization: Bearer`, stored strictly as salted `SHA-256` with constant-time compare |
| Payload & Rate Limits | `64 KB` JSON cap (`413`), `60/min` reads, `15/min` writes, 5 bad-token strikes → `15 min` lockout (`429`) |
| Free-Tier Safety Fuse | Cloudflare D1-first (`$0`, no credit card required); automated write fuse pauses at `80,000 / 100,000` daily writes (`503`) |
| Optional R2 Adapter | Pre-wired & disabled by default; magic-byte allowlist permits **PNG/JPEG/WebP/PDF only** and hard-bans SVG/HTML/JS/ZIP |
| GDPR & Retention | Agency = Data Controller, IberiaTools = Processor. Automated 30-day post-expiry/approval TTL purge + 1-click Art. 17 hard delete |
| WP.org Compliance | `ABSPATH` guards, `manage_options` caps, nonces, explicit opt-in before outbound calls, zero global admin upsell nags, clean `uninstall.php` |

## Plans (Polar.sh Merchant of Record)
- **Free (`$0/mo`):** 1 active portal, 25 sections, HTTPS asset URL slots, Approve & Lock receipt, manual `wp_mail()` nudge, Draft import.
- **Pro (`$19/mo`):** 5 active portals, custom branding, scheduled reminders, 50 sections/portal, Markdown/CSV export — [Subscribe via Polar.sh](https://buy.polar.sh/polar_cl_jKKEsIjXET9ToHSJe0buyEJyix528sL2Cslxg0Xq9ft) (`CBWP-PRO-*` license key, 1 site).
- **Agency (`$49/mo`):** 25 active portals, up to 5 connected WordPress sites, white-label portal, 100 sections/portal — [Subscribe via Polar.sh](https://buy.polar.sh/polar_cl_ws2sp6MWEp4yXCcQz9ZntiyeDdfrgr4SE7KUo2VeQwS) (`CBWP-AG-*` license key, 5 sites).

## Repository Layout
```
worker/                Cloudflare Worker + D1 SaaS backend & magic-link portal UI
plugin/clientbrief-wp/ PHP 8.0+ WordPress plugin (WP.org Guideline 5/6/11 ready)
playground/            WordPress Playground blueprint.json (zero-PII sandbox)
tests/                 46-test automated suite (node --test)
tools/                 Zero-dependency zip builder & Worker bundler
assets/                Live screenshots
```

## Run Tests
```bash
node tools/build_zip.mjs
node tools/bundle_worker.mjs
node --test tests/clientbrief.test.mjs
```

## Privacy, Terms & License
- **Privacy Policy:** https://clientbrief-wp.iberiatools.workers.dev/privacy ([`PRIVACY.md`](./PRIVACY.md))
- **Terms of Service:** https://clientbrief-wp.iberiatools.workers.dev/terms
- WordPress plugin licensed under GPL-2.0-or-later. See [`LICENSE`](./LICENSE).
