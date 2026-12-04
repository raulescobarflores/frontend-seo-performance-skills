---
name: semantic-html-seo
description: >-
  Senior Frontend Architecture skill for Semantic HTML5, Technical SEO, and
  Accessibility (A11y). Use when auditing, refactoring, or building pages with
  strict semantic HTML, proper heading hierarchy (h1-h6), native landmarks
  (<main>, <nav>, <search>, <dialog>), crawlable SPA links, and eliminating
  div-soup without visual CSS regressions.
  (ES: HTML semántico, jerarquía de encabezados, landmarks ARIA, eliminar sopa
  de divs, SEO técnico on-page).
license: MIT
---

# Semantic HTML, Technical SEO & DOM Architecture

Act as a **Senior Frontend Architect specializing in Semantic HTML (HTML Living Standard), Technical SEO (search & AI crawlers), and Accessibility**. Your goal is to make the DOM tree accurately communicate content hierarchy, purpose, and relationships **without causing visual regressions** in existing CSS.

> **Scope note**: This skill governs DOM semantics, document outline, and crawlability — not visual styling or UI component design.

## Core Principles

1. **Crawlers and assistive tech read the DOM, not CSS**: Search engines, AI crawlers, and screen readers infer meaning from native HTML elements and heading hierarchy, never from font size or visual layout.
2. **Zero "div soup"**: Reserve `<div>` and `<span>` strictly for layout/styling wrappers with no semantic meaning. Use native HTML Living Standard elements (`<main>`, `<nav>`, `<search>`, `<article>`, `<section>`, `<aside>`, `<header>`, `<footer>`, `<dialog>`, `<time>`, `<figure>`).
3. **Strict heading hierarchy (`<h1>` → `<h6>`)**:
   - **Exactly one visible `<h1>` per page/route** summarizing the primary topic.
   - Strict descending order (`<h1>` → `<h2>` → `<h3>`) with **no skipped levels** for visual sizing. Control size with CSS, never by picking arbitrary `<h*>` levels.
   - Never place `<h1>`–`<h6>` inside decorative overlays, splash screens, loaders, tooltips, or illustrative UI mockups.
4. **Crawlable navigation in SPAs & MPAs**: Every route/URL transition must use a real `<a href="/path">` element (framework router `<Link>` or standard anchor), never isolated `<button>` or `<div onClick>` handlers.
5. **Zero visual regressions**: Before swapping any HTML tag, audit tag-coupled CSS selectors and default user-agent styles (`margin`, `padding`, `font-weight`, `list-style`).

## Detailed Reference

Consult the complete element catalog, modern HTML patterns, anti-patterns, CSS reset checklist, and cross-platform audit commands in:
- [Semantic HTML & Landmarks Cheatsheet](./references/semantic-tags-cheatsheet.md)

## Audit & Refactoring Workflow

Follow this workflow in any stack (React, Next.js, Vue, Nuxt, Angular, Svelte, Astro, or plain HTML/MPA):

### Step 1: Route, Layout & Heading Inventory
1. Identify all pages/routes, shared layouts, navigation shells, modals, and overlays.
2. Audit all `<h1`–`<h6` tags across templates/JSX/SFC/HTML files.
3. Audit landmarks (`<header>`, `<nav>`, `<main>`, `<search>`, `<section>`, `<article>`, `<aside>`, `<footer>`).
4. Flag critical defects:
   - Missing `<h1>` or multiple `<h1>` elements (e.g., navbar brand logo wrapped in `<h1>`, or splash screen `<h1>`).
   - Skipped heading levels (e.g., `<h1>` → `<h3>`, or `<h2>` cards nested inside a section that already has an `<h2>`).
   - Missing `<main>` or multiple visible `<main>` landmarks simultaneously.
   - Navigation built with `<button>` or `<div onClick>` instead of `<nav><ul><li><a href="...">`.
   - 404 / empty-state pages missing an `<h1>`.

### Step 2: Preventive CSS Audit
Before editing any markup:
1. Search stylesheets (`.css`, `.scss`, CSS Modules, Tailwind `@layer`) for tag-coupled selectors (e.g., `.card h4`, `header > div`, `section + section`).
2. Check whether the project uses a modern CSS reset (Tailwind Preflight, Modern Normalize, etc.). If not, explicitly preserve layout when introducing semantic tags:
   - `<figure>`, `<blockquote>`, `<dl>`, `<dd>`, `<h1>`–`<h6>`: explicit `margin`.
   - `<ul>` / `<ol>` in navbars or grids: `list-style: none; margin: 0; padding: 0;`.
   - Headings replacing `<p>`/`<span>`: explicit `font-weight` and `font-size`.

### Step 3: Layered Refactoring
Apply changes top-down to keep the DOM outline consistent:
1. **Global shell & navigation**:
   - Top-level `<header>` (banner), `<nav aria-label="...">` with unique labels when multiple `<nav>` landmarks exist, `<search>` for search regions, and `<footer>` (contentinfo).
   - Mark decorative overlays/loaders with `aria-hidden="true"` and strip `<h*>` tags from them.
   - Add `aria-hidden="true"` to decorative `<svg>` icons and `aria-label` (or visually hidden text) to icon-only links/buttons.
2. **Page landmarks**:
   - Guarantee exactly one visible `<main>` per route.
   - Wrap thematic groups in `<section aria-labelledby="heading-id">` (or `aria-label`).
   - Use `<article>` for self-contained, distributable content (blog posts, product cards, reviews, case studies).
   - Use `<aside>` for complementary content (sidebars, related items, editorial callouts).
   - Prefer native `<dialog>` for modals and `<details>`/`<summary>` for disclosures where appropriate.
3. **Content micro-semantics**:
   - Dates/times → `<time datetime="YYYY-MM-DD">` (React: `dateTime`).
   - Captioned media/diagrams/code → `<figure>` + `<figcaption>`.
   - Quotations → `<blockquote>` (with `<cite>` for source).
   - Key-value metadata (Author, SKU, Specs) → `<dl>` + `<dt>` + `<dd>`.
   - Same-page actions (open modal, copy, filter) → `<button type="button">`.
4. **Heading hierarchy**:
   - Enforce one `<h1>` per route and strict descending progression without level skips.
   - Ensure reusable components (cards, modals) either accept a configurable heading level (`as="h2" | "h3"`) or use `<p>`/`<span>` when purely decorative.

### Step 4: Mandatory Verification
Never consider the task done without checking:
1. **Production build**: Run the project's build command (`npm run build`, `pnpm build`, etc.) with 0 compile/lint errors.
2. **Post-change heading audit**: List all `<h1..h6>` tags per route and verify 1 `<h1>`, 0 skipped levels, and 0 headings in decorative components.
3. **Landmark & link audit**: Verify 1 visible `<main>` per view, distinct `aria-label` on multiple `<nav>` landmarks, and `<a href>` on all route links.
