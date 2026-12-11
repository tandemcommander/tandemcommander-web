# Contract: Cookie bar (two buttons) and "Cookie settings"

**Feature**: 014-analytics-basic-consent | Requirements: FR-002 – FR-004, FR-010, FR-017 | Research: R7, R9

Replaces the banner and settings parts of [013 consent-ui](../../013-analytics-consent/contracts/consent-ui.md). Unchanged from 013: inverse surface, placement, z-index, fonts, focus ring, no modal, no focus trap, `position: fixed` (no layout shift), rendered only when `analytics.enabled`, footer markup.

## Markup (`src/_includes/components/consent.njk`)

```text
<section class="consent" id="consent" role="region" aria-labelledby="consent-title" hidden>
  <h2 class="consent-title" id="consent-title">[icon] <span>Cookies</span></h2>
  <div class="consent-view" data-consent-view="banner">
    <div class="consent-body">
      <p class="consent-text">{consent.text} <a href="{locale.url}privacy/">{consent.privacyLink}</a></p>
      <p class="consent-status" data-consent-status hidden>
        <span data-consent-state="on" hidden>{consent.statusOn}</span>
        <span data-consent-state="off" hidden>{consent.statusOff}</span>
      </p>
    </div>
    <div class="consent-actions">
      <button type="button" class="consent-btn" data-consent-action="accept">{consent.accept}</button>
      <button type="button" class="consent-btn" data-consent-action="reject">{consent.reject}</button>
    </div>
  </div>
  <button type="button" class="consent-close" data-consent-action="close" title="{consent.close}" hidden>[×]<span class="visually-hidden">{consent.close}</span></button>
</section>
```

- Exactly two buttons with `data-consent-action`, `accept` then `reject`, of the same class.
- No settings view, no checkboxes, no `save`, no `settings` action, no `aria-expanded` / `aria-controls`.
- The wrapper `data-consent-view="banner"` stays, so the wide-screen slim-bar rules keep working. `.consent-body` keeps the text and the status line together as one item of the slim row.

## Texts (both catalogs)

| Key | EN | CS |
|---|---|---|
| `consent.text` | With your consent, Google Analytics counts visits and downloads on this site. Nothing is sent to Google without it; change your choice any time at the bottom of the page. | S vaším souhlasem počítá Google Analytics návštěvy a stažení na tomto webu. Bez souhlasu se Googlu nic neposílá; volbu změníte kdykoli dole na stránce. |
| `consent.accept` | Accept | Přijmout |
| `consent.reject` | Reject | Odmítnout |
| `consent.statusOn` | Measurement is currently allowed. | Měření je teď povoleno. |
| `consent.statusOff` | Measurement is currently not allowed. | Měření teď není povoleno. |
| `consent.title`, `consent.privacyLink`, `consent.close` | unchanged | unchanged |

## Layout

- Buttons: `grid-template-columns: repeat(2, 1fr)`. They are equal width, 34 px high on wide screens and 42 px on phones, and labels never wrap.
- **≥ 860 px**: one slim row: icon and title | text (and the status line when reopened) | two buttons | Close (when reopened, inline at the end of the row).
- **< 860 px**: a card or sheet as in 013. Close sits in the top-right corner, and the title row keeps room for it.
- The status line is a short second line under the text, in `--c-fg` with weight 600.
- Removed: all `.consent-option*`, `.consent-options`, `.consent-foot`, `.consent-privacy` rules, the switch drawing, the 359 px three-button rule, and the `scroll-padding-bottom` rules.

## Behaviour (`src/js/consent.js`)

| Situation | Result |
|---|---|
| Page is being redirected (`window.tcRedirecting`) | Nothing shown. |
| Valid stored choice | Bar hidden; footer control visible. |
| No valid choice, GPC on | Bar hidden; nothing stored; footer control visible. |
| No valid choice, GPC off | Bar shown without status line and without Close; focus not moved. |
| Accept | Store `{v, at, analytics:true}`; `window.tcMeasure.load()` if present; close. |
| Reject | Store `{v, at, analytics:false}`; if the tag was loaded on this page, opt-out flag and `consent update` denied; delete `_ga*`; close. |
| Footer "Cookie settings" / privacy-page button | Show the bar with the status line (on = stored true; off = stored false, GPC or none) and Close; focus moves to Accept. |
| Escape or Close in the reopened bar | No change. If there is still no choice (and no GPC), the bar goes back to the first-visit state (status and Close hidden); otherwise it is hidden. Focus returns to the control that reopened it. |
| Close of a bar not opened from a control | Not available (Close is hidden). |
| Storage unavailable | The choice applies to this page only; no error. |
| No scripting | Nothing shown; footer control hidden; Privacy link works. |

## Accessibility

- Native `<button>` elements with visible labels. Close has a visually hidden label and a `title`.
- The status line is plain text inside the region; it is read when focus enters the bar.
- WCAG AA contrast in both themes (as in 013).
