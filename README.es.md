# Frontend SEO & Performance Agent Skills (Español)

**[English](README.md)** | **[Español](README.es.md)**

Colección de **11 Agent Skills de nivel senior** y agnósticas al framework para **Ingeniería Frontend, SEO Técnico, Core Web Vitals (LCP, INP, CLS), Estrategias de Renderizado (SSR/SSG/ISR/Islands), Accesibilidad Web (WCAG 2.2 AA), Optimización de Bundle y Seguridad Frontend**.

Pensadas para adaptarse a **cualquier proyecto web** (React, Next.js, Vue, Nuxt, Astro, Angular, SvelteKit, SPAs con Vite y sitios estáticos/MPA) y compatibles con el estándar abierto [Agent Skills](https://agentskills.io) (**Antigravity, Claude Code, Cursor, OpenAI Codex, Windsurf, GitHub Copilot**, entre otros).

---

## Alcance y Qué NO hace este repositorio

Esta colección está enfocada exclusivamente en **ingeniería frontend**, **no** en diseño visual ni creación estética de componentes UI.

| ✅ Qué SÍ hacen estas skills | ❌ Qué NO hacen estas skills |
| :--- | :--- |
| Auditan y mejoran el **SEO Técnico** (HTML semántico, meta tags, Open Graph, JSON-LD, sitemaps, `hreflang`). | No diseñan interfaces visuales, paletas de colores, estilos ni identidad visual. |
| Optimizan **Core Web Vitals** (LCP, INP, CLS), imágenes (AVIF/WebP), fuentes (WOFF2) y tamaño de bundles JS/CSS. | No crean kits de componentes UI, sistemas de diseño ni maquetación estética desde cero. |
| Configuran **arquitectura de renderizado** (SSR, SSG, ISR, Islands), accesibilidad **WCAG 2.2 AA** y **seguridad HTTP** (CSP). | No rompen ni reemplazan tu diseño visual actual (cero regresiones CSS). |

> **Consejo:** Si necesitas diseñar pantallas o componentes desde cero, combina este repositorio con tu librería UI o skill de diseño visual favorita.

---

## Skills Incluidas (11)

### SEO Técnico y Rastreabilidad
| Skill | Enfoque | Estándares actuales aplicados |
| :--- | :--- | :--- |
| [`semantic-html-seo`](./skills/semantic-html-seo/SKILL.md) | HTML Semántico, jerarquía y landmarks del DOM | HTML Living Standard (`<main>`, `<search>`, `<dialog>`, `<article>`), jerarquía estricta `h1`–`h6` y navegación SPA rastreable con `<a href>`. |
| [`meta-tags-open-graph`](./skills/meta-tags-open-graph/SKILL.md) | Etiquetas `<head>`, Canonical URLs y Open Graph | `<title>` y `description` únicos, `max-image-preview:large`, `og:image` `1200×630` JPEG/PNG, X/Twitter Cards y metadatos en HTML inicial para bots sin JS (WhatsApp, LinkedIn, Slack). |
| [`structured-data-jsonld`](./skills/structured-data-jsonld/SKILL.md) | Datos estructurados Schema.org (JSON-LD) | Grafo conectado `@graph` + `@id`, serialización segura contra XSS (`\u003c`) y tipos de Rich Results activos (evita `HowTo` deprecado). |
| [`technical-seo-crawling`](./skills/technical-seo-crawling/SKILL.md) | Rastreo, Sitemaps, Redirects e i18n (`hreflang`) | `robots.txt` (RFC 9309), `sitemap.xml` limpio (sin `<priority>`/`<changefreq>` ignorados por Google), redirects `301`/`308` sin cadenas, prevención de Soft 404 y `hreflang` recíproco. |

### Rendimiento, Core Web Vitals y Media
| Skill | Enfoque | Estándares actuales aplicados |
| :--- | :--- | :--- |
| [`core-web-vitals`](./skills/core-web-vitals/SKILL.md) | LCP, INP, CLS, bfcache y auditoría Lighthouse | **INP ≤ 200ms** (reemplaza al obsoleto FID), `scheduler.yield()`, `content-visibility: auto`, Speculation Rules API, elegibilidad `bfcache` y script multiplataforma [audit-lighthouse.mjs](./skills/core-web-vitals/scripts/audit-lighthouse.mjs). |
| [`image-optimization-cwv`](./skills/image-optimization-cwv/SKILL.md) | Imágenes responsivas, AVIF/WebP y CLS = 0 | Entrega **AVIF → WebP**, optimizadores nativos (`next/image`, `astro:assets`, `@nuxt/image`, `sharp`), `fetchpriority="high"` vs `loading="lazy"`, `<video>` en lugar de GIFs pesados. |
| [`resource-hints-fonts-scripts`](./skills/resource-hints-fonts-scripts/SKILL.md) | Fuentes Web, Resource Hints y Scripts de Terceros | **Solo WOFF2** auto-hospedadas + fuentes variables + fallback metrics, `preconnect`/`preload` quirúrgicos, Speculation Rules y *facades* para YouTube/chats. |
| [`bundle-optimization`](./skills/bundle-optimization/SKILL.md) | Optimización de Bundle, Tree-Shaking y Budgets | Eliminación de *barrel files*, reemplazo de librerías pesadas por Web APIs nativas (`Intl`, `structuredClone`, `fetch`), compresión Brotli/Zstd, auditoría con `knip` y presupuestos en CI. |

### Arquitectura, Accesibilidad y Seguridad
| Skill | Enfoque | Estándares actuales aplicados |
| :--- | :--- | :--- |
| [`ssg-ssr-prerendering`](./skills/ssg-ssr-prerendering/SKILL.md) | Estrategias de Renderizado (CSR, SSG, SSR, ISR, Islands) | Matriz de decisión por ruta para Next.js RSC, Astro Islands, Nuxt `routeRules`, Angular Incremental Hydration y pre-renderizado SSG en SPAs Vite; cero *hydration mismatches*. |
| [`web-accessibility-wcag`](./skills/web-accessibility-wcag/SKILL.md) | Accesibilidad Web (WCAG 2.2 AA y WAI-ARIA) | Nuevos criterios **WCAG 2.2 AA** (`2.4.11 Focus Not Obscured`, `2.5.7 Dragging Movements`, `2.5.8 Target Size ≥ 24px`, `3.3.8 Accessible Auth`), `<dialog>`/`inert` nativos y `prefers-reduced-motion`. |
| [`frontend-security-headers`](./skills/frontend-security-headers/SKILL.md) | CSP Level 3, Cabeceras HTTP y Defensa XSS | CSP con nonces/hashes y `'strict-dynamic'`, HSTS, `Permissions-Policy`, `COOP`, Trusted Types/DOMPurify, SRI; evita cabeceras deprecadas (`X-XSS-Protection`, `Feature-Policy`, `Expect-CT`). |

---

## Instalación

### Opción 1: Instalar con el CLI `skills` (Recomendado)
Instala las 11 skills en tu agente de código con un solo comando:

```bash
npx skills add raulescobarflores/frontend-seo-performance-skills
```

O instala una skill específica:

```bash
npx skills add raulescobarflores/frontend-seo-performance-skills --skill core-web-vitals
```

### Opción 2: Instalación manual (cualquier agente)
Clona el repositorio y copia las carpetas dentro de `skills/` en el directorio de skills de tu agente:

```bash
git clone https://github.com/raulescobarflores/frontend-seo-performance-skills.git
```

| Agente / Herramienta | Ruta por proyecto | Ruta global |
| :--- | :--- | :--- |
| **Antigravity / Estándar abierto** | `.agents/skills/` | `~/.agents/skills/` |
| **Claude Code** | `.claude/skills/` | `~/.claude/skills/` |
| **Cursor** | `.cursor/skills/` | `~/.cursor/skills/` |
| **GitHub Copilot** | `.github/skills/` | — |

> **Nota sobre idiomas**: Los archivos `SKILL.md` están redactados en inglés para máxima compatibilidad internacional e incluyen disparadores bilingües (EN/ES) en sus metadatos. Tu agente aplicará las skills normalmente aunque le escribas en español.

---

## Licencia

Licencia MIT — ver [LICENSE](./LICENSE).
