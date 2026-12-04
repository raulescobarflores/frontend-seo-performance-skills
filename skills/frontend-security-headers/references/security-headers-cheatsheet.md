# Senior Reference: Frontend Security & Modern HTTP Headers

Production security headers, strict CSP Level 3 recipes, and safe client coding standards (explicitly omitting deprecated legacy headers).

---

## 1. Current vs Deprecated HTTP Security Headers

| Header | Status | Recommended Value |
| :--- | :--- | :--- |
| `Content-Security-Policy` | **Essential (CSP Level 3)** | Nonce/hash + `'strict-dynamic'`, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`. |
| `Strict-Transport-Security` | **Essential (HTTPS)** | `max-age=31536000; includeSubDomains` (add `; preload` once verified). |
| `X-Content-Type-Options` | **Essential** | `nosniff` |
| `Referrer-Policy` | **Essential** | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | **Current** (replaces `Feature-Policy`) | `camera=(), microphone=(), geolocation=(), payment=()` (tailor to app needs). |
| `Cross-Origin-Opener-Policy` | **Current** | `same-origin` (or `same-origin-allow-popups` if using OAuth/payment popups). |
| `X-XSS-Protection` | **DEPRECATED — DO NOT ENABLE** | Omit (or set `0`). Removed from modern browsers; `1; mode=block` can introduce flaws. |
| `Feature-Policy` | **DEPRECATED** | Use `Permissions-Policy` instead. |
| `X-Frame-Options` | **Superseded** | Use CSP `frame-ancestors` (keep `DENY` only if legacy browser support is required). |
| `Expect-CT` / `Public-Key-Pins` | **DEPRECATED / REMOVED** | Remove completely. |

---

## 2. Modern Strict CSP Level 3 Templates

### A. SSR App with Per-Request Nonce (Next.js Middleware / Node / Edge Workers)
```http
Content-Security-Policy:
  default-src 'self';
  script-src 'nonce-<RANDOM_BASE64_NONCE>' 'strict-dynamic' https:;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  font-src 'self';
  connect-src 'self' https://api.example.com;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  upgrade-insecure-requests;
```
*(Roll out first via `Content-Security-Policy-Report-Only` with `Reporting-Endpoints: csp-endpoint="https://example.com/api/csp-report"` and `report-to csp-endpoint;` to verify zero breakage before enforcing.)*

### B. Static Site Baseline Headers (`public/_headers` for Cloudflare Pages / Netlify)
```txt
/*
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Cross-Origin-Opener-Policy: same-origin
  Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; upgrade-insecure-requests
```

---

## 3. Safe Client-Side Patterns

### Safe URL Validation (Block `javascript:` / `data:` Injection)
```ts
export function getSafeHref(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl, 'https://example.com');
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      return rawUrl;
    }
  } catch {
    // Invalid URL
  }
  return '#';
}
```

### Safe Rich HTML Sanitization (DOMPurify + Trusted Types Ready)
```ts
import DOMPurify from 'dompurify';

export function sanitizeHtml(dirtyHtml: string): string {
  return DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'ul', 'ol', 'li', 'code', 'pre'],
    ALLOWED_ATTR: ['href', 'rel', 'target'],
  });
}
```

### Subresource Integrity (SRI) for External CDN Assets
```html
<script
  src="https://cdn.example.com/lib/1.2.3/lib.min.js"
  integrity="sha384-BASE64_HASH_HERE"
  crossorigin="anonymous"
  defer
></script>
```

---

## 4. Cross-Platform Security Audit Commands

### macOS / Linux
```bash
# Scan for dangerous HTML/JS sinks
rg -n 'dangerouslySetInnerHTML|v-html|\{@html|\[innerHTML\]|\.innerHTML\s*=|document\.write\(|eval\(|new Function\(' src/ app/

# Check for potentially exposed secrets in public client env vars
rg -n '(VITE_|NEXT_PUBLIC_|NUXT_PUBLIC_|PUBLIC_).*(SECRET|PRIVATE|TOKEN|PASSWORD|SERVICE_ROLE)' .env* src/ app/

# Inspect live response security headers
curl -sI https://example.com | grep -iE 'content-security-policy|strict-transport-security|x-content-type-options|referrer-policy|permissions-policy|cross-origin-|x-xss-protection'
```

### Windows (PowerShell)
```powershell
Get-ChildItem -Path src -Recurse -Include *.js,*.jsx,*.ts,*.tsx,*.vue,*.svelte,*.astro | Select-String -Pattern 'dangerouslySetInnerHTML|v-html|\{@html|\[innerHTML\]|\.innerHTML\s*=|document\.write\(|eval\(|new Function\('
```
