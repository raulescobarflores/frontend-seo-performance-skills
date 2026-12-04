# Senior Reference: Bundle Optimization, Tree-Shaking & Performance Budgets

Practical patterns for shrinking JS/CSS payloads across Vite, Rollup/Rolldown, Next.js, Nuxt, Astro, and Webpack.

---

## 1. Replace Heavy Legacy Dependencies with Native Modern Web APIs

| Legacy Dependency | Typical Size (gzip) | Modern Native Replacement (0 KB) or Lean Alternative |
| :--- | :--- | :--- |
| `moment` (+ locales) | ~70–250 KB | Native `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat` (or `date-fns` / `dayjs` if complex parsing needed). |
| `lodash.cloneDeep` | ~15 KB | Native `structuredClone(obj)`. |
| Full `lodash` (`import _ from 'lodash'`) | ~25 KB | Native ES2022–2025 (`Object.groupBy`, `Array.prototype.toSorted`, `Set` methods) or `lodash-es` per-function imports. |
| `axios` (basic REST) | ~14 KB | Native `fetch()` + `AbortSignal.timeout(ms)` + `URLSearchParams`. |
| `uuid` (v4) | ~3 KB | Native `crypto.randomUUID()`. |
| `classnames` / heavy CSS helpers | Varies | Tiny `clsx` (~0.3 KB) or template literals. |

---

## 2. Bundle Analysis & Dead-Code Tooling

### Vite / Rollup
```js
// vite.config.js
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    visualizer({ filename: 'stats.html', gzipSize: true, brotliSize: true }),
  ],
  build: {
    target: 'es2022', // Avoid bloated legacy ES5 polyfills
    cssCodeSplit: true,
  },
});
```

### Next.js
```ts
// next.config.ts
import bundleAnalyzer from '@next/bundle-analyzer';

const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === 'true' });

export default withBundleAnalyzer({
  experimental: {
    // Prevents barrel-file bloat on large icon/utility packages
    optimizePackageImports: ['lucide-react', 'date-fns', '@heroicons/react'],
  },
});
```
Run with `ANALYZE=true npm run build`.

### Dead Code & Unused Dependency Discovery (`knip`)
```bash
# Finds unused files, unused exports, and unused package.json dependencies
npx knip
```

---

## 3. Avoiding Barrel File & Tree-Shaking Traps

```ts
// ❌ Barrel import that can defeat tree-shaking in some bundlers
import { Button } from '@/components';

// ✅ Direct leaf module import
import { Button } from '@/components/Button';
```

In internal libraries / monorepo packages, enable tree-shaking explicitly in `package.json`:
```json
{
  "sideEffects": ["*.css", "*.scss"]
}
```

---

## 4. Automated Performance Budgets in CI

### Suggested Starting Compressed Budgets (Initial Route)
- **Content / Marketing / Docs**: Initial JS ≤ **100–150 KB** (brotli/gzip), Initial CSS ≤ **30 KB**.
- **Interactive Web App / SaaS**: Initial JS ≤ **200–250 KB** (brotli/gzip), Initial CSS ≤ **50 KB**.

### `size-limit` Example (`package.json`)
```json
{
  "size-limit": [
    { "name": "Initial JS bundle", "path": "dist/assets/index-*.js", "limit": "150 KB", "brotli": true },
    { "name": "Initial CSS bundle", "path": "dist/assets/index-*.css", "limit": "35 KB", "brotli": true }
  ],
  "scripts": {
    "size": "size-limit"
  }
}
```

---

## 5. Immutable Asset Caching & Compression Headers

- **Hashed static assets** (`/assets/*-[hash].js`, `.css`, `.woff2`, `.avif`):
  ```http
  Cache-Control: public, max-age=31536000, immutable
  ```
- **HTML entry documents** (`index.html`, SSR responses):
  ```http
  Cache-Control: public, max-age=0, must-revalidate
  ```
- Ensure your CDN/server negotiates **Brotli (`br`)** (and **Zstandard (`zstd`)** where available) ahead of Gzip.
