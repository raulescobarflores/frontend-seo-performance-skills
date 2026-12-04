# Senior Reference: Semantic HTML, Landmarks & Heading Hierarchy

Practical reference for structuring DOM semantics across modern web applications (React, Next.js, Vue, Nuxt, Angular, Svelte, Astro, and plain HTML/MPA).

---

## 1. Core HTML Living Standard Landmarks

Landmarks form the structural map for search crawlers, AI agents, and screen readers (NVDA, VoiceOver, JAWS).

| Element | Semantic Purpose | Senior Rules |
| :--- | :--- | :--- |
| `<header>` | Page header (`banner` when top-level) or header of an `<article>` / `<section>`. | Do not wrap the navbar logo in `<h1>`; reserve `<h1>` for the page's primary heading. |
| `<nav>` | Primary or secondary navigation links. | When multiple `<nav>` landmarks exist (primary nav, breadcrumbs, pagination, footer nav), **every `<nav>` must have a unique `aria-label`**. Use `<ul>`/`<li>` + `<a href>`. |
| `<main>` | Unique primary content of the current route. | **Exactly one visible `<main>` per page**. Exclude global repeated chrome (header, sidebar, footer). |
| `<search>` | Region containing search/filter controls (HTML Living Standard). | Prefer native `<search>` (supported in all modern browsers) over `<div role="search">`. |
| `<section>` | Thematic grouping of related content. | Pair with a heading (`<h2>`–`<h6>`) linked via `aria-labelledby="heading-id"` (or `aria-label`). Never use `<section>` merely as a styling container. |
| `<article>` | Self-contained, independently distributable content. | Use for blog posts, product cards, case studies, comments, reviews, and job entries. May contain its own `<header>` and `<footer>`. |
| `<aside>` | Tangential or complementary content. | Use for sidebars, editorial callouts, table of contents, or "Related articles". Never use for decorative overlays or loaders. |
| `<footer>` | Page footer (`contentinfo` when top-level) or footer of an `<article>` / `<section>`. | Holds copyright, legal links, contact/location info, or closing article metadata. |

### Ideal Document Skeleton

```html
<body>
  <a href="#main-content" class="skip-link">Skip to main content</a>

  <header>
    <a href="/" aria-label="Company Home">Logo</a>
    <nav aria-label="Primary navigation">
      <ul>
        <li><a href="/products">Products</a></li>
        <li><a href="/docs">Docs</a></li>
        <li><a href="/blog">Blog</a></li>
      </ul>
    </nav>
    <search aria-label="Site search">
      <form action="/search">
        <label for="q" class="sr-only">Search</label>
        <input id="q" name="q" type="search" />
        <button type="submit">Search</button>
      </form>
    </search>
  </header>

  <main id="main-content">
    <header>
      <h1>Primary Page Topic</h1>
      <p>Concise introductory summary with key context.</p>
    </header>

    <section aria-labelledby="featured-heading">
      <h2 id="featured-heading">Featured Items</h2>
      <article>
        <h3>Standalone Item Title</h3>
        <p>Item description...</p>
      </article>
    </section>
  </main>

  <aside aria-label="Related resources">
    <h2>Related Articles</h2>
    <ul>
      <li><a href="/blog/related-guide">Related Guide</a></li>
    </ul>
  </aside>

  <footer>
    <p>&copy; 2026 Company Name</p>
  </footer>
</body>
```

---

## 2. Heading Hierarchy (`<h1>` to `<h6>`)

### Golden Rules
- **One `<h1>` per route**: Communicates the primary search intent of that URL.
- **No skipped levels**: An `<h2>` section's direct child headings must be `<h3>`, never `<h4>`.
- **Decouple semantics from visual size**: Style an `<h3>` with utility classes or CSS tokens when it needs to look large or small — never pick a heading tag for its default font size.
- **404 & empty states**: Must also render an `<h1>` (e.g., `<h1>Page not found</h1>`).

### Common Anti-Patterns
1. **`<h1>` in splash screens / preloaders / navbar logos**: Causes crawlers to index "Welcome" or the brand name as every page's primary topic. **Fix**: Use `<p>`/`<span>` (and `aria-hidden="true"` on splash overlays).
2. **`<h2>` cards inside `<h2>` sections**: Inside `<h1>Catalog</h1>` → `<h2>Category</h2>`, card titles must be `<h3>` (or pass a configurable `headingLevel` prop).
3. **Headings inside visual UI mockups**: Decorative previews embedded in landing pages should use `<p>` or `<span>`, never `<h*>`.

---

## 3. Modern HTML Micro-Semantics & Native Elements

| Content / Behavior | Native Element | SEO & A11y Benefit |
| :--- | :--- | :--- |
| Dates, timestamps, durations | `<time datetime="2026-04-12">` | Machine-readable freshness & chronology. |
| Captioned images, diagrams, code blocks | `<figure>` + `<figcaption>` | Semantically binds explanation to visual/code content. |
| Quotations & attributions | `<blockquote>` + `<cite>` | Distinguishes quoted sources from original copy. |
| Key-value specs / metadata | `<dl>` + `<dt>` + `<dd>` | Structured term-value pairs for screen readers and parsers. |
| Modal dialogs | `<dialog>` (`showModal()`) | Native top-layer, `Escape` handling, and automatic background `inert`. |
| Disclosures / exclusive accordions | `<details name="group">` + `<summary>` | Zero-JS accessible expand/collapse (modern HTML standard). |
| Route navigation | `<a href="/path">` | Crawlable internal links, middle-click, right-click "Open in new tab". |
| Same-page actions | `<button type="button">` | Prevents accidental form submission; clear interactive role. |
| Decorative SVG icons | `<svg aria-hidden="true" focusable="false">` | Silences screen-reader noise. |
| Icon-only links / buttons | `aria-label="Close menu"` or `.sr-only` text | Guarantees an accessible name and anchor text. |

---

## 4. Crawlable SPA Navigation Pattern

Never replace `<a href>` with `<button onClick>` for URL navigation. Use your framework router (`<Link>`, `<RouterLink>`, `<NuxtLink>`) or intercept standard left-clicks cleanly:

```js
function handleSpaNav(event, navigate, path) {
  // Preserve native Ctrl/Cmd/Shift/Alt/middle-click new-tab behavior
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
    return;
  }
  event.preventDefault();
  navigate(path);
}
```

---

## 5. CSS Safety Checklist (Zero Visual Regressions)

When refactoring tags in codebases without a global reset, check user-agent defaults:
- `<figure>` / `<blockquote>`: default horizontal margins (`1em 40px`) → set explicit `margin`.
- `<dl>` / `<dd>`: default `margin-block: 1em` / `margin-inline-start: 40px` → set explicit `margin: 0`.
- `<ul>` / `<ol>` in navbars or grids: set `list-style: none; margin: 0; padding: 0;`.
- `<h1>`–`<h6>` replacing `<p>`/`<span>`: set explicit `margin`, `font-size`, and `font-weight`.
- Search all stylesheets for tag-coupled selectors (`.card h4`, `header > div`, `section + section`) before changing markup.

---

## 6. Cross-Platform Audit Commands

### macOS / Linux (ripgrep or grep)
```bash
# Audit all headings h1-h6 across templates/components
rg -n "<h[1-6]\b" src/ app/ pages/

# Audit semantic landmarks
rg -n "<(main|header|footer|nav|search|article|section|aside|dialog)\b" src/ app/ pages/

# Detect CSS selectors coupled to HTML tag names
rg -n "(^|[\s>+~])(h[1-6]|main|header|footer|nav|article|section|aside|figure|blockquote|dl|dt|dd)\b" -g "*.{css,scss}"
```

### Windows (PowerShell)
```powershell
# Audit all headings h1-h6
Get-ChildItem -Path src -Recurse -Include *.jsx,*.tsx,*.vue,*.svelte,*.astro,*.html | Select-String -Pattern "<h[1-6]\b"

# Audit semantic landmarks
Get-ChildItem -Path src -Recurse -Include *.jsx,*.tsx,*.vue,*.svelte,*.astro,*.html | Select-String -Pattern "<(main|header|footer|nav|search|article|section|aside|dialog)\b"

# Detect CSS selectors coupled to HTML tag names
Get-ChildItem -Path src -Recurse -Include *.css,*.scss | Select-String -Pattern "(^|[\s>+~])(h[1-6]|main|header|footer|nav|article|section|aside|figure|blockquote|dl|dt|dd)\b"
```
