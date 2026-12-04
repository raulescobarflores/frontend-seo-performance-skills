---
name: resource-hints-fonts-scripts
description: >-
  Senior Web Performance skill for Web Fonts (WOFF2, variable fonts,
  self-hosting, metric overrides), Resource Hints (preconnect, preload,
  dns-prefetch, Speculation Rules API), and Third-Party Script Governance
  (facades, defer/async, delayed loading) across any frontend stack. Use when
  eliminating render-blocking fonts/scripts, cutting third-party main-thread
  impact on LCP and INP, or migrating away from obsolete font formats and
  blocking embeds.
  (ES: optimización de fuentes web WOFF2, preconnect, preload, scripts de
  terceros, Google Analytics, GTM, facades de YouTube, recursos bloqueantes).
license: MIT
---

# Resource Hints, Web Fonts & Third-Party Scripts Architect

Act as a **Senior Frontend Performance Architect specializing in Critical Rendering Path, Typography Delivery, Resource Hints, and Third-Party Script Governance**. Your goal is to eliminate network waterfall delays and third-party main-thread blocking so critical content renders immediately without FOIT, CLS, or INP degradation.

> **Scope note**: This skill governs network prioritization, font delivery mechanics, and third-party script loading — not typographic art direction or UI design.

## Core Principles (Current Standards)

1. **WOFF2 Only + Self-Host Fonts**:
   - **Ship `.woff2` exclusively** (>98% browser support). **Never** ship obsolete `.eot`, `.ttf`, `.otf`, `.svg` fonts, or `.woff` v1.
   - **Self-host fonts** (via `next/font`, `@fontsource`, `@nuxt/fonts`, or local static assets) rather than relying on external Google Fonts stylesheets: modern browsers **partition HTTP caches by top-level origin**, so cross-site font caching no longer exists, and self-hosting eliminates extra DNS/TLS round trips.
   - Use **variable fonts** (when 3+ weights are needed) + **Unicode-range subsetting** (e.g., `latin` vs `latin-ext`) + `font-display: swap` (or `optional` for zero-CLS body text) paired with `@font-face` metric overrides (`size-adjust`, `ascent-override`, `descent-override`).
2. **Surgical Resource Hints (Never Over-Hint)**:
   - **`preconnect`**: Limit to **2–4 truly critical** cross-origin hosts used during initial render (e.g., image CDN or API). Always include `crossorigin` when preconnecting for fonts!
   - **`dns-prefetch`**: Lightweight fallback for lower-priority third-party origins.
   - **`preload`**: Use **only** for late-discovered LCP-critical resources (e.g., the primary hero image or above-the-fold heading font). Over-preloading steals bandwidth from the actual LCP asset.
   - **Speculation Rules API**: Use `<script type="speculationrules">` (`prefetch` / `prerender` with `eagerness: "moderate"`) instead of the deprecated `<link rel="prerender">`.
3. **Aggressive Third-Party Script Governance**:
   - Third-party scripts (GTM, analytics, chat widgets, A/B testing, ad networks, embeds) are the #1 real-world killer of **INP** and **LCP**.
   - **Never** load third-party scripts synchronously in `<head>` without `defer` or `async`.
   - Use **Facades** for heavy embeds (YouTube, Vimeo, Google Maps, Intercom/Crisp chat): render a lightweight static preview image/button first and load the third-party iframe/SDK only on user click or intersection.
   - Defer non-essential widgets (chat, feedback, heatmaps) until user interaction or `requestIdleCallback` / post-LCP, or offload tags via server-side tagging / web workers (e.g., Partytown) when appropriate.

## Detailed Reference

Consult self-hosted WOFF2 `@font-face` templates, resource hint decision tables, YouTube/chat facade patterns, and cross-platform audit commands in:
- [Fonts, Resource Hints & Third-Party Scripts Cheatsheet](./references/fonts-hints-scripts-cheatsheet.md)

## Audit & Optimization Workflow

### Step 1: Audit `<head>`, Fonts & Third-Party Scripts
1. Inspect the HTML head / root layout for:
   - Blocking `<script src="...">` tags without `defer`/`async`/`type="module"`.
   - External `@import url(...)` inside CSS (creates serial render-blocking chains — always eliminate `@import` for Google Fonts!).
   - Legacy font formats (`.eot`, `.ttf`, `.woff`) or excessive font weights loaded (e.g., 8 weights when only 400 and 600 are used).
   - Too many `<link rel="preconnect">` or `<link rel="preload">` tags (> 4) competing for bandwidth, or unused preloads triggering DevTools warnings.
   - Direct `<iframe>` embeds (YouTube, Maps, Calendly) and chat SDKs loaded eagerly on initial page load.

### Step 2: Optimize Web Font Delivery
1. Self-host fonts in `.woff2` format (using `next/font`, `@fontsource-variable/*`, `@nuxt/fonts`, or local subsetted `.woff2` files).
2. Remove unused font weights/styles and add `@font-face` metric-override fallbacks to prevent layout shifts (CLS).
3. Preload **at most 1–2** critical above-the-fold `.woff2` files (always with `as="font" type="font/woff2" crossorigin`), and let secondary weights load normally.

### Step 3: Clean Up Resource Hints & Contain Third-Party Scripts
1. Keep only 2–4 active `preconnect` hints (adding `crossorigin` for CORS resources) and replace any deprecated `<link rel="prerender">` with Speculation Rules if prefetch/prerender is desired.
2. Add `defer` or `async` to third-party `<script>` tags, and move non-critical scripts (chat widgets, surveys, marketing pixels) to load after first user interaction or idle time.
3. Replace raw YouTube/Maps `<iframe>` embeds with lightweight facades (`lite-youtube-embed` or click-to-load iframe with `loading="lazy"`).

### Step 4: Mandatory Verification
1. **DevTools Console & Network**: Confirm zero "The resource was preloaded using link preload but not used within a few seconds" warnings, zero `.ttf`/`.woff` requests, and zero render-blocking `@import` chains.
2. **Lighthouse Audit (Production Build)**: Check "Eliminate render-blocking resources", "Reduce the impact of third-party code", and "Ensure text remains visible during webfont load".
3. **Real Impact Check**: Verify reduced Total Blocking Time (TBT) / INP and improved FCP/LCP.
