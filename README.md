# Frontend SEO & Performance Agent Skills

**[English](README.md)** | **[Español](README.es.md)**

A production-grade collection of **11 stack-agnostic Agent Skills** for **Frontend Engineering, Technical SEO, Core Web Vitals (LCP, INP, CLS), Rendering Architecture (SSR/SSG/ISR/Islands), Accessibility (WCAG 2.2 AA), Bundle Optimization, and Frontend Security**.

Designed to work across **any frontend stack** (React, Next.js, Vue, Nuxt, Astro, Angular, SvelteKit, Vite SPAs, and static/MPA sites) and compatible with the open [Agent Skills](https://agentskills.io) standard (**Antigravity, Claude Code, Cursor, OpenAI Codex, Windsurf, GitHub Copilot**, and more).

---

## Scope & Non-Goals

This collection is strictly for **frontend engineering quality**, **not** UI/UX design or visual component styling.

| ✅ What these skills DO | ❌ What these skills DO NOT do |
| :--- | :--- |
| Audit and improve **Technical SEO** (HTML semantics, meta tags, Open Graph, JSON-LD, sitemaps, `hreflang`). | Design visual UI, color palettes, typography aesthetics, or branding. |
| Optimize **Core Web Vitals** (LCP, INP, CLS), images (AVIF/WebP), fonts (WOFF2), and JS/CSS bundles. | Build UI component kits, design systems, or CSS layouts from scratch. |
| Configure **rendering architecture** (SSR, SSG, ISR, Islands), **WCAG 2.2 AA** accessibility, and **HTTP security headers** (CSP). | Alter or overwrite your existing visual design (zero CSS regressions). |

> **Tip:** Combine this repository with your preferred UI library or visual design skill when building interfaces from scratch.

---

## Included Skills (11)

### Technical SEO & Crawlability
| Skill | Focus | Key Current Standards |
| :--- | :--- | :--- |
| [`semantic-html-seo`](./skills/semantic-html-seo/SKILL.md) | Semantic HTML, document outline & DOM landmarks | HTML Living Standard (`<main>`, `<search>`, `<dialog>`, `<article>`), strict `h1`–`h6` hierarchy, crawlable `<a href>` SPA routing. |
| [`meta-tags-open-graph`](./skills/meta-tags-open-graph/SKILL.md) | `<head>` metadata, Canonical URLs & Social Cards | Unique `<title>`/description, `max-image-preview:large`, `1200×630` JPEG/PNG `og:image`, X/Twitter Cards, SSR/pre-rendered metadata for non-JS bots. |
| [`structured-data-jsonld`](./skills/structured-data-jsonld/SKILL.md) | Schema.org JSON-LD & Google Rich Results | Connected `@graph` + `@id` entity linking, XSS-safe serialization (`\u003c`), active rich-result schemas (avoids deprecated `HowTo`). |
| [`technical-seo-crawling`](./skills/technical-seo-crawling/SKILL.md) | Crawling, Sitemaps, Redirects & i18n (`hreflang`) | RFC 9309 `robots.txt`, clean `sitemap.xml` (no ignored `<priority>`/`<changefreq>`), single-hop `301`/`308`, Soft-404 prevention, reciprocal `hreflang`. |

### Performance, Core Web Vitals & Media
| Skill | Focus | Key Current Standards |
| :--- | :--- | :--- |
| [`core-web-vitals`](./skills/core-web-vitals/SKILL.md) | LCP, INP, CLS, bfcache & Lighthouse automation | **INP ≤ 200ms** (replaces deprecated FID), `scheduler.yield()`, `content-visibility: auto`, Speculation Rules API, bfcache hygiene, cross-platform [audit-lighthouse.mjs](./skills/core-web-vitals/scripts/audit-lighthouse.mjs). |
| [`image-optimization-cwv`](./skills/image-optimization-cwv/SKILL.md) | Responsive images, AVIF/WebP & zero-CLS media | **AVIF → WebP** delivery, native stack optimizers (`next/image`, `astro:assets`, `@nuxt/image`, `sharp`), `fetchpriority="high"` vs `loading="lazy"`, `<video>` instead of heavy GIFs. |
| [`resource-hints-fonts-scripts`](./skills/resource-hints-fonts-scripts/SKILL.md) | Web Fonts, Resource Hints & Third-Party Scripts | **WOFF2-only** self-hosted variable fonts + metric fallbacks, surgical `preconnect`/`preload`, Speculation Rules, third-party facades (`lite-youtube-embed`, delayed chat SDKs). |
| [`bundle-optimization`](./skills/bundle-optimization/SKILL.md) | JS/CSS Bundle Size, Tree-Shaking & Budgets | Barrel file elimination, native Web API replacements (`Intl`, `structuredClone`, `fetch`), Brotli/Zstd + immutable caching, `knip` dead-code audits, CI budgets. |

### Architecture, Accessibility & Security
| Skill | Focus | Key Current Standards |
| :--- | :--- | :--- |
| [`ssg-ssr-prerendering`](./skills/ssg-ssr-prerendering/SKILL.md) | Rendering Architecture (CSR, SSG, SSR, ISR, Islands) | Route-level rendering matrix for Next.js RSC, Astro Islands, Nuxt `routeRules`, Angular Incremental Hydration, and Vite SPA SSG pre-rendering; zero hydration mismatches. |
| [`web-accessibility-wcag`](./skills/web-accessibility-wcag/SKILL.md) | Accessibility Engineering (WCAG 2.2 AA & ARIA) | **WCAG 2.2 AA** criteria (`2.4.11 Focus Not Obscured`, `2.5.7 Dragging Movements`, `2.5.8 Target Size ≥ 24px`, `3.3.8 Accessible Auth`), native `<dialog>`/`inert`, `prefers-reduced-motion`. |
| [`frontend-security-headers`](./skills/frontend-security-headers/SKILL.md) | CSP Level 3, HTTP Security Headers & XSS Defense | Nonce/hash CSP with `'strict-dynamic'`, HSTS, `Permissions-Policy`, `COOP`, Trusted Types/DOMPurify, SRI; explicitly avoids deprecated `X-XSS-Protection` & `Feature-Policy`. |

---

## Installation

### Option 1: Install via `skills` CLI (Recommended)
Install all 11 skills into your AI coding agent with one command:

```bash
npx skills add raulescobarflores/frontend-seo-performance-skills
```

Or install a single skill:

```bash
npx skills add raulescobarflores/frontend-seo-performance-skills --skill core-web-vitals
```

### Option 2: Manual Installation (Any Agent)
Clone the repository and copy the folders inside `skills/` into your agent's skills directory:

```bash
git clone https://github.com/raulescobarflores/frontend-seo-performance-skills.git
```

| Agent / Tool | Workspace Skills Path | Global Skills Path |
| :--- | :--- | :--- |
| **Antigravity / Open Standard** | `.agents/skills/` | `~/.agents/skills/` |
| **Claude Code** | `.claude/skills/` | `~/.claude/skills/` |
| **Cursor** | `.cursor/skills/` | `~/.cursor/skills/` |
| **GitHub Copilot** | `.github/skills/` | — |

---

## Repository Structure

Every skill follows the open Agent Skills specification with progressive disclosure (`SKILL.md` for concise workflow rules + `references/` for deep stack-agnostic cheatsheets + `scripts/` for automation):

```text
frontend-seo-performance-skills/
├── README.md                 # English documentation
├── README.es.md              # Documentación en español
├── LICENSE                   # MIT License
└── skills/
    ├── semantic-html-seo/
    ├── meta-tags-open-graph/
    ├── structured-data-jsonld/
    ├── technical-seo-crawling/
    ├── core-web-vitals/
    ├── image-optimization-cwv/
    ├── resource-hints-fonts-scripts/
    ├── bundle-optimization/
    ├── ssg-ssr-prerendering/
    ├── web-accessibility-wcag/
    └── frontend-security-headers/
```

---

## Resumen en Español

¿Buscas documentación completa en español? Lee **[README.es.md](README.es.md)**.

Esta colección reúne **11 Agent Skills de ingeniería frontend** listas para cualquier proyecto web (React, Next.js, Vue, Nuxt, Astro, Angular, SvelteKit, Vite o HTML estático), enfocadas en **SEO técnico, Core Web Vitals (LCP, INP, CLS), optimización de imágenes (AVIF/WebP), renderizado (SSR/SSG/ISR/Islands), datos estructurados (JSON-LD), accesibilidad WCAG 2.2 AA, optimización de bundle y seguridad HTTP (CSP Level 3)**. **No está pensada para diseño visual ni creación de componentes UI.** Todas las skills incluyen activadores bilingües (EN/ES), por lo que funcionan naturalmente tanto si le escribes a tu agente en español como en inglés.

---

## License

MIT License — see [LICENSE](./LICENSE).
