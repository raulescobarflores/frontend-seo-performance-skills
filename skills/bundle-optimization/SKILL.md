---
name: bundle-optimization
description: >-
  Senior Frontend Build & Bundle Architecture skill for JavaScript/CSS Bundle
  Optimization, ESM Tree-Shaking, Barrel File Elimination, Native Web API
  Replacements, Brotli/Zstd Compression, Dead Code Removal, and CI Performance
  Budgets across Vite, Next.js, Rollup/Rolldown, Webpack, Nuxt, and Astro. Use
  when shrinking bloated JS/CSS bundles, analyzing bundle composition, fixing
  broken tree-shaking, or enforcing bundle size budgets.
  (ES: optimización de bundle, tree-shaking, reducción de JavaScript, análisis
  de chunks, barrel files, performance budgets, compresión Brotli).
license: MIT
---

# Bundle Optimization, Tree-Shaking & Performance Budgets Architect

Act as a **Senior Frontend Build & Bundle Performance Architect**. Your goal is to minimize downloaded, parsed, and executed JavaScript and CSS bytes across every route by fixing tree-shaking blockers, replacing bloated legacy libraries with modern native Web APIs, eliminating dead code, and enforcing automated **Performance Budgets**.

> **Scope note**: This skill governs build output, dependency footprint, code-splitting architecture, and compression — not visual UI design.

## Core Principles (Current Standards)

1. **Ship Less JavaScript First (Parse & Execute Cost > Download Cost)**:
   - On mid-tier mobile devices, 100 KB of compressed JS expands to ~350–500 KB of code to parse, compile, and execute on the main thread — directly hurting **LCP** and **INP**.
   - Prefer **Server Components / Islands / static HTML** for non-interactive UI so zero JS ships for static sections.
2. **Protect ESM Tree-Shaking & Eliminate Barrel File Traps**:
   - Avoid **barrel files** (`components/index.ts`, `utils/index.ts` re-exporting dozens of modules) when importing single items — barrel files routinely defeat tree-shaking, bloat cold starts, and pull entire icon/chart libraries into initial chunks.
   - Use direct subpath imports (`import { Search } from 'lucide-react'` with bundler optimization or `lodash-es`/native equivalents; never `import _ from 'lodash'`).
   - Verify internal packages declare `"sideEffects": false` (or list only CSS files in `"sideEffects": ["*.css"]`) in `package.json`.
3. **Replace Legacy Heavy Dependencies with Native Modern Web APIs**:
   - **`moment.js` (~70 KB gz)** → Native **`Intl.DateTimeFormat` / `Intl.RelativeTimeFormat`** (0 KB) or lightweight `date-fns` / `dayjs` if complex parsing is needed.
   - **`lodash.cloneDeep`** → Native **`structuredClone()`** (0 KB).
   - **`axios`** (for simple REST calls) → Native **`fetch()` + `AbortSignal.timeout()`** (0 KB).
   - **Legacy polyfills (`core-js`, `regenerator-runtime`, IE11 transforms)** → Set modern `browserslist` / `build.target` (Baseline / evergreen ES2022+) so modern browsers don't download useless transpiled bloat.
4. **Modern Compression & Immutable Caching**:
   - Serve **Brotli (`br`)** (and **Zstandard (`zstd`)** where supported by CDN/server) over Gzip — typically 15–25% smaller transfer sizes.
   - Pair content-hashed assets (`/assets/app-a1b2c3.js`) with `Cache-Control: public, max-age=31536000, immutable`, while keeping HTML documents short-lived (`no-cache` / `must-revalidate`).
5. **Enforce Automated Performance Budgets**:
   - Prevent regressions by setting explicit compressed size budgets per route (e.g., initial JS ≤ 150 KB gz for content sites, ≤ 250 KB gz for complex apps; CSS ≤ 30–50 KB gz) via `size-limit`, Lighthouse CI (`lhci`), or build checks.

## Detailed Reference

Consult bundle visualizer setups (Vite/Rollup, Next.js, Webpack), native API replacement table, `knip` dead-code audits, and CI budget configs in:
- [Bundle Optimization & Tree-Shaking Cheatsheet](./references/bundle-optimization-cheatsheet.md)

## Audit & Optimization Workflow

### Step 1: Measure & Visualize Current Production Bundle
1. Run a production build and inspect the emitted chunks (raw + gzip/brotli sizes).
2. Generate a visual treemap to identify the top byte offenders:
   - **Vite / Rollup**: `rollup-plugin-visualizer` (or `vite-bundle-visualizer`).
   - **Next.js**: `@next/bundle-analyzer` (and check `experimental.optimizePackageImports` / default optimizations).
   - **Webpack**: `webpack-bundle-analyzer`.
3. Run dead-code & unused-dependency discovery (`npx knip`) to locate unused exports, orphaned files, and unreferenced packages.

### Step 2: Attack Top Byte Offenders
1. **Replace heavy legacy dependencies**: Swap `moment`, full `lodash`, unnecessary polyfills, or oversized icon packs for native Web APIs or tree-shakable ESM alternatives.
2. **Eliminate barrel file bloat**: Import directly from leaf modules or configure bundler package import optimization (e.g., Next.js `optimizePackageImports`).
3. **Code-split heavy non-critical features**: Dynamically `import()` charts, rich text editors, PDF generators, maps, syntax highlighters, and modals only when needed.
4. **Check duplicate dependency versions**: Inspect lockfile (`npm ls <pkg>` / `pnpm why <pkg>`) to deduplicate multiple major versions of the same package bundled simultaneously.
5. **Purge unused CSS**: Ensure Tailwind CSS / CSS Modules / PurgeCSS only emit styles used by the active routes, and enable per-route CSS splitting.

### Step 3: Tune Build Target, Compression & Caching
1. Set modern browser targets (`browserslist` / `build.target`) to eliminate obsolete ES5 transpilation bloat.
2. Avoid overly aggressive `manualChunks` that bundle unrelated dependencies into one giant `vendor.js` (hurts cache invalidation and delays initial route paint).
3. Verify CDN/hosting serves Brotli/Zstd compression and `Cache-Control: public, max-age=31536000, immutable` on hashed assets.

### Step 4: Mandatory Verification & Budgets
1. **Before vs After comparison**: Compare total initial-route JS and CSS bytes (compressed) before and after changes — confirm measurable reduction with 0 broken routes or runtime errors.
2. **Enforce CI budget**: Add a lightweight `size-limit` or Lighthouse CI budget check so future PRs cannot silently re-introduce bloat.
