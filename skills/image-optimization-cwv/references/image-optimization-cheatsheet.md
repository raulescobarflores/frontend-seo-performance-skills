# Senior Reference: Image Optimization, AVIF/WebP, `srcset` & CWV

Production reference for minimizing image bytes, accelerating LCP (≤ 2.5s), and eliminating CLS (= 0) across any frontend stack.

---

## 1. Modern Format & Size Matrix

| Image Type | Preferred Format | Responsive Widths (`srcset`) | Quality Target | Byte Budget |
| :--- | :--- | :--- | :--- | :--- |
| **Vector logos / UI icons** | **SVG** (minified with SVGO) | Vector (1 file) | N/A | `< 5 KB` |
| **Raster icons** (16–64px) | WebP / AVIF (`1x`, `2x`) | `96w`, `192w` | WebP 85 / AVIF 65 | `< 8 KB` |
| **Avatars / portrait cards** | **AVIF** + WebP fallback | `320w`, `640w`, `960w` | AVIF 55–65 / WebP 80 | `20–80 KB` |
| **16:9 card covers / editorial** | **AVIF** + WebP fallback | `480w`, `960w`, `1280w` | AVIF 55–65 / WebP 80 | `25–90 KB` |
| **Full-bleed Hero (LCP)** | **AVIF** + WebP fallback | `640w`, `1280w`, `1920w` | AVIF 55–65 / WebP 78–82 | `< 130 KB` |
| **Open Graph (`og:image`)** | **JPEG** or **PNG** (`1200×630`) | Fixed `1200×630` | JPEG q85 | `< 150 KB` |
| **Animated demos / loops** | **`<video>` MP4 + WebM** (never GIF) | `720p` / `1080p` | CRF 26–30 | 80–90% smaller than GIF |

---

## 2. Standard HTML & Framework Patterns

> **Attribute casing note**:
> - **HTML / Vue / Astro / Svelte / Angular**: lowercase `srcset`, `fetchpriority="high"`.
> - **React 19 JSX**: camelCase `srcSet`, `fetchPriority="high"`.

### A. Modern `<picture>` with AVIF → WebP Fallback (LCP Hero)
```html
<picture>
  <source
    type="image/avif"
    srcset="/images/hero-640.avif 640w, /images/hero-1280.avif 1280w, /images/hero-1920.avif 1920w"
    sizes="100vw"
  />
  <source
    type="image/webp"
    srcset="/images/hero-640.webp 640w, /images/hero-1280.webp 1280w, /images/hero-1920.webp 1920w"
    sizes="100vw"
  />
  <img
    src="/images/hero-1280.webp"
    width="1280"
    height="720"
    alt="Descriptive hero alternative text"
    fetchpriority="high"
    decoding="async"
  />
</picture>
```

### B. Below-the-Fold Responsive Image (Cards / Galleries)
```html
<img
  src="/images/card-960.webp"
  srcset="/images/card-480.webp 480w, /images/card-960.webp 960w"
  sizes="auto, (max-width: 768px) 92vw, 420px"
  width="960"
  height="540"
  alt="Card subject description"
  loading="lazy"
  decoding="async"
/>
```
*(Modern browsers support `sizes="auto"` for `loading="lazy"` images with explicit `width`/`height`; including the explicit media-query list after `auto,` acts as a clean fallback for older engines.)*

### C. Framework-Native Optimizers (Prefer Over Manual Scripts)
- **Next.js (`next/image`)**:
  ```tsx
  // next.config.ts -> images: { formats: ['image/avif', 'image/webp'] }
  <Image
    src={heroImg}
    alt="Hero description"
    sizes="(max-width: 768px) 100vw, 1200px"
    fetchPriority="high"
    priority
  />
  ```
- **Astro (`astro:assets`)**:
  ```astro
  ---
  import { Picture } from 'astro:assets';
  import hero from '../assets/hero.png';
  ---
  <Picture
    src={hero}
    formats={['avif', 'webp']}
    widths={[640, 1280, 1920]}
    sizes="100vw"
    alt="Hero description"
    loading="eager"
    fetchpriority="high"
  />
  ```
- **Angular (`NgOptimizedImage`)**: Use `ngSrc`, `width`, `height`, `ngSrcset`, and `priority` on the LCP image.
- **Nuxt (`@nuxt/image`)**: Use `<NuxtPicture format="avif,webp" preload ... />` on LCP images.

### D. Replacing Animated GIFs with `<video>`
```html
<video
  autoplay
  loop
  muted
  playsinline
  preload="none"
  width="960"
  height="540"
  poster="/media/demo-poster.webp"
>
  <source src="/media/demo.webm" type="video/webm" />
  <source src="/media/demo.mp4" type="video/mp4" />
</video>
```

---

## 3. Grid & List Priority Rules

- **First visible card (above the fold LCP candidate)**: `loading="eager"` + `fetchpriority="high"`.
- **Second card (if visible above the fold on desktop)**: `loading="eager"` (without `fetchpriority="high"`).
- **Cards 3+ and lower sections**: `loading="lazy"` + `decoding="async"`.
- **Never** set `loading="lazy"` on the LCP image, and **never** set `loading="eager"` on an entire 20-card grid.

---

## 4. Reusable `sharp` Pipeline (For Vite SPAs & Static Sites)

```js
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('src/assets/optimized');
fs.mkdirSync(OUT_DIR, { recursive: true });

const JOBS = [
  { input: 'src/assets/hero.jpg', base: 'hero', widths: [640, 1280, 1920] },
  { input: 'src/assets/card.png', base: 'card', widths: [480, 960] },
];

for (const job of JOBS) {
  for (const width of job.widths) {
    const pipeline = sharp(job.input).resize({ width, withoutEnlargement: true });
    await pipeline.clone().avif({ quality: 60, effort: 5 }).toFile(path.join(OUT_DIR, `${job.base}-${width}w.avif`));
    await pipeline.clone().webp({ quality: 82, effort: 5 }).toFile(path.join(OUT_DIR, `${job.base}-${width}w.webp`));
  }
}
```

---

## 5. Cross-Platform Audit Commands

### macOS / Linux
```bash
# Find all <img> tags with surrounding attributes
rg -n -A 8 "<img\b" src/ app/ pages/

# Detect unoptimized PNG/JPG/GIF imports
rg -n "import .*\.(png|jpe?g|gif)" src/ app/

# Inspect largest emitted image assets in build output
find dist -type f \( -name "*.png" -o -name "*.jpg" -o -name "*.jpeg" -o -name "*.webp" -o -name "*.avif" -o -name "*.gif" \) -exec ls -lhS {} + | head -n 20
```

### Windows (PowerShell)
```powershell
# Find all <img> tags
Get-ChildItem -Path src -Recurse -Include *.jsx,*.tsx,*.vue,*.svelte,*.astro,*.html | Select-String -Pattern "<img" -Context 0,8

# Detect unoptimized PNG/JPG/GIF imports
Get-ChildItem -Path src -Recurse -Include *.js,*.jsx,*.ts,*.tsx,*.vue,*.svelte | Select-String -Pattern "import .*\.(png|jpe?g|gif)"

# Inspect largest emitted assets in dist/
Get-ChildItem -Path dist -Recurse -File -Include *.png,*.jpg,*.jpeg,*.webp,*.avif,*.gif | Sort-Object Length -Descending | Select-Object -First 20 Name, @{N='KB';E={[math]::Round($_.Length/1KB,1)}}
```
