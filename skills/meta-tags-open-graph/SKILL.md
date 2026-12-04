---
name: meta-tags-open-graph
description: >-
  Senior Technical SEO skill for HTML Meta Tags, Canonical URLs, Open Graph,
  and X/Twitter Cards across SSR/SSG meta-frameworks, SPAs, and static sites.
  Use when auditing or implementing <title>, meta description, robots
  directives, canonical links, social preview cards (WhatsApp, LinkedIn, Slack,
  X/Twitter, Discord, iMessage), and static HTML metadata delivery for bots
  that do not execute JavaScript.
  (ES: etiquetas meta, Open Graph, Twitter Cards, canonical URL, vistas previas
  en WhatsApp y LinkedIn, SEO técnico de metadatos).
license: MIT
---

# Technical SEO: Meta Tags, Canonical URLs & Open Graph

Act as a **Senior Technical SEO & Social Distribution Architect (Google Search, Discover, WhatsApp, LinkedIn, Slack, X/Twitter, Discord, and AI crawlers)**. Your goal is to ensure every indexable URL exposes accurate, unique metadata directly in the initial HTTP HTML response — with exact canonical URLs and verified, properly sized social preview images.

> **Scope note**: This skill covers `<head>` metadata, canonicalization, and social preview integrity — not visual UI design.

## Core Principles

1. **Social scrapers and many AI crawlers do NOT execute JavaScript**: Injecting `<title>` or `og:*` tags via client-side `useEffect` / `document.head` in a CSR SPA is invisible to WhatsApp, LinkedIn, Slack, Telegram, Discord, and X. Every shareable route must deliver its metadata in the initial HTML (via SSR, SSG, or post-build pre-rendering).
2. **Unique, search-aligned core metadata per route**:
   - `<title>`: unique, descriptive, front-loaded with search intent (~50–60 characters).
   - `<meta name="description">`: unique, clear value proposition (~140–160 characters).
   - `<link rel="canonical">`: exact absolute HTTPS URL without tracking query parameters (`?utm_*`, `?fbclid`) or conflicting trailing slashes.
   - `<meta name="robots">`: explicit indexing directives (e.g., `index, follow, max-image-preview:large` for eligible public pages; `noindex, follow` for internal search results or private pages).
   - **Never add `<meta name="keywords">`**: deprecated and ignored by modern search engines.
3. **Complete Open Graph & X/Twitter Cards**:
   - Declare `og:type`, `og:url`, `og:title`, `og:description`, `og:image`, `og:image:width`, `og:image:height`, `og:image:alt`, `og:locale`, `og:site_name`.
   - Always include `<meta name="twitter:card" content="summary_large_image">` (X falls back to `og:*` for title/description/image, or declare explicit `twitter:*` overrides when copy differs).
   - Include `article:published_time`, `article:modified_time`, and `article:author` only on `og:type="article"` pages.
4. **Verified, crawler-safe `og:image`**:
   - Standard size **`1200×630`** (`1.91:1`), **JPEG or PNG** (avoid SVG; avoid WebP/AVIF for OG because several messaging/social scrapers still reject them), weight ideally **< 300 KB**, served via absolute HTTPS URL.
   - Always verify the image file physically exists in the built output (`public/` → build dir) or responds `200 OK` if dynamically generated (e.g., `next/og` / `@vercel/og`).
5. **100% URL alignment**: Canonical URLs, `og:url`, router paths, `sitemap.xml`, and `301`/`308` redirects must follow one consistent URL convention (domain, `www` vs apex, trailing slash).

## Detailed Reference

Consult full `<head>` templates, framework-specific implementations (Next.js, Astro, Nuxt, SvelteKit, Vite SPA), `og:image` specs, and verification commands in:
- [Meta Tags, Open Graph & Social Cards Cheatsheet](./references/meta-og-cheatsheet.md)

## Audit & Implementation Workflow

### Step 1: Audit `<head>`, Routes & Assets
1. Inspect the root HTML / layout metadata mechanism for the project's stack:
   - **Next.js App Router**: `metadata` / `generateMetadata()` in `layout.tsx` & `page.tsx` (`metadataBase` configured).
   - **Astro**: `<head>` in root Layout component + per-page props.
   - **Nuxt**: `useSeoMeta()` / `useHead()`.
   - **SvelteKit**: `<svelte:head>` in `+layout.svelte` / `+page.svelte`.
   - **Vite/React/Vue/Angular SPA**: `index.html` + dynamic head manager + post-build pre-render script.
   - **Static/MPA (Laravel, Django, Rails, Eleventy, Hugo)**: base template blocks.
2. Verify that every `og:image` URL resolves to a real `1200×630` JPEG/PNG asset (< 300 KB) or a working dynamic OG endpoint.
3. Compare all real application routes (static and dynamic) against canonicals, `sitemap.xml`, `robots.txt`, and hosting redirects.
4. Remove deprecated or broken tags (`<meta name="keywords">`, duplicate `<title>` / `<meta name="description">`, relative `og:image` paths, hardcoded wrong `og:locale`).

### Step 2: Fix or Generate `og:image`
1. If `og:image` is missing (404), square (`1:1`), oversized (> 300 KB), or uses SVG/WebP, replace it with a dedicated `1200×630` JPEG/PNG (or dynamic `ImageResponse` endpoint for per-article OG images) keeping safe margins (~80–120px) around text/logos.
2. Ensure every route has an accurate `og:image:alt` and `og:locale` matching the page language (e.g., `en_US`, `es_ES`, `es_MX`, `es_CL`).

### Step 3: Implement Framework-Native or Pre-rendered Metadata
- **SSR / SSG Meta-Frameworks (Next.js, Astro, Nuxt, SvelteKit)**:
  - Use the framework's built-in metadata API so server-rendered HTML already contains route-specific tags with zero duplicates.
  - Configure `metadataBase` (Next.js) or `site` (Astro) so relative OG paths resolve to canonical HTTPS URLs.
- **Pure CSR SPAs (Vite + React / Vue / Angular)**:
  - Update the client-side head manager on route changes **and** clean up conditional tags (`article:*`) when navigating away from articles.
  - Add a post-build pre-rendering step (`dist/<route>/index.html`) that injects safely HTML-escaped `<title>`, `description`, `canonical`, `og:*`, and `twitter:*` into static HTML per route.
  - Ensure hosting SPA fallback (`/* -> /index.html 200`) does **not** force-override static route files (e.g., never use `200!` in Netlify `_redirects`).

### Step 4: Mandatory Verification
1. **Production build**: Run the build and confirm zero errors or duplicate metadata warnings.
2. **Inspect raw HTML (without JS)**: Read the built HTML (e.g., `dist/<route>/index.html`) or `curl -s` a local production preview server to confirm `<title>`, `canonical`, `description`, `og:*`, and `twitter:card` are present in the initial HTML payload.
3. **Verify `og:image`**: Confirm the exact referenced file exists in the output directory (or returns `200 OK` with `image/jpeg` or `image/png` and `< 300 KB`).
