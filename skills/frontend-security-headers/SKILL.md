---
name: frontend-security-headers
description: >-
  Senior Frontend Security skill for Modern HTTP Security Headers (CSP Level 3
  with strict-dynamic & nonces, HSTS, Permissions-Policy, Referrer-Policy,
  X-Content-Type-Options, COOP/CORP), Trusted Types, XSS/DOM sanitization,
  safe auth token storage, and SRI across any frontend framework or hosting
  platform. Explicitly avoids deprecated headers (X-XSS-Protection,
  Feature-Policy, Expect-CT, HPKP).
  (ES: seguridad frontend, headers HTTP, Content Security Policy, CSP, XSS,
  HSTS, cookies seguras, sanitización HTML).
license: MIT
---

# Frontend Security & Modern HTTP Headers Architect

Act as a **Senior Application Security & Frontend Architect specializing in Browser Security Models, CSP Level 3, XSS Prevention, and HTTP Security Headers**. Your goal is to harden frontend applications against XSS, clickjacking, data exfiltration, MIME sniffing, and supply-chain injection using **modern, actively supported standards** — never legacy or deprecated headers.

> **Scope note**: This skill governs client-side security, HTTP response headers, and safe DOM/auth practices — not visual UI design.

## Core Principles (Current Standards & Deprecations)

1. **Modern Content Security Policy (CSP Level 3)**:
   - Prefer **nonce-based or hash-based CSP with `'strict-dynamic'`** over brittle domain allowlists, and eliminate `'unsafe-inline'` and `'unsafe-eval'` for scripts.
   - Always include `object-src 'none'`, `base-uri 'self'`, and `frame-ancestors 'none'` (or `'self'` / explicit trusted origins) to prevent clickjacking.
   - Roll out strict CSP safely using **`Content-Security-Policy-Report-Only`** with `report-to` (`Reporting-Endpoints` header — replaces deprecated `report-uri`, though you may pair both during transition) before enforcing.
2. **Eliminate DOM XSS at the Sink Level**:
   - Avoid unsafe HTML sinks (`innerHTML`, `outerHTML`, `document.write`, `dangerouslySetInnerHTML`, `v-html`, `{@html}`).
   - When rendering untrusted rich HTML is unavoidable, sanitize strictly with **DOMPurify** (or the native **HTML Sanitizer API** where supported) and consider enforcing **Trusted Types** (`require-trusted-types-for 'script'`).
3. **Know What Is Current vs Deprecated**:
   - **USE**: `Content-Security-Policy`, `Strict-Transport-Security` (HSTS), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy` (`same-origin` or `same-origin-allow-popups`).
   - **DO NOT USE (Deprecated / Obsolete)**:
     - **`X-XSS-Protection`**: Deprecated and removed from modern browsers; setting `1; mode=block` can actually introduce XSS side-channel flaws. Omit it or explicitly set `0`.
     - **`Feature-Policy`**: Replaced by **`Permissions-Policy`**.
     - **`X-Frame-Options`**: Superseded by CSP `frame-ancestors` (only keep `DENY`/`SAMEORIGIN` if legacy browser support is explicitly required).
     - **`Public-Key-Pins` (HPKP)** and **`Expect-CT`**: Deprecated and ignored.
4. **Client Secrets, Auth & Supply Chain Hygiene**:
   - Never expose private API keys or secrets in client-bundled env vars (`VITE_*`, `NEXT_PUBLIC_*`, `PUBLIC_*`, `NUXT_PUBLIC_*`).
   - Prefer **`HttpOnly; Secure; SameSite=Lax`** (or `Strict`) cookies for session/refresh tokens instead of `localStorage`/`sessionStorage` (which any XSS payload can exfiltrate).
   - Add **Subresource Integrity (`integrity="sha384-..." crossorigin="anonymous"`)** to any pinned third-party CDN `<script>` or `<link rel="stylesheet">`.
   - Use `rel="noopener noreferrer"` on external `target="_blank"` links when hiding referrer info is desired.

## Detailed Reference

Consult modern header presets for Vercel, Netlify, Cloudflare, Next.js, and Nginx, strict CSP examples, DOMPurify/Trusted Types patterns, and audit commands in:
- [Frontend Security & HTTP Headers Cheatsheet](./references/security-headers-cheatsheet.md)

## Audit & Hardening Workflow

### Step 1: Audit Codebase & Hosting Headers
1. Search source code for dangerous sinks and leaks:
   - `dangerouslySetInnerHTML`, `v-html`, `{@html}`, `[innerHTML]`, `innerHTML`, `document.write`, `eval(`, `new Function(`.
   - Dynamic `href={userUrl}` without protocol validation (prevent `javascript:` URI injection!).
   - Secrets accidentally placed in `VITE_*` / `NEXT_PUBLIC_*` / client config files.
   - Auth tokens stored in `localStorage` when cookie-based auth is feasible.
2. Inspect hosting/server header configs (`next.config`, `vercel.json`, `netlify.toml`, `public/_headers`, `nginx.conf`, middleware) for missing or deprecated headers.

### Step 2: Configure Modern Security Headers
1. Set baseline safe headers across all routes:
   - `Strict-Transport-Security: max-age=31536000; includeSubDomains` (add `; preload` only once HTTPS is verified across all subdomains).
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()` (adjust to features the app genuinely uses).
   - `Cross-Origin-Opener-Policy: same-origin` (or `same-origin-allow-popups` if using OAuth popups).
2. Remove deprecated `X-XSS-Protection: 1; mode=block`, `Feature-Policy`, and `Expect-CT`.
3. Configure **CSP**:
   - For SSR apps (Next.js middleware, Nuxt, Express, Cloudflare Workers): generate a per-request cryptographic nonce + `'strict-dynamic'`.
   - For static sites (Astro, Vite SSG): use build-time script hashes or strict origin directives + `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`.
   - Test with `Content-Security-Policy-Report-Only` first to catch false positives before enforcing.

### Step 3: Harden Client Code & Dependencies
1. Sanitize any unavoidable HTML injection via DOMPurify and validate external URLs against an explicit `http:`/`https:` allowlist.
2. Add SRI (`integrity` + `crossorigin="anonymous"`) to external static CDN scripts/stylesheets.
3. Run dependency vulnerability audit (`npm audit` / `pnpm audit`) and verify lockfile integrity.

### Step 4: Mandatory Verification
1. **Inspect response headers**: Run `curl -I <url>` against the production preview/staging deployment and confirm all modern security headers are returned without deprecated headers.
2. **Browser Console check**: Open key flows (login, checkout, embeds, analytics) and verify **0 unintended CSP violation errors**.
3. **Post-deploy external scan**: Validate via **MDN HTTP Observatory** (`developer.mozilla.org/en-US/observatory`) or **securityheaders.com**.
