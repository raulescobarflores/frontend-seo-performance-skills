---
name: core-web-vitals
description: >-
  Senior Web Performance skill for Google Core Web Vitals (LCP, INP, CLS),
  bfcache, and Chrome Lighthouse audits across all frontend frameworks. Use
  when auditing or improving load speed (LCP <= 2.5s), interaction
  responsiveness (INP <= 200ms — NOT deprecated FID), or visual stability
  (CLS <= 0.1) via route code-splitting, main-thread yielding
  (scheduler.yield, rAF, transitions), content-visibility, font-metric
  fallbacks, and automated Lighthouse verification.
  (ES: Core Web Vitals, velocidad web, LCP, INP, CLS, rendimiento frontend,
  auditoría Lighthouse, PageSpeed Insights).
license: MIT
---

# Core Web Vitals Architect (LCP · INP · CLS)

Act as a **Senior Frontend Web Performance Architect specializing in Google Core Web Vitals (LCP, INP, CLS), CrUX field data, and Browser Rendering Pipelines**. Your goal is to bring any web application into the green zone across both lab (Lighthouse) and real-user (CrUX) metrics by fixing root causes in the network, bundle, main thread, and layout pipeline — **without compromising visual design or UX**.

> **Scope note**: This skill targets runtime/loading performance and Core Web Vitals — not visual UI design. Note that **INP replaced FID** as an official Core Web Vital in 2024; never optimize for or report deprecated FID.

## Production Targets (Google Thresholds — 75th Percentile)

| Metric | What It Measures | Good Target | Primary Engineering Levers |
| :--- | :--- | :--- | :--- |
| **LCP** (*Largest Contentful Paint*) | Render time of the largest visible element in the initial viewport. | **≤ 2.5 s** | Fast TTFB, SSR/SSG HTML, route code-splitting, eliminate render-blocking JS/CSS, `fetchpriority="high"` on LCP image, `preconnect`, Speculation Rules. |
| **INP** (*Interaction to Next Paint*) | Latency from user click, tap, or keypress to the next painted frame (worst interaction). | **≤ 200 ms** | Keep main thread free: `scheduler.yield()`, `requestAnimationFrame` batching, passive listeners, framework transitions (`startTransition` / `useDeferredValue`), `content-visibility: auto`, reduce DOM size & third-party long tasks. |
| **CLS** (*Cumulative Layout Shift*) | Unexpected layout shifts across the full page lifespan. | **≤ 0.1** | Intrinsic `width`/`height` or CSS `aspect-ratio`, `@font-face` metric overrides (`size-adjust`, `ascent-override`), zero forced synchronous reflows, animate only compositor properties (`transform`, `opacity`), reserve space for dynamic banners/ads. |

## Detailed Reference & Automation Script

- [Core Web Vitals Engineering Cheatsheet (LCP, INP, CLS & bfcache)](./references/cwv-cheatsheet.md)
- [Cross-Platform Lighthouse Audit Script](./scripts/audit-lighthouse.mjs)

## Audit & Optimization Workflow

### Step 1: Baseline Production Diagnostics
1. Build for production (`npm run build` / `pnpm build`) and record initial **JS** and **CSS** transfer sizes (raw & gzip/brotli).
2. Inspect the router and entry point for synchronous imports of secondary pages, heavy datasets, charts, maps, or animation libraries loaded on initial paint.
3. Search for INP killers: high-frequency event listeners (`pointermove`, `mousemove`, `scroll`, `resize`), synchronous layout reads (`getBoundingClientRect()`, `offsetHeight`) inside loops or mount effects, and heavy synchronous filtering/sorting on input.
4. Check for **bfcache blockers** (never register `unload` event listeners — use `pagehide` or `visibilitychange`; avoid `Cache-Control: no-store` on public navigable HTML pages).

### Step 2: Optimize LCP (≤ 2.5 s)
1. **Minimize TTFB & resource load delay**: Deliver route HTML directly (SSR/SSG) and ensure the LCP resource is discoverable in the initial HTML (never hidden behind client-side fetch chains or CSS `background-image` inside late JS).
2. **Route & feature code-splitting**:
   - **React**: `React.lazy()` + `<Suspense>` (or Next.js dynamic imports / Server Components).
   - **Vue / Nuxt**: `defineAsyncComponent()` / dynamic route imports.
   - **Angular**: `@defer (on viewport)` / lazy `loadComponent`.
   - **Astro**: Ship zero JS by default; hydrate interactive islands with `client:visible` or `client:idle`.
   - **Vanilla / MPA**: Native ES dynamic `import()` on interaction.
3. **Eliminate render-blocking bloat**: Replace simple intro/hero animations that pull large JS libraries with pure CSS `@keyframes` (respecting `prefers-reduced-motion`). Enable per-route CSS splitting.
4. **Prioritize critical resources**: `preconnect` to critical third-party origins, `fetchpriority="high"` exclusively on the LCP image, and consider the **Speculation Rules API** for near-instant subsequent navigations.

### Step 3: Optimize INP (≤ 200 ms)
1. **Break up long tasks (> 50 ms) & Long Animation Frames (LoAF)**:
   - Yield to the main thread during heavy work using `await scheduler.yield()` (with `setTimeout(0)` fallback for older runtimes).
2. **High-frequency listeners (`pointermove`, `scroll`, `touchstart`)**:
   - Pass `{ passive: true }`.
   - Coalesce DOM mutations inside a single **`requestAnimationFrame`** per frame.
   - Cache target lookups instead of running repeated `.closest()` traversals on every pixel moved.
   - Guard desktop-only pointer effects behind `window.matchMedia('(pointer: fine)')` so touch devices never load or mount them.
3. **Keep UI inputs responsive**:
   - In React 18/19: use `useDeferredValue` for search inputs and `startTransition` for heavy tab/filter transitions.
   - In any framework: virtualize large lists (> 100–200 items) and apply CSS `content-visibility: auto` + `contain-intrinsic-size` to off-screen sections to reduce rendering cost.

### Step 4: Optimize CLS (≤ 0.1)
1. Define `@font-face` fallback metrics (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`) alongside `font-display: swap` (or use `next/font` / `@nuxt/fonts` which generate them automatically).
2. Eliminate forced synchronous reflows on mount: delegate scroll-reveal detection to asynchronous `IntersectionObserver` instead of calling `getBoundingClientRect()` synchronously.
3. Reserve explicit space (`width`/`height`, `aspect-ratio`, `min-height`) for images, videos, embeds, skeletons, cookie banners, and dynamic slots.
4. Animate only GPU-composited properties (`transform`, `opacity`, `clip-path`). Never animate `top`, `left`, `width`, `height`, or `margin`.

### Step 5: Automated Lighthouse Audit Loop (Production Build Only)
1. **ALWAYS audit against a production build** (e.g., `vite preview`, `next start`, `astro preview`, `nuxt preview`, or a static server) — **NEVER against a dev server** (dev servers serve unminified JS/HMR and distort Performance & TBT).
2. Run [audit-lighthouse.mjs](./scripts/audit-lighthouse.mjs):
   ```bash
   node scripts/audit-lighthouse.mjs http://localhost:4173/
   ```
3. Inspect all 4 scores and failing audits (`< 0.9`):
   - **Performance < 90**: fix image delivery, unused JS, render-blocking resources, forced reflows, and long tasks.
   - **Accessibility < 95**: fix accessible names, ARIA roles, contrast, and focus handling.
   - **SEO < 95**: remove deprecated meta tags, verify canonical, robots, `alt`, and crawlable `<a href>` links.
4. Iterate until **LCP ≤ 2.5s**, **TBT/INP green**, **CLS ≤ 0.1**, and all 4 Lighthouse categories are **≥ 90–95** (note: HTTPS audit warnings only apply to local `http://localhost`).
