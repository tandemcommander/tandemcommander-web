# Contract: Consent banner, settings and footer control

> **Superseded in part by spec 014 (2026-12-11)**: the bar has two buttons and no settings panel - see [014 contracts/consent-ui.md](../../014-analytics-basic-consent/contracts/consent-ui.md). Look, placement and footer control below still apply.

**Feature**: 013-analytics-consent | Requirements: FR-002 – FR-009, FR-004a/b, FR-002a, FR-017, FR-022

Rendered only when measurement is enabled (`analytics.enabled`). All texts come from the i18n catalogs (`consent.*`, `footer.*`), both languages.

## Markup (server-rendered, hidden until the script decides)

- `components/consent.njk`, included by `layout.njk` at the end of `<body>` (all layout pages; not `404.html`).
- Root: `<section class="consent" id="consent" role="region" aria-labelledby="consent-title" hidden>`. Not a modal: no backdrop, no `aria-modal`, no focus trap.
- **Banner view**: heading `consent.title` ("Cookies", with an inline cookie icon, `aria-hidden`), 2 sentences `consent.text`, link to the privacy page (`{{ locale.url }}privacy/`), three buttons of the same class, size, width and visual weight, in this order: **Accept all** (`consent.acceptAll`), **Reject all** (`consent.rejectAll`), **Settings** (`consent.settings`).
- **Settings view** (same box, replaces the banner view; `aria-expanded` on the Settings button):
  - One row per category: name and a one-line description on the left, the native checkbox drawn as a switch on the right (the whole row is its label).
  - "Necessary" - checked, disabled, with `consent.necessaryText` and the `consent.alwaysOn` tag.
  - Three checkboxes, unchecked unless a stored choice says otherwise: Analytics, Ad measurement, Ad personalisation - each with a one-line description.
  - The privacy link comes first in the view and is shown in the header row, left of Close.
  - Footer: the buttons **Save choice** (`consent.save`), **Accept all**, **Reject all** - same style and width; the footer is sticky at the bottom edge of the box when the list has to scroll, and the box has a matching scroll padding so a focused switch is never hidden under it.
  - **Close** (`consent.close`): an icon button (×) in the top-right corner, its label visually hidden; last in the tab order.
  - Toggling personalisation on checks ad measurement; unchecking ad measurement unchecks personalisation (invariant, data-model §3).
- **Footer**: the bottom legal line becomes `{{ site.domain }} · {{ site.license }} · <a href="…/privacy/">Privacy</a> · <button type="button" class="footer-legal-link" data-consent-open hidden>Cookie settings</button>`. The Privacy link is always present; the button is rendered only when enabled and unhidden by the script (pattern of the winget copy button).

## Layout

- Inverse surface (author's review 2026-12-10): a dark ink bar on the light theme, a pale bar on the dark theme, with consent-local colour properties scoped like the site tokens; brand orange for the icon, links, switches and focus ring.
- ≥ 860 px wide: the banner is one slim bar centred at the bottom, `bottom` 16 px, as wide as its content up to 1200 px: icon + title | separator | two lines of text with the privacy link | three buttons of equal width (34 px high, labels never wrap). 860–1199 px: the title word is visually hidden (icon stays) so the text keeps to few lines. Requires `:has()`; without it the banner falls back to the stacked card.
- 600–859 px: the banner is a centred card up to 560 px, title above the text, buttons in a row of three equal columns.
- Settings view at ≥ 600 px: a centred panel up to 560 px wide, max-height 80 vh with internal scroll.
- < 600 px: a floating sheet with an 8 px inset at the bottom edge (plus the safe area), buttons 42 px high in one row of three equal columns (below 360 px Accept all and Reject all share a row and Settings / Save choice get a full-width row); max-height 50 vh with internal scroll, so the header and at least half of the viewport remain visible.
- `position: fixed` → no layout shift (SC-005). Fonts, radii and the brand colour from the existing design tokens; light and dark theme.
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
