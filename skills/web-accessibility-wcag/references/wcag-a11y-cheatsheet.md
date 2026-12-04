# Senior Reference: WCAG 2.2 Level AA & WAI-ARIA Engineering

Production accessibility patterns aligned with **WCAG 2.2 AA** (current W3C standard) and modern native HTML APIs.

---

## 1. Key WCAG 2.2 Level AA Requirements (Including New Criteria)

| Criterion | Level | Engineering Requirement |
| :--- | :--- | :--- |
| **1.4.3 Contrast (Minimum)** | AA | Normal text ≥ **4.5:1**; large text (≥ 18pt / 14pt bold) & UI/focus indicators ≥ **3:1** (1.4.11). |
| **1.4.4 Resize Text / 1.4.10 Reflow** | AA | Never set `user-scalable=no` or `maximum-scale=1`; support 200% zoom and 320px viewport without horizontal scrolling. |
| **2.1.1 Keyboard / 2.1.2 No Keyboard Trap** | A | 100% operable via keyboard; `Escape` closes modals/popovers and restores focus to the trigger. |
| **2.4.11 Focus Not Obscured (Minimum)** *(WCAG 2.2)* | AA | Sticky headers, cookie banners, or floating bars must not completely hide the focused element. Use `scroll-padding-top` / `scroll-margin-top`. |
| **2.5.7 Dragging Movements** *(WCAG 2.2)* | AA | Every drag interaction (kanban, sliders, sortable lists) must offer a single-pointer click/button alternative. |
| **2.5.8 Target Size (Minimum)** *(WCAG 2.2)* | AA | Interactive targets ≥ **`24×24 CSS px`** (or adequate spacing so a 24px circle doesn't intersect adjacent targets). |
| **3.3.8 Accessible Authentication** *(WCAG 2.2)* | AA | Never block paste, password managers, or passkeys/WebAuthn on login/OTP forms. |

---

## 2. Modern Native Patterns (Prefer Over Custom ARIA)

### A. Native Accessible Modal (`<dialog>`)
`<dialog>` opened via `dialog.showModal()` natively provides top-layer stacking, `Escape` key dismissal, and background `inert` behavior:

```html
<button type="button" id="open-btn">Open Settings</button>

<dialog id="settings-dialog" aria-labelledby="dialog-title">
  <h2 id="dialog-title">Account Settings</h2>
  <p>Dialog body content.</p>
  <form method="dialog">
    <button type="submit">Close</button>
  </form>
</dialog>
```

For custom drawers/overlays that cannot use `<dialog>`, set the native `inert` attribute on `<main>` / `<header>` / `<footer>` while the overlay is open, and call `triggerRef.focus()` on close.

### B. Sticky Header Focus Offset (WCAG 2.4.11)
```css
html {
  scroll-padding-top: 5rem; /* Match sticky header height */
}

:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### C. Accessible Form Field + Live Error Feedback
```html
<div>
  <label for="email">Work email</label>
  <input
    id="email"
    name="email"
    type="email"
    autocomplete="email"
    aria-invalid="true"
    aria-describedby="email-hint email-error"
    required
  />
  <p id="email-hint">We will send your receipt here.</p>
  <p id="email-error" role="alert">Please enter a valid email address.</p>
</div>
```

### D. Live Region for Async Toasts / Result Counts
Mount the live region in the DOM **empty at initial render**, then update its text content when events occur:
```html
<div role="status" aria-live="polite" aria-atomic="true" class="sr-only">
  <!-- Inject status text dynamically: "12 results found" or "Saved changes" -->
</div>
```

---

## 3. Cross-Platform Static Audit Commands

### macOS / Linux
```bash
# Detect clickable divs/spans, positive tabindex, outline removal, or viewport zoom lock
rg -n '<(div|span)[^>]+(onClick|@click)|tabIndex=\{?[1-9]|tabindex="[1-9]|outline:\s*(none|0)|user-scalable=no|maximum-scale=1' src/ app/

# Detect paste blocking on auth fields (violates WCAG 3.3.8)
rg -n 'onPaste|addEventListener\(['\''"]paste' src/ app/
```

### Windows (PowerShell)
```powershell
Get-ChildItem -Path src -Recurse -Include *.jsx,*.tsx,*.vue,*.svelte,*.astro,*.html,*.css | Select-String -Pattern '<(div|span)[^>]+(onClick|@click)|tabIndex=\{?[1-9]|tabindex="[1-9]|outline:\s*(none|0)|user-scalable=no|maximum-scale=1'
```

### Automated Runtime Testing (`@axe-core/playwright`)
```ts
import AxeBuilder from '@axe-core/playwright';

const results = await new AxeBuilder({ page })
  .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
  .analyze();
expect(results.violations).toEqual([]);
```
