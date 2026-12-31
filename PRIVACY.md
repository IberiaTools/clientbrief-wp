# Privacy Policy — ClientBrief WP

**Effective Date:** December 30, 2026  
**Operator / Data Processor:** IberiaTools

## 1. GDPR Roles
- **WordPress Agency (User):** Data Controller.
- **IberiaTools (ClientBrief WP):** Data Processor handling temporary portal copy and cryptographic sign-off receipts.

## 2. Data Stored
- Connected WordPress site URL, salted SHA-256 hash of API key, plan tier, and optional brand name/accent color.
- Portal title, client display name, section copy, optional HTTPS external asset URLs, SHA-256 approval receipt hash, and UTC timestamps.
- Short-lived IP rate-limit counters (auto-pruned after 24 hours).

We do **not** use cookies, analytics trackers, or ads. Client reminder emails are dispatched solely by the agency's own WordPress `wp_mail()` / SMTP server; client email addresses are never sent to ClientBrief WP.

## 3. Magic-Link Security
Raw 256-bit magic tokens stay in the URL fragment (`#t=`), travel only via `Authorization: Bearer`, and are stored strictly as salted SHA-256 hashes.

## 4. Retention & GDPR Art. 17 Erasure
- Approved and expired portals are automatically purged **30 days after expiry or approval**.
- Agencies may hard-delete any portal and its sections immediately via the **GDPR Delete** action in wp-admin.

## 5. Contact
For privacy inquiries, open an issue at https://github.com/IberiaTools/clientbrief-wp/issues.
