/**
 * ClientBrief WP — Storage Adapter Layer (D1-first zero-card + optional R2 adapter)
 *
 * Phase 1 uses STORAGE_DRIVER = "d1" (no credit card required).
 * Optional R2StorageAdapter activates only when env.STORAGE_DRIVER === "r2" && env.BRIEF_FILES.
 * Strict binary magic-byte allowlist hard-bans SVG/HTML/JS/ZIP (zero stored XSS).
 */

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB max when R2 enabled

export const ALLOWED_UPLOAD_TYPES = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/webp': ['.webp'],
  'application/pdf': ['.pdf'],
};

export const HARD_BANNED_EXTENSIONS = [
  '.svg',
  '.svgz',
  '.html',
  '.htm',
  '.xhtml',
  '.xml',
  '.js',
  '.mjs',
  '.cjs',
  '.css',
  '.php',
  '.phtml',
  '.zip',
  '.tar',
  '.gz',
  '.exe',
  '.sh',
  '.bat',
];

function getLowerExtension(filename) {
  if (typeof filename !== 'string') return '';
  const clean = filename.trim().toLowerCase().split('?')[0].split('#')[0];
  const idx = clean.lastIndexOf('.');
  return idx >= 0 ? clean.slice(idx) : '';
}

function startsWithBytes(bytes, sig) {
  if (bytes.length < sig.length) return false;
  for (let i = 0; i < sig.length; i++) {
    if (bytes[i] !== sig[i]) return false;
  }
  return true;
}

export function detectMimeFromMagicBytes(rawBytes) {
  const bytes = rawBytes instanceof Uint8Array ? rawBytes : new Uint8Array(rawBytes || []);
  if (bytes.length < 4) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return 'image/png';
  }
  // JPEG: FF D8 FF
  if (startsWithBytes(bytes, [0xff, 0xd8, 0xff])) {
    return 'image/jpeg';
  }
  // WebP: RIFF????WEBP
  if (
    bytes.length >= 12 &&
    startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  // PDF: %PDF-
  if (startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return 'application/pdf';
  }

  return null;
}

export function validateUploadMagicBytes(rawBytes, filename, declaredContentType) {
  const bytes = rawBytes instanceof Uint8Array ? rawBytes : new Uint8Array(rawBytes || []);
  if (bytes.byteLength === 0) {
    return { ok: false, error: 'Empty upload rejected.' };
  }
  if (bytes.byteLength > MAX_UPLOAD_BYTES) {
    return { ok: false, error: `File exceeds ${MAX_UPLOAD_BYTES} bytes limit.` };
  }

  const ext = getLowerExtension(filename);
  if (!ext || HARD_BANNED_EXTENSIONS.includes(ext)) {
    return { ok: false, error: `File extension "${ext || 'none'}" is banned for security.` };
  }

  const mime = String(declaredContentType || '').split(';')[0].trim().toLowerCase();
  if (!ALLOWED_UPLOAD_TYPES[mime]) {
    return { ok: false, error: `Content-Type "${mime || 'unknown'}" is not allowed. Allowed: PNG, JPEG, WebP, PDF.` };
  }

  if (!ALLOWED_UPLOAD_TYPES[mime].includes(ext)) {
    return { ok: false, error: `Extension "${ext}" does not match declared Content-Type "${mime}".` };
  }

  // Extra ASCII guard against polyglot SVG/HTML/JS disguised headers
  const headText = new TextDecoder('utf-8', { fatal: false }).decode(bytes.subarray(0, Math.min(bytes.length, 256))).trimStart().toLowerCase();
  if (headText.startsWith('<svg') || headText.startsWith('<!doctype') || headText.startsWith('<html') || headText.startsWith('<?xml')) {
    return { ok: false, error: 'Markup/SVG payload rejected.' };
  }

  const sniffed = detectMimeFromMagicBytes(bytes);
  if (!sniffed || sniffed !== mime) {
    return { ok: false, error: 'File magic bytes do not match an allowed PNG/JPEG/WebP/PDF format.' };
  }

  return { ok: true, mime, ext, size: bytes.byteLength };
}

export class D1StorageAdapter {
  constructor() {
    this.driver = 'd1';
    this.directUploadsEnabled = false;
  }

  async putAsset() {
    return {
      ok: false,
      status: 501,
      error: 'Direct file upload is disabled in zero-card D1 mode. Paste an HTTPS asset URL (Drive, Dropbox, Figma, S3, etc.) instead.',
    };
  }

  async deletePortalAssets() {
    return { deleted: 0 };
  }
}

export class R2StorageAdapter {
  constructor(bucket) {
    this.driver = 'r2';
    this.bucket = bucket;
    this.directUploadsEnabled = Boolean(bucket);
  }

  async putAsset(portalId, sectionId, filename, contentType, rawBytes) {
    const check = validateUploadMagicBytes(rawBytes, filename, contentType);
    if (!check.ok) {
      return { ok: false, status: 400, error: check.error };
    }
    const safeKey = `portals/${portalId}/${sectionId}${check.ext}`;
    await this.bucket.put(safeKey, rawBytes, {
      httpMetadata: {
        contentType: check.mime,
        contentDisposition: `attachment; filename="asset${check.ext}"`,
      },
      customMetadata: {
        portalId,
        sectionId,
      },
    });
    return { ok: true, key: safeKey, mime: check.mime, size: check.size };
  }

  async deletePortalAssets(portalId) {
    const prefix = `portals/${portalId}/`;
    const list = await this.bucket.list({ prefix });
    const keys = (list.objects || []).map((o) => o.key);
    if (keys.length > 0) {
      await this.bucket.delete(keys);
    }
    return { deleted: keys.length };
  }
}

export function getStorageAdapter(env) {
  if (env && env.STORAGE_DRIVER === 'r2' && env.BRIEF_FILES) {
    return new R2StorageAdapter(env.BRIEF_FILES);
  }
  return new D1StorageAdapter();
}
