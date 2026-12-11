# Quickstart: Analytics Only, Basic Consent Mode

**Feature**: 014-analytics-basic-consent | Validation and launch guide. Details: [contracts/](contracts/), [data-model.md](data-model.md).

## A. Local validation (no Google requests possible on localhost)

```sh
npm test               # consent logic, head bootstrap (basic mode), inventory, built pages on/off
npm run release:verify # release tooling still green
npm run build          # public/ - check the diff
TC_ANALYTICS_ID=G-TEST0000 npm run dev   # http://localhost:8080 (the ID is set anyway in site.json)
```

| Step | Expected |
|---|---|
| Fresh profile, open `/` | Bar centred at the bottom: text naming Google Analytics only, **Accept** and **Reject**, no Settings. Network: **no** request to any Google host. |
| `/cs/` | Czech bar: "Přijmout" / "Odmítnout", the Q5 text. |
| Reject → reload → `/releases/` → `/cs/privacy/` | Bar does not return. `localStorage.tc-consent` = `{"v":2,"at":"…","analytics":false}`. |
| Footer "Cookie settings" | Bar reopens with "Measurement is currently not allowed.", Close icon; focus on Accept. Escape closes without a change and focus returns to the footer link. |
| Accept from the reopened bar | Stored `analytics:true`; bar closes (on localhost no tag loads: `window.tcMeasure` is absent off the production hosts). |
| `tc-consent` with `"v":1` (old three-purpose form) | Bar shown again. |
| DevTools width 360 px and 320 px, both themes | Two equal buttons in one row, labels not wrapped, no layout shift. |
| Keyboard only | Bar reachable at the end of the page, both buttons and Close operable, no focus trap. |
| Firefox with GPC on, fresh profile | No bar; "Cookie settings" opens it with "not allowed". |
| `/privacy/`, `/cs/privacy/` | One purpose, the "nothing is sent" sentence, no pings section, no Google Ads, table with 5 rows (theme, language, choice, `_ga`, `_ga_<ID>`), "Last updated: December 11, 2026" (CS "Naposledy upraveno: 11. prosince 2026"). |
| `public/404.html` | Unchanged. |

## B. Google-side settings (author, before or right after deployment)

1. GA4 → Admin → Data collection → **Google signals: off** (check it stays off).
2. GA4 → Admin → Data collection → **Ads personalisation**: turn **off** for all regions ("Allow ads personalisation" unchecked).
3. Google Ads link (Admin → Product links), if it exists: **keep it**. Do not import the key events as conversions, and do not create remarketing audiences.
4. Admin → Data retention: stays **14 months**.
5. Admin → Data collection → **Granular location and device data**: stays **on**.
6. Spec 013 quickstart §D (Google Ads conversions, remarketing) is **superseded**; skip it.

## C. Production validation (after the author deploys)

1. Fresh profile, `https://tandemcommander.org/?utm_source=test&utm_campaign=qs` with a Czech-preferring browser → lands on `/cs/?utm_source=test&utm_campaign=qs`.
2. **Before choosing**: Network filtered by `google`: **no requests at all**. Application → Cookies: nothing.
3. Reject → browse three pages: still no Google request, no cookie.
4. Footer "Cookie settings" → Accept → **one** page view in GA4 Realtime / DebugView with `page_language = cs` and source `test`. Cookies: `_ga`, `_ga_9BR9PWC6ZB` only; **no** `_gcl_*`. Network: only `www.googletagmanager.com` and the Analytics collection host. **No** `doubleclick.net`, `googleadservices.com` or `google.com/ccm` requests (research R3).
5. Click installer, portable, winget copy, a GitHub link, a gallery picture, open a version's screenshots on `/cs/releases/` → one event each in DebugView.
6. "Cookie settings" → Reject → `_ga*` cookies gone. Click a download → **no** request to Google. Next page: no `gtag/js` request.
7. Accept again on the same page → measurement resumes (events appear), no second page view for that page.
