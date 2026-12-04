# Senior Reference: Web Fonts (WOFF2), Resource Hints & Third-Party Scripts

Production patterns for eliminating font/network bottlenecks and neutralizing third-party script impact on LCP and INP.

---

## 1. Modern Self-Hosted WOFF2 `@font-face` Pattern

Ship **`.woff2` only** (never `.eot`, `.ttf`, `.otf`, `.svg`, or `.woff` v1). Prefer variable fonts when using 3+ weights, subset to required Unicode ranges, and pair with metric-override fallbacks:

```css
/* 1. Metric-matched fallback to prevent CLS on swap */
@font-face {
  font-family: 'Inter Fallback';
  src: local('Arial'), local('Helvetica Neue'), local('Segoe UI');
  size-adjust: 107%;
  ascent-override: 90%;
  descent-override: 22%;
  line-gap-override: 0%;
}

/* 2. Self-hosted WOFF2 variable font (latin subset) */
@font-face {
  font-family: 'Inter';
  src: url('/fonts/inter-var-latin.woff2') format('woff2');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA,
    U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215,
    U+FEFF, U+FFFD;
}

:root {
  --font-sans: 'Inter', 'Inter Fallback', system-ui, sans-serif;
}
```

### Framework Font Loaders (Zero Manual Setup)
- **Next.js**: `next/font/google` or `next/font/local` (auto self-hosts `.woff2` + auto-generates fallback metrics).
- **Nuxt**: `@nuxt/fonts` (auto self-hosts + fallback metrics via `fontaine`).
- **Vite / Astro / SvelteKit**: `@fontsource-variable/<font-name>` + local `.woff2` preload for the single above-the-fold font file.

---

## 2. Resource Hints Decision Table

| Hint | Exact Syntax | When to Use | Guardrail |
| :--- | :--- | :--- | :--- |
| **`preconnect`** | `<link rel="preconnect" href="https://cdn.example.com" crossorigin />` | Critical cross-origin host needed during initial paint (API, image CDN). | Max **2–4** origins; always add `crossorigin` for fonts/CORS fetches. |
| **`dns-prefetch`** | `<link rel="dns-prefetch" href="https://analytics.example.com" />` | Secondary cross-origin hosts used later on the page. | Cheap fallback; safe for non-critical third parties. |
| **`preload`** | `<link rel="preload" href="/fonts/hero.woff2" as="font" type="font/woff2" crossorigin />` | Late-discovered LCP image or primary above-the-fold font only. | Max **1–2** assets; unused preloads waste bandwidth and warn in DevTools. |
| **Speculation Rules** | `<script type="speculationrules">...</script>` | Prefetch/prerender likely next-page navigations (replaces deprecated `<link rel="prerender">`). | Use `"eagerness": "moderate"` and exclude auth/logout/mutation URLs. |

---

## 3. Third-Party Script Governance & Facades

### A. Script Loading Attributes
- **`defer`**: Downloads in parallel, executes in order after HTML parsing — default choice for non-module scripts.
- **`async`**: Downloads in parallel, executes immediately when ready — use only for independent analytics scripts.
- **Interaction / Idle loading**: Delay chat widgets (Intercom, Crisp, HubSpot) and feedback popups until the user clicks a launcher button, scrolls, or `requestIdleCallback` fires.

### B. Lightweight Video Facade Pattern (Replaces Heavy YouTube `<iframe>`)
A raw YouTube `<iframe>` loads ~800 KB–1.2 MB of JS even if the user never presses Play. Render a static poster + play button and swap in the `<iframe>` only on click (or use [`lite-youtube-embed`](https://github.com/paulirish/lite-youtube-embed)):

```html
<div class="video-facade" data-video-id="dQw4w9WgXcQ">
  <img
    src="/images/video-poster.webp"
    width="1280"
    height="720"
    alt="Watch product demo video"
    loading="lazy"
    decoding="async"
  />
  <button type="button" aria-label="Play product demo video">Play</button>
</div>
```

---

## 4. Cross-Platform Audit Commands

### macOS / Linux
```bash
# Detect render-blocking CSS @import, obsolete font formats, or synchronous third-party scripts
rg -n '@import\s+url\(|format\(["\x27](eot|truetype|opentype|woff|svg)["\x27]\)|<script[^>]+src="https?://' index.html src/ app/ public/

# Detect deprecated <link rel="prerender">
rg -n 'rel=["\x27]prerender["\x27]' index.html src/ app/
```

### Windows (PowerShell)
```powershell
Get-ChildItem -Path . -Recurse -Include *.html,*.css,*.scss,*.jsx,*.tsx,*.astro,*.vue | Select-String -Pattern '@import\s+url\(|format\([''"](eot|truetype|opentype|woff|svg)[''"]\)|rel=[''"]prerender[''"]'
```
