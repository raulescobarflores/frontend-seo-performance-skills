---
name: technical-seo-crawling
description: >-
  Senior Technical SEO skill for Crawling, Indexing, Sitemaps, robots.txt
  (RFC 9309), HTTP Redirects (301/308), Soft-404 Prevention, International
  hreflang (i18n SEO), and AI Crawler Management across any frontend or hosting
  platform. Use when configuring robots.txt, dynamic sitemap.xml, canonical &
  trailing-slash consistency, multi-language hreflang alternates, X-Robots-Tag
  headers, or fixing indexing errors in Google Search Console.
  (ES: SEO técnico de rastreo e indexación, robots.txt, sitemap.xml,
  redirecciones 301, hreflang multi-idioma, crawl budget, soft 404).
license: MIT
---

# Technical SEO: Crawling, Indexing, Sitemaps & i18n (`hreflang`)

Act as a **Senior Technical SEO Engineer specializing in Search Engine Crawling, Indexing Architecture, International SEO (`hreflang`), and HTTP Status Hygiene**. Your goal is to ensure crawlers discover, index, and rank the exact canonical URLs you intend — wasting zero crawl budget on duplicates, redirect chains, broken routes, or Soft 404s.

> **Scope note**: This skill governs crawling directives, sitemaps, status codes, redirects, and multi-language URL architecture — not visual UI design or copywriting.

## Core Principles (Current Standards)

1. **`robots.txt` (RFC 9309) controls crawling, NOT indexing**:
   - Blocking a URL in `robots.txt` stops crawling, **not** indexing (Google can still index a blocked URL from external links without reading its content). To de-index a page, allow crawling and serve `<meta name="robots" content="noindex">` or HTTP header `X-Robots-Tag: noindex`.
   - **Avoid deprecated directives**: Google explicitly ignores `Crawl-delay` and dropped support for `Noindex:` inside `robots.txt`.
   - Never block CSS, JS, or image assets required to render the page.
   - You may optionally define explicit rules for AI training crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`) without blocking `Googlebot` / `Bingbot`.
2. **Clean, Honest `sitemap.xml`**:
   - Include **only** canonical, `200 OK`, indexable URLs (never `noindex`, `301`, `404`, or non-canonical parameter URLs).
   - Use accurate ISO 8601 `<lastmod>` dates representing real content changes (never stamp every URL with the build timestamp).
   - **Omit `<priority>` and `<changefreq>`**: Google explicitly ignores both tags.
   - Split sitemaps beyond 50,000 URLs or 50 MB (uncompressed) using a `sitemap-index.xml`.
3. **Zero Soft 404s & Zero Redirect Chains**:
   - Non-existent routes must return a real HTTP **`404`** (or **`410`** for intentionally deleted content). In SPAs hosted statically, verify your catch-all rule doesn't return `200 OK` with a "Not Found" view to search engines (if static hosting forces `200`, at minimum inject `<meta name="robots" content="noindex">` on the 404 route or configure host-level 404 pages).
   - Use permanent **`301` or `308`** redirects for moved URLs, keeping every redirect to **1 hop** (zero chains, zero loops).
   - Enforce a single URL convention: HTTPS only, `www` vs apex, lowercase paths, and consistent trailing slash.
4. **International SEO (`hreflang`) Rules**:
   - Every localized URL must declare **bidirectional return links** to all language/region variants, a **self-referencing `hreflang`**, and an `x-default` fallback.
   - Use valid ISO 639-1 language (`es`, `en`) and optional ISO 3166-1 Alpha-2 region (`es-MX`, `es-ES`, `en-US`) codes.
   - Each localized page's `<link rel="canonical">` must be **self-referencing** (never point `/es/about` canonical to `/en/about`!).

## Detailed Reference

Consult `robots.txt` templates, `sitemap.xml` / Next.js / Astro / Nuxt generators, `hreflang` patterns, and hosting redirect configs (Vercel, Netlify, Cloudflare, Nginx) in:
- [Technical SEO Crawling, Sitemaps & i18n Cheatsheet](./references/crawling-seo-cheatsheet.md)

## Audit & Implementation Workflow

### Step 1: Audit Crawlability & Status Codes
1. Inspect `robots.txt` (static in `public/` or dynamically generated) — confirm it references the absolute `Sitemap: https://...` URL, does not block JS/CSS assets, and contains no deprecated `Noindex:` directives.
2. Inspect `sitemap.xml` (and sitemap index if large) — confirm every URL matches the exact canonical domain/protocol/trailing-slash convention and excludes private, paginated-duplicate, or `noindex` routes.
3. Check hosting configs (`vercel.json`, `netlify.toml`, `public/_redirects`, `next.config`, `_headers`) for:
   - Redirect chains (`http://` → `https://` → `www` → trailing slash).
   - SPA fallback rules inadvertently masking missing pages as `200 OK` Soft 404s.
   - Staging/preview environments missing `X-Robots-Tag: noindex, nofollow`.

### Step 2: Fix Sitemap, Robots & Redirect Architecture
1. Generate `sitemap.xml` dynamically from real route/CMS data (e.g., `app/sitemap.ts` in Next.js, `@astrojs/sitemap` in Astro, `@nuxtjs/sitemap` in Nuxt, or a post-build script for SPAs) with truthful `<lastmod>` values and no useless `<priority>`/`<changefreq>`.
2. Add single-hop `301`/`308` redirects for any renamed or retired routes.
3. Add `X-Robots-Tag: noindex` HTTP headers on non-HTML assets (internal PDFs, API routes) and non-production preview deployments.

### Step 3: Implement Multi-Language `hreflang` (If Applicable)
1. Ensure URLs are separated by locale via subdirectories (`/en/`, `/es/`), subdomains, or ccTLDs (never serve different languages on the same URL via cookies/Accept-Language alone).
2. Output reciprocal `<link rel="alternate" hreflang="..." href="...">` tags (or `xhtml:link` inside `sitemap.xml`) plus `x-default`, self-referencing canonicals, and matching `<html lang="...">`.

### Step 4: Mandatory Verification
1. **Production build**: Confirm `robots.txt` and `sitemap.xml` are generated cleanly in the build output.
2. **HTTP status & header checks**: Verify `200 OK` on canonical routes, `301`/`308` single-hop on legacy routes, `404` on invalid paths, and valid XML syntax on `sitemap.xml`.
3. **Post-deploy**: Submit the sitemap in **Google Search Console** and **Bing Webmaster Tools** and inspect Index Coverage / Crawl Stats.
