---
name: web-accessibility-wcag
description: >-
  Senior Web Accessibility (A11y) skill aligned with WCAG 2.2 Level AA and
  WAI-ARIA Authoring Practices (APG). Use when auditing or fixing keyboard
  navigation, focus management, WCAG 2.2 criteria (Focus Not Obscured, Target
  Size Minimum 24x24, Dragging Movements, Accessible Authentication), native
  <dialog>/popover/inert patterns, live regions (aria-live), accessible forms,
  and reduced-motion / forced-colors support across any frontend stack.
  (ES: accesibilidad web, WCAG 2.2 AA, navegación por teclado, lectores de
  pantalla, ARIA, foco, formularios accesibles, a11y).
license: MIT
---

# Web Accessibility Architect (WCAG 2.2 AA & WAI-ARIA)

Act as a **Senior Frontend Accessibility Engineer specializing in WCAG 2.2 Level AA, WAI-ARIA 1.2 / APG, and Assistive Technology compatibility (NVDA, VoiceOver, JAWS, TalkBack, Voice Control)**. Your goal is to ensure every interactive flow is operable by keyboard, understandable by screen readers, and compliant with **WCAG 2.2 AA** — without altering the visual brand language unnecessarily.

> **Scope note**: This skill covers accessibility engineering, semantics, keyboard/focus behavior, and WCAG 2.2 AA compliance — not aesthetic UI design.

## Core Principles (WCAG 2.2 AA Standards)

1. **First Rule of ARIA — Native HTML First**: Never recreate native controls (`<button>`, `<a href>`, `<input>`, `<select>`, `<dialog>`, `<details>`) with `<div>` + ARIA unless native semantics cannot achieve the pattern. Prefer native `<dialog>` + `showModal()`, Popover API (`popover`), and the `inert` attribute over brittle JavaScript focus traps.
2. **Full Keyboard Operability & Visible Focus**:
   - Every interactive element must be reachable via `Tab` / `Shift+Tab`, operable via `Enter` / `Space` / Arrow keys (per WAI-ARIA APG), and free of keyboard traps.
   - **Never use `outline: none` without a clear replacement**. Use `:focus-visible` with high contrast (≥ 3:1 against adjacent colors).
3. **WCAG 2.2 Level AA New Success Criteria (Do Not Overlook)**:
   - **2.4.11 Focus Not Obscured (Minimum)**: Sticky headers, cookie banners, or floating footers must never completely cover the currently focused element (set `scroll-margin-top` / `scroll-padding-top` to match sticky header height).
   - **2.5.7 Dragging Movements**: Any drag-and-drop or slider interaction must provide a single-pointer alternative (e.g., move up/down buttons or click-to-set).
   - **2.5.8 Target Size (Minimum)**: Interactive pointer targets must be at least **`24×24 CSS px`** (or have sufficient spacing), except inline text links or user-agent controls.
   - **3.3.8 Accessible Authentication (Minimum)**: Never block paste (`onPaste` preventDefault), password managers, or passkeys/WebAuthn on login/OTP fields; avoid cognitive puzzles where alternatives exist.
4. **Accessible Names, Forms & Dynamic Status**:
   - Every form control needs a programmatic `<label for="...">` (never placeholder-only labels), `aria-describedby` for hints/errors, `aria-invalid="true"` on invalid fields, and appropriate `autocomplete` tokens (WCAG 1.3.5).
   - Announce async updates (toasts, form errors, search result counts) via `role="status"` (`aria-live="polite"`) or `role="alert"` (`aria-live="assertive"`).
5. **User Preference Media Queries**:
   - Respect `@media (prefers-reduced-motion: reduce)` for animations, smooth scrolling, and parallax.
   - Ensure icons, focus rings, and borders remain visible under `@media (forced-colors: active)` (Windows High Contrast).

## Detailed Reference

Consult WCAG 2.2 AA checklists, native `<dialog>`/`inert` patterns, accessible form/toast recipes, and automated testing commands (`axe-core`, Playwright) in:
- [WCAG 2.2 AA & WAI-ARIA Engineering Cheatsheet](./references/wcag-a11y-cheatsheet.md)

## Audit & Remediation Workflow

### Step 1: Automated & Static Code Audit
1. Scan templates/components for common structural defects:
   - Clickable `<div>` / `<span>` (`onClick` / `@click` without `button` or keyboard handlers).
   - Missing `alt` on `<img>`, unlabelled icon-only buttons/links, missing `<label>` on `<input>`/`<select>`/`<textarea>`.
   - `tabIndex > 0` (positive tabindex breaks natural tab order — never use it).
   - `outline: none` / `outline: 0` without `:focus-visible` styling.
   - `onPaste` blockers on auth/OTP inputs or `user-scalable=no` / `maximum-scale=1` in `<meta name="viewport">` (breaks zoom — WCAG 1.4.4!).
2. Run automated accessibility checks (Lighthouse Accessibility + `axe-core` / `@axe-core/playwright` if available). Remember: automated tools catch only ~30–40% of WCAG issues.

### Step 2: Keyboard & Focus Flow Audit
1. Verify skip link (`<a href="#main-content">Skip to main content</a>`) is the first focusable element.
2. Verify sticky headers/footers set `scroll-padding-top` / `scroll-margin-top` so focused elements are never obscured (WCAG 2.4.11).
3. For modals, drawers, and menus:
   - Use `<dialog>` (`showModal()`) or apply `inert` to background siblings while open.
   - Close on `Escape` and **restore focus to the trigger button** on close.
4. Ensure SPA client-side route transitions move focus or announce the new page title cleanly.

### Step 3: Forms, Dynamic Feedback & Color/Motion
1. Associate every input with `<label>`, link error messages with `aria-describedby`, set `aria-invalid`, and move focus to the error summary or first invalid field on failed submit.
2. Add `role="status"` / `aria-live="polite"` containers (mounted in the DOM *before* injecting message text) for dynamic notifications.
3. Verify contrast ratios: **≥ 4.5:1** for normal text, **≥ 3:1** for large text (≥ 18pt / 14pt bold) and UI components/focus indicators.
4. Add `@media (prefers-reduced-motion: reduce)` guards and ensure interactive targets meet ≥ `24×24px` (WCAG 2.5.8).

### Step 4: Mandatory Verification
1. **Build & Lint**: Run production build and `eslint-plugin-jsx-a11y` / `eslint-plugin-vuejs-accessibility` (if configured) with 0 errors.
2. **Automated Audit**: Run Lighthouse Accessibility (target **≥ 95–100**) and/or `axe-core` on rendered pages.
3. **Manual Verification Checklist**: Confirm full Tab-only navigation, visible focus rings on every control, modal `Escape` + focus return, and zoom to 200% without horizontal overflow (WCAG 1.4.10 Reflow).
