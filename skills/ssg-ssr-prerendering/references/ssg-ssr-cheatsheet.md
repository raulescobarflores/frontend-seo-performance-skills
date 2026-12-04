# Senior Reference: Web Rendering Strategies (CSR · SSG · SSR · ISR · Islands)

Stack-agnostic guide for choosing and implementing the right rendering mode per route while maintaining zero hydration mismatches and optimal crawlability.

---

## 1. Rendering Spectrum Comparison

| Strategy | Initial HTTP Response | Search & AI Crawlers | Social Scrapers (OG) | Initial LCP | Best Fit |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CSR** (Empty shell) | `<div id="root"></div>` + JS | Two-wave render queue; many AI bots skip JS | Broken for dynamic routes | Slow (waits for JS download & execution) | Authenticated dashboards, internal tools. |
| **SSG** (Build-time HTML) | Full HTML + CSS + `<h1>` + `og:*` | Instant first-pass indexing | Perfect per route | Fastest (CDN edge HTML) | Docs, blogs, marketing sites, portfolios. |
| **ISR** (Incremental Static) | Cached static HTML, revalidated on time/tag | Instant first-pass indexing | Perfect per route | Very fast (CDN cached) | Large catalogs, CMS sites, e-commerce listings. |
| **SSR + Streaming** | Per-request streamed HTML | Instant first-pass indexing | Perfect per route | Fast (depends on TTFB) | Personalized storefronts, live search, real-time public pages. |
| **Islands Architecture** | Static HTML + selective widget hydration | Instant first-pass indexing | Perfect per route | Fastest + minimal JS (great INP) | Content-heavy sites with isolated interactive widgets. |

---

## 2. Framework-Native Recipes

### Next.js (App Router)
- **Default to Server Components** (zero client JS shipped for static UI/data fetching).
- **Static + ISR**: export `generateStaticParams()` and use `revalidateTag()` / `revalidatePath()` for on-demand cache invalidation.
- **Streaming SSR**: wrap slow async Server Components in `<Suspense fallback={<Skeleton />}>` so shell + `<h1>` stream immediately.

### Astro (Islands Architecture)
- Pages render to zero-JS HTML by default.
- Hydrate interactive components selectively:
  - `client:load` — critical above-the-fold interactivity only.
  - `client:idle` — lower-priority interactivity after main thread is idle.
  - `client:visible` — hydrate only when scrolled into view.
- Mix static and SSR routes with `export const prerender = false` on dynamic endpoints/pages.

### Nuxt (Hybrid Rendering via `routeRules`)
```ts
// nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/': { prerender: true },
    '/blog/**': { isr: 3600 },
    '/products/**': { ssr: true },
    '/app/**': { ssr: false }, // Private authenticated SPA section
  },
});
```

### Angular (`@angular/ssr` + Incremental Hydration)
- Configure route-level `RenderMode.Prerender`, `RenderMode.Server`, or `RenderMode.Client` in `app.routes.server.ts`.
- Pair `provideClientHydration(withIncrementalHydration())` with `@defer (hydrate on viewport)` for partial hydration.

---

## 3. Adding SSG Pre-rendering to an Existing Vite SPA (React / Vue)

When migrating to a meta-framework isn't warranted, convert a Vite SPA into real SSG while keeping client code-splitting:

### A. `vite.config.js` — Enable Manifest & Per-Route CSS
```js
export default defineConfig({
  plugins: [react()], // or vue()
  build: {
    cssCodeSplit: true,
    manifest: true,
  },
});
```

### B. `src/entry-server.jsx` — Server Render Entry (Never Bundled to Client)
```jsx
import { renderToString } from 'react-dom/server';
import Home from './pages/Home';
import Pricing from './pages/Pricing';

const ROUTE_MAP = {
  '/': { Component: Home, entryModule: 'src/pages/Home.jsx' },
  '/pricing': { Component: Pricing, entryModule: 'src/pages/Pricing.jsx' },
};

export function renderRoute(pathname = '/') {
  const match = ROUTE_MAP[pathname] || ROUTE_MAP['/'];
  const html = renderToString(<match.Component />);
  return { html, entryModule: match.entryModule };
}
```
*(In Vue, use `renderToString` from `vue/server-renderer` with `createSSRApp`.)*

### C. `src/main.jsx` — Preload Active Lazy Chunk Before Hydrating (Zero Flash)
```jsx
import { StrictMode } from 'react';
import { hydrateRoot, createRoot } from 'react-dom/client';
import App, { preloadInitialRoute } from './App';

const rootEl = document.getElementById('root');

preloadInitialRoute(window.location.pathname).finally(() => {
  const app = (
    <StrictMode>
      <App />
    </StrictMode>
  );
  if (rootEl.hasChildNodes()) {
    hydrateRoot(rootEl, app);
  } else {
    createRoot(rootEl).render(app);
  }
});
```

### D. Post-Build Pipeline (`package.json`)
```json
{
  "scripts": {
    "build": "vite build && vite build --ssr src/entry-server.jsx --outDir dist-ssr && node scripts/prerender.mjs"
  }
}
```
Your `scripts/prerender.mjs` should:
1. Inject rendered HTML into `<div id="root">...</div>` for every route (including `/`).
2. Read `dist/.vite/manifest.json` and inject `<link rel="stylesheet" crossorigin href="/...">` for the route's CSS chunk (zero FOUC).
3. Inject route `<title>`, `description`, `canonical`, `og:*`, and JSON-LD.
4. Remove temporary `dist-ssr/` and `dist/.vite/` before deployment.

---

## 4. Hydration Mismatch Checklist

1. Never read `window`, `document`, `localStorage`, or `navigator` during render.
2. Never embed non-deterministic values (`Date.now()`, `Math.random()`, browser-timezone formatted dates) directly into server-rendered JSX/templates without passing a fixed server value or deferring to client mount.
3. Ensure valid HTML nesting (e.g., never nest `<p>` inside `<p>`, `<a>` inside `<a>`, or `<div>` inside `<p>` — browsers auto-repair invalid HTML, causing immediate hydration mismatches).

---

## 5. Cross-Platform Verification Commands

### macOS / Linux
```bash
# Confirm NO built index.html has an empty root shell (should output 0 matches)
rg '<div id="(root|app)"></div>' dist/ -g "*.html"

# Confirm every pre-rendered route exposes an <h1> in raw HTML
rg "<h1[^>]*>" dist/ -g "*.html"
```

### Windows (PowerShell)
```powershell
# Confirm NO built index.html has an empty root shell
Get-ChildItem -Path dist -Recurse -Filter *.html | Select-String -Pattern '<div id="(root|app)"></div>'

# Confirm every pre-rendered route exposes an <h1> in raw HTML
Get-ChildItem -Path dist -Recurse -Filter *.html | Select-String -Pattern "<h1[^>]*>"
```
