# Senior Reference: Meta Tags, Canonical URLs & Open Graph

Production reference for `<head>` metadata across search engines (Google, Bing), Google Discover, social scrapers (WhatsApp, LinkedIn, Slack, X/Twitter, Discord, Telegram, iMessage), and AI crawlers.

---

## 1. Production `<head>` Template

```html
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />

<!-- Core SEO Meta Tags -->
<title>Page Title with Primary Intent | Brand</title>
<meta name="description" content="Unique, clear 140-160 character summary explaining what the user will find on this exact page." />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
<link rel="canonical" href="https://example.com/exact-path" />

<!-- Icons & Theme -->
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="icon" href="/favicon-32x32.png" sizes="32x32" type="image/png" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
<meta name="theme-color" content="#0f172a" media="(prefers-color-scheme: dark)" />

<!-- Open Graph (WhatsApp, LinkedIn, Facebook, Slack, Discord, Telegram, iMessage) -->
<meta property="og:type" content="website" />
<meta property="og:url" content="https://example.com/exact-path" />
<meta property="og:title" content="Social Share Title" />
<meta property="og:description" content="Concise social card description." />
<meta property="og:image" content="https://example.com/og-image.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Accessible description of the preview image" />
<meta property="og:locale" content="en_US" />
<meta property="og:site_name" content="Brand Name" />

<!-- Article-only metadata (include ONLY when og:type="article") -->
<!--
<meta property="article:published_time" content="2026-04-12T00:00:00Z" />
<meta property="article:modified_time" content="2026-04-15T00:00:00Z" />
<meta property="article:author" content="Author Name" />
-->

<!-- X / Twitter Cards (X falls back to og:* for title/description/image if omitted) -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Social Share Title" />
<meta name="twitter:description" content="Concise social card description." />
<meta name="twitter:image" content="https://example.com/og-image.jpg" />
<meta name="twitter:image:alt" content="Accessible description of the preview image" />
```

> **Modern standard notes**:
> - **Do NOT add `<meta name="keywords">`**: Ignored by Google and Bing; leaks keyword strategy and flags SEO audits.
> - **`max-image-preview:large`**: Required for large image cards in Google Discover and rich search previews.
> - **`og:locale`**: Match the page's real language/region (`en_US`, `es_ES`, `es_MX`, `es_CL`, `pt_BR`, etc.). For multi-language pages, add `<meta property="og:locale:alternate" content="..." />`.

---

## 2. `og:image` Technical Specifications

| Property | Standard | Why It Matters |
| :--- | :--- | :--- |
| **Dimensions** | `1200 × 630 px` (`1.91:1`) | Universal ratio for LinkedIn, X (`summary_large_image`), Slack, Facebook, Discord, and WhatsApp without aggressive cropping. |
| **Format** | `.jpg` or `.png` (avoid `.svg`; avoid `.webp`/`.avif` for OG) | Several messaging & social crawlers (notably WhatsApp/iMessage/older scrapers) still reject SVG or fail on AVIF/WebP OG images. |
| **File size** | Ideally `< 150 KB`, hard cap `< 300 KB` | WhatsApp and messaging apps drop or time out on heavy preview images. |
| **URL** | Absolute `https://` URL | Relative URLs (`/og.jpg`) are ignored by many scrapers. |
| **Safe zone** | Keep ~80–120 px padding around text/logos | Prevents center-square thumbnails (WhatsApp/Slack compact previews) from clipping headlines. |

---

## 3. Framework-Specific Implementation Patterns

### Next.js (App Router)
```tsx
// app/layout.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://example.com'),
  title: { default: 'Brand', template: '%s | Brand' },
  description: 'Default site description.',
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Brand',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Brand preview' }],
  },
  twitter: { card: 'summary_large_image' },
};
```
In dynamic pages, export `async function generateMetadata({ params })` returning route-specific `title`, `description`, `alternates: { canonical: ... }`, and `openGraph`.

### Astro
Pass `title`, `description`, `canonical`, `ogImage`, and `ogType` as props to `BaseLayout.astro`, resolving absolute URLs with `new URL(Astro.url.pathname, Astro.site)`.

### Nuxt 3/4
```ts
useSeoMeta({
  title: 'Page Title',
  description: 'Page description',
  ogTitle: 'Page Title',
  ogDescription: 'Page description',
  ogImage: 'https://example.com/og-image.jpg',
  twitterCard: 'summary_large_image',
});
```

### Pure CSR SPA (Vite + React / Vue / Angular)
Because social scrapers do not run JavaScript:
1. Run a post-build script (`vite build && node scripts/generate-seo.mjs`) that reads `dist/index.html`, iterates over every static and dynamic route, escapes HTML entities (`&`, `"`, `<`, `>`), replaces `<title>`, `description`, `canonical`, `og:*`, and `twitter:*`, and writes `dist/<route>/index.html`.
2. In your SPA fallback hosting rule (Netlify, Vercel, Cloudflare Pages), ensure static files take precedence over `/* -> /index.html 200` (never use force `200!`).
3. On client-side navigation, remove conditional tags (`article:published_time`, `article:author`) when leaving article routes.

---

## 4. Verification Commands & External Validators

### Inspect Raw HTML Without JavaScript (macOS / Linux)
```bash
# Against a built static route
grep -E '<title>|canonical|name="description"|property="og:|name="twitter:' dist/blog/example-post/index.html

# Against a running production preview server
curl -s http://localhost:4173/blog/example-post | grep -E '<title>|canonical|og:|twitter:'
```

### Inspect Raw HTML (Windows PowerShell)
```powershell
Select-String -Path "dist\blog\example-post\index.html" -Pattern '<title>|canonical|name="description"|property="og:|name="twitter:'
```

### External Validators (Post-Deploy)
- **OpenGraph.xyz** (`https://www.opengraph.xyz/`) — preview across LinkedIn, X, Discord, and Facebook.
- **LinkedIn Post Inspector** (`https://www.linkedin.com/post-inspector/`) — validates tags and clears LinkedIn's cache.
- **Meta Sharing Debugger** (`https://developers.facebook.com/tools/debug/`) — validates Open Graph (also used by WhatsApp).
- **Google Search Console → URL Inspection** — checks Google's selected canonical and rendered HTML.
