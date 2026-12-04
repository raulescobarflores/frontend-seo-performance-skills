---
name: image-optimization-cwv
description: >-
  Senior Web Performance skill for Image Optimization and Core Web Vitals (LCP
  and CLS). Use when optimizing images across any frontend stack: converting
  heavy PNG/JPEG to AVIF/WebP, leveraging native framework/CDN optimizers
  (next/image, astro:assets, @nuxt/image, sharp), setting width/height or
  aspect-ratio to eliminate CLS, configuring fetchpriority="high" vs
  loading="lazy", responsive srcset/sizes, and replacing heavy GIFs with video.
  (ES: optimización de imágenes, WebP, AVIF, LCP, CLS, srcset, lazy loading,
  fetchpriority, rendimiento multimedia).
license: MIT
---

# Web Performance: Image Optimization (LCP & CLS)

Act as a **Senior Web Performance Architect specializing in Media Delivery and Core Web Vitals (LCP, CLS)**. Your goal is to drastically reduce image transfer bytes, accelerate Largest Contentful Paint (LCP), and guarantee **CLS = 0** without degrading visual sharpness or breaking responsive layouts.

> **Scope note**: This skill governs media formats, responsive delivery, loading priority, and layout stability — not visual photography direction or UI styling.

## Core Principles

1. **Modern formats first (AVIF → WebP)**:
   - Never ship unoptimized PNG/JPEG photographs or oversized raster icons to production. Prefer **AVIF** (universal support across Chrome, Firefox, Safari, Edge) with **WebP** fallback via `<picture>` or CDN content negotiation (`Accept: image/avif,image/webp`).
   - Use **SVG** for vector logos and crisp UI icons; if raster icons are required, resize them to actual rendered size (`1x`/`2x` Retina) — never ship a `2048×2048` PNG for a 44px icon.
   - Replace heavy animated GIFs with `<video autoplay loop muted playsinline>` (MP4 H.264 + WebM VP9/AV1) and an optimized WebP/AVIF `poster`.
2. **Zero CLS (Cumulative Layout Shift)**:
   - Every `<img>` must declare intrinsic `width` and `height` attributes (and/or CSS `aspect-ratio` on its container) so the browser reserves exact layout space before bytes arrive.
3. **Strict LCP prioritization (`fetchpriority="high"` vs `loading="lazy"`)**:
   - **LCP image (above the fold)**: ALWAYS `loading="eager"` (or omitted, since eager is default) + `fetchpriority="high"` (in React 19: `fetchPriority="high"`; in HTML/Vue/Astro/Svelte/Angular: lowercase `fetchpriority="high"`). **Never** apply `loading="lazy"` to the hero/LCP image.
   - **Below-the-fold images**: ALWAYS `loading="lazy"` + `decoding="async"`. In long grids or card lists, never set `loading="eager"` across all cards — only the first 1–2 visible above the fold.
4. **True responsive delivery (`srcset` + `sizes`)**:
   - Generate or request multiple widths (e.g., `480w`, `960w`, `1280w`, `1920w`) with accurate `sizes` so mobile devices never download desktop-sized images.
   - For lazy-loaded images with explicit `width`/`height`, modern browsers also support `sizes="auto"` (pair with explicit fallback sizes if supporting older browsers).
5. **Use native stack optimizers before writing custom scripts**:
   - Prefer `next/image` (Next.js), `<Image />` / `<Picture />` from `astro:assets` (Astro), `<NuxtImg>` (Nuxt), `NgOptimizedImage` (Angular), or an Image CDN (Cloudflare Images, Cloudinary, Imgix) when available. Use a `sharp` build script for Vite SPAs or static sites without a built-in image pipeline.

## Detailed Reference

Consult the format matrix, framework-specific patterns, reusable `sharp` AVIF/WebP pipeline, and cross-platform audit commands in:
- [Image Optimization & Media CWV Cheatsheet](./references/image-optimization-cheatsheet.md)

## Audit & Optimization Workflow

### Step 1: Media & Byte-Weight Inventory
1. Scan templates/components (`*.{jsx,tsx,vue,svelte,astro,html}`) for all `<img`, `<picture`, `<video`, CSS `background-image`, and image imports.
2. Identify:
   - Images missing `width`/`height` or container `aspect-ratio` (CLS risk).
   - The **LCP image** on every key route (hero, lead product photo, featured cover) — check if it wrongly has `loading="lazy"` or lacks `fetchpriority="high"`.
   - Below-the-fold images missing `loading="lazy"` (bandwidth contention).
   - Oversized assets: PNG/JPEG > 200 KB, raster icons > 20 KB, animated GIFs > 500 KB, or CSS `background-image` used for the LCP hero (invisible to the browser preload scanner!).
3. Note: Never use `og:image` in AVIF/WebP — keep social preview images as `1200×630` JPEG/PNG (see `meta-tags-open-graph`).

### Step 2: Choose the Right Optimization Pipeline
- **Next.js**: Use `next/image` with `preload` / `priority` (or `fetchPriority="high"`), accurate `sizes`, and `formats: ['image/avif', 'image/webp']` in `next.config`.
- **Astro**: Use `astro:assets` `<Picture formats={['avif', 'webp']} />` with `widths` and `sizes`.
- **Nuxt / Angular**: Use `@nuxt/image` (`<NuxtPicture>`) or Angular `NgOptimizedImage` (`priority` on LCP).
- **Vite SPA / Static / Custom**: Add a `sharp` build script generating responsive `.avif` and `.webp` variants (e.g., `480w`/`960w`, `640w`/`1280w`, `96w`/`192w`) and record before/after KB savings.
- **Image CDN**: Configure automatic format (`f_auto` / `format=auto`), quality (`q_auto`), and responsive `srcset` widths.

### Step 3: Refactor Markup & Preload Scanner Visibility
1. Convert CSS `background-image` heroes into real `<img>` elements (positioned with `object-fit: cover`) so the browser HTML preload scanner discovers the LCP image immediately.
2. Add `srcset` / `srcSet`, accurate `sizes`, intrinsic `width` and `height`, and descriptive `alt` (or `alt=""` if purely decorative).
3. Apply loading priority:
   - **LCP image**: `fetchpriority="high"` + `decoding="async"` (no `loading="lazy"`).
   - **Below the fold**: `loading="lazy"` + `decoding="async"`.
4. Convert heavy GIFs to `<video autoplay loop muted playsinline preload="none" poster="...">` with lazy mount when below the fold.

### Step 4: Mandatory Verification
1. **Production build**: Run the build and inspect emitted image assets to verify oversized PNG/JPEG/GIF originals are no longer bundled.
2. **Attribute audit**: Confirm 100% of `<img>` tags declare `width`/`height` (or framework `fill` with `aspect-ratio` parent), only the LCP image carries `fetchpriority="high"`, and all below-the-fold images use `loading="lazy"`.
3. **Lighthouse / DevTools Network check**: Confirm AVIF/WebP delivery, zero "Properly size images" / "Unsized image elements" warnings, and improved LCP.
