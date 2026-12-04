# Senior Reference: Core Web Vitals (LCP, INP, CLS & bfcache)

Production engineering patterns to keep **LCP ≤ 2.5s**, **INP ≤ 200ms**, and **CLS ≤ 0.1** across any modern frontend stack.

---

## 1. LCP (Largest Contentful Paint ≤ 2.5s)

LCP breaks down into 4 sub-parts: **TTFB** → **Resource Load Delay** → **Resource Load Duration** → **Element Render Delay**. Optimize the largest bottleneck first.

### Route & Feature Code-Splitting Across Stacks
- **React**: `const AnalyticsView = lazy(() => import('./pages/Analytics'));` wrapped in `<Suspense>`.
- **Vue / Nuxt**: `const HeavyChart = defineAsyncComponent(() => import('./HeavyChart.vue'));`
- **Angular**: `@defer (on viewport) { <app-heavy-chart /> }`
- **Astro**: Hydrate islands lazily with `<InteractiveWidget client:visible />` or `client:idle`.
- **Vanilla / MPA**: `button.addEventListener('click', async () => { const mod = await import('./modal.js'); mod.open(); });`

### Speculation Rules API (Near-Instant Navigations)
Modern Chromium browsers support declarative prefetch/prerender rules (replaces deprecated `<link rel="prerender">`):

```html
<script type="speculationrules">
{
  "prerender": [
    {
      "where": {
        "and": [
          { "href_matches": "/*" },
          { "not": { "href_matches": "/logout" } },
          { "not": { "selector_matches": "[rel~=nofollow]" } }
        ]
      },
      "eagerness": "moderate"
    }
  ]
}
</script>
```
*(Use `"eagerness": "moderate"` to trigger on hover/pointerdown rather than eagerly prerendering every link.)*

---

## 2. INP (Interaction to Next Paint ≤ 200ms)

INP replaced FID in 2024 and measures the full interaction cycle: **Input Delay** + **Processing Duration** + **Presentation Delay**.

### Universal Main-Thread Yielding (`scheduler.yield()`)
Break up long tasks (> 50ms) so the browser can paint pending user interactions between chunks:

```js
export function yieldToMain() {
  if ('scheduler' in globalThis && typeof globalThis.scheduler.yield === 'function') {
    return globalThis.scheduler.yield();
  }
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function processBatch(items) {
  for (let i = 0; i < items.length; i++) {
    handleItem(items[i]);
    if (i % 50 === 0) await yieldToMain();
  }
}
```

### Non-Blocking Search & Filtering in React 18/19
```tsx
import { useState, useMemo, useDeferredValue, startTransition } from 'react';

const [query, setQuery] = useState('');
const deferredQuery = useDeferredValue(query);

const filtered = useMemo(() => {
  const q = deferredQuery.toLowerCase().trim();
  return items.filter((item) => item.title.toLowerCase().includes(q));
}, [items, deferredQuery]);

// Wrap heavy view/filter transitions:
const onSelectCategory = (id: string) => startTransition(() => setCategory(id));
```

### High-Frequency Listeners (`requestAnimationFrame` + Target Cache)
```js
const INTERACTIVE_SELECTOR = 'a,button,[role="button"],input,textarea';
let rafId = null;
let lastTarget = null;
let isInteractive = false;

const onPointerMove = (e) => {
  if (e.target !== lastTarget) {
    lastTarget = e.target;
    isInteractive = Boolean(e.target?.closest?.(INTERACTIVE_SELECTOR));
  }
  if (rafId === null) {
    rafId = requestAnimationFrame(() => {
      rafId = null;
      // Apply batched transform / state here (at most once per frame)
    });
  }
};

// Mount desktop-only pointer effects only on fine-pointer devices:
if (window.matchMedia('(pointer: fine)').matches) {
  window.addEventListener('pointermove', onPointerMove, { passive: true });
}
```

### Reduce Presentation Delay on Large Pages (`content-visibility`)
Skip layout and paint for off-screen below-the-fold sections:
```css
.below-fold-section {
  content-visibility: auto;
  contain-intrinsic-size: auto 600px;
}
```

---

## 3. CLS (Cumulative Layout Shift ≤ 0.1)

### Font-Metric Fallback Overrides
Prevent text reflow when a custom web font swaps in:
```css
@font-face {
  font-family: 'Brand Sans Fallback';
  src: local('Arial'), local('Helvetica Neue'), local('Segoe UI');
  size-adjust: 100%;
  ascent-override: 95%;
  descent-override: 24%;
  line-gap-override: 0%;
}

:root {
  --font-sans: 'Brand Sans', 'Brand Sans Fallback', system-ui, sans-serif;
}
```
*(In Next.js, `next/font` generates adjusted fallbacks automatically; for any font, tools like `@capsizecss/metrics` or `fontaine` compute exact values.)*

### Zero Forced Synchronous Reflows
- Never read `getBoundingClientRect()` / `offsetHeight` immediately after mutating styles in a loop (layout thrashing).
- Use asynchronous `IntersectionObserver` / `ResizeObserver` instead of synchronous mount measurements.
- Animate exclusively compositor properties (`transform`, `opacity`, `clip-path`). Never animate `top`, `left`, `width`, `height`, `margin`, or `padding`.

---

## 4. Back/Forward Cache (bfcache) Eligibility

Instant back/forward navigations dramatically improve real-user CrUX LCP and CLS:
- **Never use the `unload` event** (deprecated and breaks bfcache) — use `pagehide` or `visibilitychange` instead.
- Avoid `Cache-Control: no-store` on public navigable HTML pages (use `no-cache` or `max-age=0, must-revalidate` instead).
- Close open WebSockets / IndexedDB transactions on `pagehide` and reopen on `pageshow` (`event.persisted`).

---

## 5. Cross-Platform Diagnostic Commands

### macOS / Linux
```bash
# Audit largest emitted JS & CSS chunks
find dist -type f \( -name "*.js" -o -name "*.css" \) -exec ls -lhS {} + | head -n 20

# Detect forced reflow APIs, heavy listeners, or deprecated unload handlers
rg -n "getBoundingClientRect|offsetWidth|offsetHeight|addEventListener\(['\"](scroll|mousemove|pointermove|resize|unload)" src/ app/
```

### Windows (PowerShell)
```powershell
# Audit largest emitted JS & CSS chunks
Get-ChildItem -Path dist -Recurse -File -Include *.js,*.css | Sort-Object Length -Descending | Select-Object -First 20 Name, @{N='KB';E={[math]::Round($_.Length/1KB,1)}}

# Detect forced reflow APIs, heavy listeners, or deprecated unload handlers
Get-ChildItem -Path src -Recurse -Include *.js,*.jsx,*.ts,*.tsx,*.vue,*.svelte | Select-String -Pattern "getBoundingClientRect|offsetWidth|offsetHeight|addEventListener\(['""](scroll|mousemove|pointermove|resize|unload)"
```

### Real-User & Lab Diagnostics
- **PageSpeed Insights** (`https://pages.web.dev/`) — combines CrUX field metrics (LCP, INP, CLS) + Lighthouse lab trace.
- **Chrome DevTools → Performance → Live Metrics** — shows live local LCP, INP, CLS, and Long Animation Frames (LoAF).
- **`web-vitals` library** (`npm i web-vitals`) — collect real field metrics with attribution (`onLCP`, `onINP`, `onCLS`).
