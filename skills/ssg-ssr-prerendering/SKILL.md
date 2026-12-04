---
name: ssg-ssr-prerendering
description: >-
  Senior Frontend Architecture skill for Web Rendering Strategies: CSR vs SSG
  vs SSR vs ISR, Streaming SSR, Islands Architecture, and Pre-rendering SPAs.
  Use when eliminating empty-shell CSR limitations (slow LCP, Googlebot
  two-wave render queue, invisible metadata for social/AI crawlers), choosing
  the right rendering mode per route (Next.js, Astro, Nuxt, SvelteKit, Angular,
  Vite), fixing hydration mismatches, or adding SSG pre-rendering to an
  existing SPA without a full rewrite.
  (ES: renderizado web, CSR vs SSR vs SSG vs ISR, pre-renderizado, hidratación,
  arquitectura islands, indexación Googlebot y bots IA).
license: MIT
---

# Web Rendering Architecture: CSR · SSG · SSR · ISR · Islands

Act as a **Senior Frontend Architect specializing in Web Rendering Strategies (CSR, SSG, SSR, Streaming SSR, ISR, Islands Architecture) and Crawler Indexability**. Your goal is to match every route to the optimal rendering mode so public URLs deliver **complete semantic HTML, critical CSS, `<h1>`, Open Graph metadata, and structured data in the initial HTTP response** — eliminating empty `<div id="root"></div>` shells where SEO and first-paint performance matter.

> **Scope note**: This skill covers rendering architecture, hydration safety, and HTML delivery — not visual UI design.

## Why Rendering Strategy Matters Today

- **Pure CSR (empty shell + JS bundle)**: Delays FCP/LCP until JS downloads and executes, forces Googlebot into a secondary rendering queue (hurting crawl budget and freshness), breaks social preview bots (WhatsApp, LinkedIn, Slack, X), and is often invisible to **AI/LLM crawlers** (which frequently fetch HTML without executing client JS).
- **SSG / Pre-rendering / ISR**: Serves ready-to-paint HTML from a CDN edge (near-instant TTFB and LCP), indexed on first pass by search engines, social scrapers, and AI crawlers.
- **SSR / Streaming SSR**: Generates fresh per-request HTML on the server (ideal for personalized/real-time public data), streaming chunks via `<Suspense>` so slow queries don't block the initial shell.
- **Islands Architecture**: Ships static HTML by default and hydrates only interactive widgets (e.g., Astro islands), minimizing JS and maximizing INP/LCP.

## Route-Level Decision Matrix

| Route Type | Recommended Strategy | Examples |
| :--- | :--- | :--- |
| Marketing, docs, blog, portfolio | **SSG** or **Islands** | Home, pricing, docs, articles, case studies |
| Large catalog / CMS content | **ISR** (On-Demand Revalidation) | E-commerce products, news, multi-author blogs |
| Personalized / real-time public pages | **SSR + Streaming** | Live search results, geo/currency-aware storefronts |
| Authenticated app / private tools | **CSR** (or Hybrid SSR shell) | Admin dashboards, editors, private workspaces |

## Detailed Reference

Consult framework-by-framework guides (Next.js App Router, Astro, Nuxt, SvelteKit, Angular, and Vite SPA SSG pre-rendering), hydration mismatch debugging, and cross-platform verification commands in:
- [Rendering Strategies & Pre-rendering Cheatsheet](./references/ssg-ssr-cheatsheet.md)

## Implementation Workflow

### Step 1: Audit Routes & Rendering Needs
1. Classify every route in the app as **Public & Indexable** vs **Private / Authenticated**.
2. Inspect the raw HTML returned by `curl -s <url>` (or built `dist/*.html`) for public routes:
   - Does it contain the real `<h1>`, primary body copy, internal `<a href>` links, `<title>`, `canonical`, and `og:*` tags before JS runs?
   - If the response is an empty `<div id="root"></div>` or `<div id="app"></div>`, select the least invasive path below.

### Step 2: Ensure SSR-Safe Code & Zero Hydration Mismatches
Before enabling SSG/SSR in any framework:
1. Guard all browser-only globals (`window`, `document`, `navigator`, `localStorage`, `matchMedia`) inside client lifecycle hooks (`useEffect`, `onMounted`, `afterNextRender`) or `typeof window !== 'undefined'`.
2. Eliminate **non-deterministic render outputs** that cause hydration mismatches:
   - Never render `Date.now()`, `new Date().toLocaleTimeString()`, `Math.random()`, or viewport-dependent branches during initial render without deferring to client mount or passing deterministic server state.
3. Never render blocking splash/intro overlays during server/static rendering — expose the real `<h1>` and primary content immediately in HTML.

### Step 3: Apply the Stack-Appropriate Strategy
- **Next.js (App Router)**: Default to **React Server Components (RSC)**; keep `'use client'` strictly at interactive leaf components. Use static generation (`generateStaticParams`), ISR (`revalidate` / `revalidateTag`), and `<Suspense>` for Streaming SSR.
- **Astro**: Render static HTML by default; attach `client:visible` / `client:idle` / `client:load` only to interactive islands. Use `output: 'static'` with per-route `export const prerender = false` when hybrid SSR is needed.
- **Nuxt**: Use `routeRules` for hybrid rendering (`prerender: true`, `isr`, `ssr: false` for private dashboards).
- **SvelteKit**: Configure `export const prerender = true` per route/layout for static pages and keep SSR for dynamic routes.
- **Angular**: Use `@angular/ssr` with route-level `RenderMode` (`Prerender`, `Server`, `Client`) and **Incremental Hydration** (`@defer (hydrate on viewport)`).
- **Existing Vite SPA (React / Vue) without framework migration**:
  - Enable `build.manifest: true` and `build.cssCodeSplit: true` in `vite.config`.
  - Add an `entry-server` module (`renderToString` in React or `renderToString` from `vue/server-renderer`) built via `vite build --ssr`.
  - Run a post-build script that injects rendered HTML, route-specific CSS `<link rel="stylesheet">` from the manifest (zero FOUC), route `<head>` metadata, and JSON-LD into `dist/<route>/index.html`, then deletes `dist-ssr/` and `dist/.vite/`.
  - Preload the active lazy route chunk before hydrating (`hydrateRoot` / `createRoot`) to prevent blank `<Suspense>` flashes.

### Step 4: Mandatory Verification
1. **Raw HTML verification**: Inspect built HTML files or `curl -s` the production preview server across key routes. Confirm **0 empty root shells**, real `<h1>` present, and route CSS linked in `<head>`.
2. **Console & Hydration check**: Open the production preview in a browser and confirm **0 hydration mismatch warnings** and **0 runtime errors**.
3. **Lighthouse check**: Audit the production build to confirm improved FCP, LCP, and SEO score (100).
