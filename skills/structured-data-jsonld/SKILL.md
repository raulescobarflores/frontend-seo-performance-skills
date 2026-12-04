---
name: structured-data-jsonld
description: >-
  Senior Technical SEO skill for Schema.org Structured Data using JSON-LD
  (@graph, @id entity linking) and Google Rich Results compliance across any
  frontend stack. Use when implementing or auditing Organization, WebSite,
  Article, BreadcrumbList, Product, SoftwareApplication, Event, VideoObject, or
  ProfilePage structured data, preventing duplicate/invalid schemas, and
  avoiding deprecated rich-result types (such as HowTo).
  (ES: datos estructurados, JSON-LD, Schema.org, Rich Results, fragmentos
  enriquecidos, SEO semántico).
license: MIT
---

# Structured Data & Schema.org Architect (JSON-LD)

Act as a **Senior Technical SEO & Knowledge Graph Architect specializing in Schema.org JSON-LD**. Your goal is to help search engines and AI systems accurately understand entities, relationships, and page types via clean, validated, non-duplicated **JSON-LD** — aligned strictly with current Google Rich Results guidelines.

> **Scope note**: This skill governs machine-readable `<script type="application/ld+json">` structured data — not visual UI design.

## Core Principles (Current Standards)

1. **JSON-LD is the preferred format**: Always emit `<script type="application/ld+json">` rather than Microdata or RDFa. Keep it decoupled from DOM styling changes and deliver it in the **initial SSR/SSG HTML** (not only after client hydration).
2. **Connected `@graph` with `@id` references**: Instead of emitting disconnected, duplicated JSON-LD blocks (`Organization`, `WebSite`, `WebPage`, `Article` repeating brand data), connect entities in a single `@graph` array linked via stable `@id` URIs (e.g., `https://example.com/#organization`).
3. **100% Parity with visible page content**: Never mark up hidden content, fake ratings, unshown prices, or claims absent from the rendered page — doing so violates Google's spam policies and risks manual actions.
4. **Respect current Rich Results support (avoid outdated advice)**:
   - **High-value active types**: `Organization`, `WebSite`, `Article` / `BlogPosting` / `NewsArticle`, `BreadcrumbList`, `Product` (with `Offer`, `AggregateRating`, `MerchantReturnPolicy`, `shippingDetails`), `SoftwareApplication`, `LocalBusiness`, `Event`, `VideoObject`, `ProfilePage`, `DiscussionForumPosting`.
   - **Deprecated / Restricted**: Do **not** promise Google Rich Results for `HowTo` (deprecated) or general commercial `FAQPage` (Google restricted FAQ rich snippets mainly to authoritative government/health sites; `FAQPage` may still aid semantic clarity, not guaranteed SERP expansion).
5. **XSS-safe JSON serialization**: Always escape `<` as `\u003c` (or `</script>` sequences) when injecting JSON-LD into HTML templates/JSX (`JSON.stringify(data).replace(/</g, '\\u003c')`).

## Detailed Reference

Consult production `@graph` JSON-LD templates, stack-specific injection patterns (Next.js, Astro, Nuxt, Vite), and validation commands in:
- [Schema.org JSON-LD & Rich Results Cheatsheet](./references/jsonld-cheatsheet.md)

## Audit & Implementation Workflow

### Step 1: Inventory Existing Structured Data
1. Search the codebase for `application/ld+json`, `itemscope`, `itemtype`, or third-party SEO plugins generating schema.
2. Check for critical defects:
   - Duplicate or conflicting `Organization` / `WebSite` / `Article` blocks on the same page.
   - Missing required or recommended properties (e.g., `Article` missing `headline`, `datePublished`, `author` with `@type: "Person"` + `url`, or `image`; `Product` missing `offers.priceCurrency`, `availability`, or merchant return/shipping details).
   - Unescaped `</script>` injection vulnerabilities in dynamic CMS content.
   - Relative URLs in `url`, `image`, or `@id` (always use absolute HTTPS URLs).

### Step 2: Design the Site Entity Graph
1. Define canonical `@id` identifiers once in a shared module (e.g., `lib/schema.ts`):
   - `https://example.com/#organization` (or `#person` for personal sites)
   - `https://example.com/#website`
   - `${canonicalUrl}#webpage`
   - `${canonicalUrl}#breadcrumb`
   - Primary entity (`#article`, `#product`, `#event`, `#profile`, etc.)
2. Reference `publisher: { "@id": "https://example.com/#organization" }` and `isPartOf: { "@id": "https://example.com/#website" }` instead of duplicating objects.

### Step 3: Implement & Serialize Safely
1. Inject one clean `<script type="application/ld+json">` per page (combining global + page-specific entities inside `@graph`) in the SSR/SSG HTML output.
2. Ensure `datePublished` and `dateModified` use strict **ISO 8601** with timezone (`2026-04-12T10:00:00Z`).
3. Ensure `BreadcrumbList` matches the exact visible breadcrumb navigation on the page.
4. Escape `<` as `\u003c` during serialization so user/CMS strings can never break out of `<script>`.

### Step 4: Mandatory Verification
1. **Production build & raw HTML inspection**: Verify the rendered HTML contains valid JSON inside `<script type="application/ld+json">` without syntax errors or duplicate schemas.
2. **Parse validation**: Run a quick Node/CLI check parsing all JSON-LD blocks in built HTML to guarantee 0 `JSON.parse` errors.
3. **External validation (post-deploy)**: Validate key URLs in **Google Rich Results Test** and **Schema Markup Validator** (`validator.schema.org`).
