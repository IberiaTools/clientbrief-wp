=== ClientBrief WP ===
Contributors: iberiatools
Tags: client portal, content collection, agency, onboarding, draft import
Requires at least: 6.2
Tested up to: 7.2
Requires PHP: 8.0
Stable tag: 0.2.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Collect structured client copy, HTTPS asset links, and SHA-256 sign-off receipts via no-login magic links — import strictly as WordPress Drafts.

== Description ==

ClientBrief WP replaces messy email threads, Google Docs, and WhatsApp attachments with a structured, no-login magic-link client content portal designed for WordPress agencies and freelancers.

**How it works:**
1. Pick from 5 structured onboarding templates (Agency Website Launch, WooCommerce Store Setup, Local Clinic, SaaS Marketing Site, or Content Snare Switcher Sprint).
2. Share the magic link (`/p/<id>#t=<secret>`) — your client submits copy grouped by multi-page sitemap with live Figma, Loom, and Canva embeds, and zero passwords.
3. Share the read-only progress link (`/s/<id>#r=<token>`) with project managers or stakeholders.
4. Your client clicks **Approve & Lock** to record a SHA-256 content receipt and UTC timestamp.
5. Click **Import as Single Draft** or **Import as Separate Draft Pages (by Sitemap Group)** in wp-admin (`post_status => 'draft'`). Live pages are never overwritten.

**Free Forever Plan:**
* 1 active client portal
* Up to 25 sections per portal
* External HTTPS asset URL slots (Drive, Dropbox, Figma, S3)
* Approve & Lock SHA-256 receipt
* Manual client reminder via your own `wp_mail()` / SMTP (48h cooldown, 5/week cap)
* 1-click Draft import into WordPress

**Interactive Zero-PII Demo:** https://clientbrief-wp.iberiatools.workers.dev/demo

== External Services Disclosure ==

This plugin connects to an external cloud SaaS backend (**ClientBrief WP API** hosted on Cloudflare Workers + D1 at `https://clientbrief-wp.iberiatools.workers.dev`) **only after explicit administrator opt-in consent** on the plugin settings screen.

* **What data is sent:** site URL, agency brand name/accent color, portal title, client display name, structured section copy, optional HTTPS asset URLs, and approval receipt hashes. Client email addresses used for manual `wp_mail()` nudges are **never** sent to or stored on ClientBrief WP servers.
* **Retention & Erasure:** Portals automatically purge 30 days after expiry or approval, and can be permanently erased immediately via the one-click **GDPR Delete** button.
* **Service Homepage:** https://clientbrief-wp.iberiatools.workers.dev/
* **Terms of Service:** https://clientbrief-wp.iberiatools.workers.dev/terms
* **Privacy Policy:** https://clientbrief-wp.iberiatools.workers.dev/privacy

Paid Pro ($19/mo) and Agency ($49/mo) license keys are validated server-side through **Polar.sh** (`https://api.polar.sh`), acting as Merchant of Record.

== Installation ==

1. Upload the `clientbrief-wp` folder to `/wp-content/plugins/` (or upload `clientbrief-wp-0.1.0.zip` via **Plugins -> Add New -> Upload Plugin**).
2. Activate the plugin through the **Plugins** menu in WordPress.
3. Open **ClientBrief WP** in the left menu, review the external service notice, and opt in to connect on the Free plan.

== Frequently Asked Questions ==

= Does my client need a WordPress login? =
No. Clients use a 256-bit magic link where the secret lives in the URL fragment (`#t=`).

= Will importing overwrite a live page? =
Never. Imports always use `post_status => 'draft'`.

= Are client emails sent through your servers? =
No. Reminders use your own WordPress `wp_mail()` / SMTP configuration.

== Changelog ==

= 0.2.0 =
* Added multi-page sitemap groups, 2 new presets (SaaS Marketing Site & Content Snare Switcher Sprint), live inline Figma/Loom/Canva preview embeds, read-only executive progress share links (`/s/:id#r=...`), plan-gated portal footer / Pro white-label, and optional Separate Draft Pages import by sitemap group.

= 0.1.0 =
* Initial public release: D1-backed magic-link portals, 3 onboarding presets, Approve & Lock SHA-256 receipt, strict Draft import, GDPR Art. 17 delete, Polar.sh license validation, and zero-PII interactive demo.
