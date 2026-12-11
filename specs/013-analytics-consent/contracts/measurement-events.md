# Contract: Measurement tag and events

> **Superseded in part by spec 014 (2026-12-11)**: the head bootstrap and consent signals now follow basic mode - see [014 contracts/measurement.md](../../014-analytics-basic-consent/contracts/measurement.md). The events (E1-E6) below still apply; nothing is imported into Google Ads.

**Feature**: 013-analytics-consent | Requirements: FR-001, FR-007, FR-008, FR-010 – FR-016 | Research: R2, R4, R5, R8, R9

## Head bootstrap (`src/_includes/scripts/analytics-head.js`, inlined)

Order inside `<head>` of every layout page when enabled:

1. theme script (existing)
2. language routing script (existing, default-language home only) - **sets `window.tcRedirecting = true` right before `location.replace`** and keeps `location.search + location.hash`
3. page config JSON (`<script id="tc-analytics" type="application/json">…</script>`)
4. bootstrap:
   - exit if `window.tcRedirecting` or `location.hostname` ∉ `hosts`;
   - `dataLayer`, `gtag`;
   - `consent default` from the valid stored choice, else all denied (GPC → all denied);
   - `set ads_data_redaction true`;
   - `js`, `config(id, { page_language, cookie_expires: 31536000, allow_google_signals: false })`;
   - append `<script async src="https://www.googletagmanager.com/gtag/js?id=…">`.
5. stylesheets, `main.js` (existing), `consent.js` (defer, `assetUrl`).

Off the allowed hosts nothing from Google is requested; `window.gtag` is undefined and every tracking call in `consent.js` is a no-op.

## Events

All events include `page_language`. Sent with `gtag('event', name, params)` only if `window.gtag` exists. Never `preventDefault`, never delay navigation or download.

| # | Trigger | Event | Params | GA4 key event | Ads conversion (imported by the author) |
|---|---|---|---|---|---|
| E1 | Primary-button or middle-button click on a link whose URL ends with `-x64-setup.exe` under `<repo>/releases/download/` | `download_installer` | `app_version`, `placement` | yes | "Download - installer" |
| E2 | Same, URL ends with `-x64-portable.zip` | `download_portable` | `app_version`, `placement` | yes | "Download - portable" |
| E3 | Click on the winget copy button (`[data-copy-target="winget-cmd"]`) | `winget_copy` | `app_version`, `placement` | yes | "Install - winget" |
| E4 | Click on any other link starting with `<repo>` | `github_click` | `link_kind` = `issues` (`/issues`), `releases` (`/releases` index), `release_notes` (`/releases/tag/…`), else `repo`; `placement` | no | - |
| E5 | Click on `a[data-pswp-width]` inside `[data-gallery]` or `[data-showcase]` | `gallery_open` | `scene` = nearest `[data-scene]` value | no | - |
| E6 | `toggle` to open on `details.release-shots` | `release_shots_open` | `version` = its `data-version` | no | - |

`placement`: `header` / `footer` if inside them, else the `id` of the nearest ancestor `section` (`top`, `new`, `gallery`, `project`, `story`, `download`, …), else `other`.

Template changes required: `data-scene="{{ scene.id }}"` on gallery/showcase items; `data-version="{{ version }}"` on `details.release-shots`.

**Not tracked**: theme switch, language switch, mobile menu, anchors within the page, links to gnu.org / LinkedIn / e-mail.

## GA4 property settings (author, see quickstart)

- Web stream for `https://tandemcommander.org`; enhanced measurement: **off** for Outbound clicks, File downloads, Page changes based on browser history; others default.
- Key events: `download_installer`, `download_portable`, `winget_copy`.
- Custom dimensions (event scope): `page_language`, `placement`, `app_version`, `link_kind`, `scene`.
- Data retention 14 months; Google signals off; link to Google Ads with personalised advertising enabled.

## Consent signals mapping

See [data-model.md §4](../data-model.md). `consent update` is sent on every saved change, before any event of the same click.
