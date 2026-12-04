# Senior Reference: Crawling, Sitemaps, Redirects & International SEO (`hreflang`)

Production templates for `robots.txt` (RFC 9309), `sitemap.xml`, HTTP status hygiene, and multi-language `hreflang`.

---

## 1. Modern `robots.txt` Template (RFC 9309)

```txt
# Allow all standard search engines to crawl public pages and render assets (JS/CSS/images)
User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /account/
Disallow: /search?

# Optional: Explicitly manage AI training crawlers without blocking Google Search (Googlebot)
# User-agent: GPTBot
# Disallow: /
#
# User-agent: ClaudeBot
# Disallow: /
#
# User-agent: Google-Extended
# Disallow: /

Sitemap: https://example.com/sitemap.xml
```

> **Current standard reminders**:
> - **Do NOT use `Noindex:` in `robots.txt`** (deprecated and ignored by Google). Use `<meta name="robots" content="noindex">` or HTTP header `X-Robots-Tag: noindex`.
> - **Do NOT rely on `Crawl-delay`** for Googlebot (Google ignores it; Bing/Yandex honor it).
> - Never disallow `/_next/static/`, `/assets/`, or `.js`/`.css` files needed to render the page.

---

## 2. Clean `sitemap.xml` Template

Include **only** canonical, `200 OK`, indexable URLs. Omit `<priority>` and `<changefreq>` (ignored by Google):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
    <lastmod>2026-04-12T10:00:00Z</lastmod>
  </url>
  <url>
    <loc>https://example.com/pricing</loc>
    <lastmod>2026-03-28T08:15:00Z</lastmod>
  </url>
</urlset>
```

### Framework Generators
- **Next.js App Router**: `app/sitemap.ts` and `app/robots.ts` (built-in MetadataRoute types).
- **Astro**: `@astrojs/sitemap` integration with `site: 'https://example.com'` in `astro.config.mjs`.
- **Nuxt**: `@nuxtjs/sitemap` / `@nuxtjs/robots`.

---

## 3. International SEO (`hreflang`) Pattern

Every localized page must link to **itself**, every alternate locale, and `x-default`, while keeping `<link rel="canonical">` **self-referencing**:

```html
<!-- On https://example.com/es/pricing -->
<html lang="es">
<head>
  <link rel="canonical" href="https://example.com/es/pricing" />
  <link rel="alternate" hreflang="en" href="https://example.com/en/pricing" />
  <link rel="alternate" hreflang="es" href="https://example.com/es/pricing" />
  <link rel="alternate" hreflang="es-MX" href="https://example.com/es-mx/pricing" />
  <link rel="alternate" hreflang="x-default" href="https://example.com/en/pricing" />
</head>
```

---

## 4. Single-Hop Redirects & Preview Noindex Configs

### Vercel (`vercel.json`)
```json
{
  "redirects": [
    { "source": "/old-blog/:slug", "destination": "/blog/:slug", "permanent": true }
  ]
}
```
*(Vercel automatically serves `X-Robots-Tag: noindex` on `.vercel.app` preview deployments.)*

### Netlify / Cloudflare Pages (`public/_redirects` & `public/_headers`)
```txt
# _redirects — always put 301 rules BEFORE any SPA fallback
/old-blog/*  /blog/:splat  301
```

```txt
# _headers — prevent indexing of PDFs or staging deploys
/*.pdf
  X-Robots-Tag: noindex, nofollow
```

---

## 5. Verification Commands (Cross-Platform)

```bash
# 1. Verify canonical route returns 200 OK
curl -sI https://example.com/pricing | head -n 5

# 2. Verify legacy route returns single-hop 301 or 308 (no redirect chain)
curl -sI https://example.com/old-pricing | grep -iE "HTTP/|location:"

# 3. Verify missing route returns real 404 (not 200 Soft 404)
curl -sI https://example.com/this-page-does-not-exist-404 | head -n 5

# 4. Inspect robots.txt and sitemap.xml
curl -s https://example.com/robots.txt
curl -s https://example.com/sitemap.xml | head -n 25
```
