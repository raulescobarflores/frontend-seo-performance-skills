# Senior Reference: Schema.org JSON-LD & Google Rich Results

Production templates and validation guidelines for structured data using connected `@graph` JSON-LD.

---

## 1. Current Google Rich Results Status (Avoid Outdated Advice)

| Schema Type | Current Status | Key Required / Recommended Properties |
| :--- | :--- | :--- |
| `Organization` / `Person` | **Active** (Knowledge Graph & site identity) | `@id`, `name`, `url`, `logo` (`ImageObject`), `sameAs` (social/verified profiles). |
| `WebSite` | **Active** | `@id`, `url`, `name`, `publisher` (`@id`). |
| `Article` / `BlogPosting` / `NewsArticle` | **Active** | `headline`, `image`, `datePublished`, `dateModified`, `author` (`@type: "Person"`, `name`, `url`), `publisher` (`@id`). |
| `BreadcrumbList` | **Active** | Ordered `itemListElement` (`ListItem` with `position`, `name`, `item`). |
| `Product` | **Active** (Merchant & Product Snippets) | `name`, `image`, `offers` (`price`, `priceCurrency`, `availability`, `hasMerchantReturnPolicy`, `shippingDetails`), `aggregateRating`. |
| `SoftwareApplication` | **Active** | `name`, `applicationCategory`, `operatingSystem`, `offers`. |
| `ProfilePage` | **Active** | `mainEntity` (`Person` or `Organization`), `dateCreated`, `dateModified`. |
| `Event` / `VideoObject` / `LocalBusiness` | **Active** | Full ISO 8601 dates, valid location/address or `uploadDate`/`thumbnailUrl`. |
| `FAQPage` | **Restricted** | Google limits FAQ SERP rich results primarily to authoritative government/health domains. Still valid for semantic clarity; do not promise SERP expansion. |
| `HowTo` | **Deprecated** | Google retired `HowTo` rich results. Do not implement expecting rich SERP cards. |

---

## 2. Production Connected `@graph` JSON-LD Template (Article Page)

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://example.com/#organization",
      "name": "Example Brand",
      "url": "https://example.com/",
      "logo": {
        "@type": "ImageObject",
        "url": "https://example.com/logo.png",
        "width": 512,
        "height": 512
      },
      "sameAs": [
        "https://github.com/example",
        "https://www.linkedin.com/company/example"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://example.com/#website",
      "url": "https://example.com/",
      "name": "Example Brand",
      "publisher": { "@id": "https://example.com/#organization" }
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://example.com/blog/web-performance#breadcrumb",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://example.com/" },
        { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://example.com/blog" },
        { "@type": "ListItem", "position": 3, "name": "Web Performance Guide" }
      ]
    },
    {
      "@type": "BlogPosting",
      "@id": "https://example.com/blog/web-performance#article",
      "isPartOf": { "@id": "https://example.com/#website" },
      "mainEntityOfPage": "https://example.com/blog/web-performance",
      "headline": "Web Performance Guide",
      "description": "Practical guide to Core Web Vitals and modern frontend architecture.",
      "image": ["https://example.com/images/web-performance-1200x630.jpg"],
      "datePublished": "2026-04-12T09:00:00Z",
      "dateModified": "2026-04-15T14:30:00Z",
      "author": {
        "@type": "Person",
        "name": "Author Name",
        "url": "https://example.com/authors/author-name"
      },
      "publisher": { "@id": "https://example.com/#organization" }
    }
  ]
}
</script>
```

---

## 3. XSS-Safe Injection Helper (Any Framework)

Never pass raw `JSON.stringify(obj)` into `dangerouslySetInnerHTML`, `set:html`, or `v-html` without escaping `<` (otherwise a CMS string containing `</script><script>alert(1)</script>` causes stored XSS):

```ts
export function serializeJsonLd(schema: Record<string, unknown>): string {
  return JSON.stringify(schema).replace(/</g, '\\u003c');
}
```

### Next.js / React Example
```tsx
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
/>
```

### Astro Example
```astro
<script type="application/ld+json" set:html={serializeJsonLd(jsonLd)} />
```

---

## 4. Local Validation Command (Node.js — Cross-Platform)

Validate that every `<script type="application/ld+json">` block in your built HTML parses cleanly:

```bash
node -e '
const fs = require("node:fs");
const path = require("node:path");
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (full.endsWith(".html")) {
      const html = fs.readFileSync(full, "utf8");
      const matches = [...html.matchAll(/<script[^>]*type=["\x27]application\/ld\+json["\x27][^>]*>([\s\S]*?)<\/script>/gi)];
      matches.forEach((m, i) => {
        try { JSON.parse(m[1]); }
        catch (e) { console.error("INVALID JSON-LD:", full, "#" + (i + 1), e.message); process.exitCode = 1; }
      });
    }
  }
}
walk("dist");
console.log("JSON-LD validation complete.");
'
```

### External Validators (Post-Deploy)
- **Google Rich Results Test**: `https://search.google.com/test/rich-results`
- **Schema Markup Validator**: `https://validator.schema.org/`
