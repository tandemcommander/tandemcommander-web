# Contract: Consent banner, settings and footer control

**Feature**: 013-analytics-consent | Requirements: FR-002 – FR-009, FR-004a/b, FR-002a, FR-017, FR-022

Rendered only when measurement is enabled (`analytics.enabled`). All texts come from the i18n catalogs (`consent.*`, `footer.*`), both languages.

## Markup (server-rendered, hidden until the script decides)

- `components/consent.njk`, included by `layout.njk` at the end of `<body>` (all layout pages; not `404.html`).
- Root: `<section class="consent" id="consent" role="region" aria-labelledby="consent-title" hidden>`. Not a modal: no backdrop, no `aria-modal`, no focus trap.
- **Banner view**: heading `consent.title` (visually small), 2–3 sentences `consent.text`, link to the privacy page (`{{ locale.url }}privacy/`), three buttons of the same class, size and visual weight, in this order: **Accept all** (`consent.acceptAll`), **Reject all** (`consent.rejectAll`), **Settings** (`consent.settings`).
- **Settings view** (same box, replaces the banner view; `aria-expanded` on the Settings button):
  - "Necessary" - checked, disabled, with `consent.necessaryText`.
  - Three checkboxes, unchecked unless a stored choice says otherwise: Analytics, Ad measurement, Ad personalisation - each with a one-line description.
  - Buttons: **Save choice** (`consent.save`), **Accept all**, **Reject all**.
  - Toggling personalisation on checks ad measurement; unchecking ad measurement unchecks personalisation (invariant, data-model §3).
- **Footer**: the bottom legal line becomes `{{ site.domain }} · {{ site.license }} · <a href="…/privacy/">Privacy</a> · <button type="button" class="footer-legal-link" data-consent-open hidden>Cookie settings</button>`. The Privacy link is always present; the button is rendered only when enabled and unhidden by the script (pattern of the winget copy button).

## Layout

- ≥ 600 px wide: fixed box centred at the bottom (author's review 2026-12-09), `bottom` 16 px, width up to 900 px, max-height 80 vh with internal scroll; ≥ 860 px the banner view is two columns (text | three buttons) and the settings list two columns.
- < 600 px: fixed, full width at the bottom edge, buttons stacked in a row that wraps; height kept so that the header and at least half of the viewport remain visible.
- `position: fixed` → no layout shift (SC-005). Colours, fonts, radii, focus ring from the existing design tokens; light and dark theme.
- z-index above page content, below the PhotoSwipe viewer.

## Behaviour (`src/js/consent.js`)

| Situation | Result |
|---|---|
| Page is being redirected by language routing (`window.tcRedirecting`) | Nothing shown. |
| Valid stored choice | Banner hidden; footer control visible. |
| No valid choice, GPC on | Banner hidden; signals denied; nothing stored; footer control visible. |
| No valid choice, GPC off | Banner view shown. Focus is **not** moved into it on page load. |
| Accept all / Reject all | Store choice (§3 of the data model), `consent update`, close, return focus to `<main>` start only if focus was inside the box. |
| Settings | Switch to settings view; focus moves to its first checkbox. |
| Save choice | Store the checked state (invariant applied), update, close. |
| Footer "Cookie settings" | Open the settings view pre-filled with the current state (stored or GPC-refused = all off); focus moves into it; **Escape** or a Close button returns to the previous state without changing it and returns focus to the footer control. |
| Granted → denied for a category | `consent update` denied, remove that category's cookies (research R10). |
| Storage unavailable | Choice applies to the current page only; no error shown. |
| No scripting | Box stays hidden; footer control stays hidden; the Privacy link works. |

## Accessibility (SC-005)

- Every control is a native `<button>` / `<input type="checkbox">` with a visible label; visible focus ring.
- Region announced by its heading; the banner appears in DOM order at the end of `<body>`, so keyboard users reach it after the page content as well as by a skip-less Tab from the page end; it never traps focus.
- Text contrast meets WCAG AA in both themes.
