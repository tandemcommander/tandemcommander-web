# Quickstart: Visitor Analytics with Consent

**Feature**: 013-analytics-consent | Validation and launch guide. Details: [contracts/](contracts/), [data-model.md](data-model.md).

## A. Before implementation - author's accounts (done by the author, not in code)

1. **GA4**: analytics.google.com → new property "Tandem Commander" (time zone Prague, currency CZK) → Web stream `https://tandemcommander.org` → copy the **Measurement ID** `G-…`.
2. Web stream → Enhanced measurement: turn **off** Outbound clicks, File downloads, Page changes based on browser history events.
3. Admin → Data retention: **14 months**. Admin → Data collection: Google signals **off**.
4. Admin → Custom definitions → event-scoped dimensions: `page_language`, `placement`, `app_version`, `link_kind`, `scene`.
5. Send the Measurement ID; it goes to `site.json` → `analytics.measurementId`.

## B. Local validation (no Google requests)

```sh
npm test            # unit + build tests (consent logic, head bootstrap, inventory, built pages on/off)
npm run build       # public/ - check the diff
npm run dev         # http://localhost:8080
```

Expected on localhost (tag never loads, research R4):

| Step | Expected |
|---|---|
| Open `/` in a fresh profile | Banner centred at the bottom, in English; Network shows **no** request to `googletagmanager.com` / `google-analytics.com` |
| Open `/cs/` | Banner in Czech |
| Reject all → reload → `/releases/` → `/cs/privacy/` | Banner never returns; `localStorage.tc-consent` has `analytics:false, ads:false, personalization:false` |
| Footer "Cookie settings" | Settings open with current state; Escape closes, focus back on the footer control |
| Settings: tick personalisation only | Ad measurement gets ticked too; untick ad measurement → personalisation unticked |
| DevTools → emulate width 360 px, both themes | Full-width box at the bottom, readable, buttons usable, no layout shift |
| Keyboard only | All controls reachable and operable; no focus trap |
| Firefox with `privacy.globalprivacycontrol.enabled = true`, fresh profile | No banner; footer control opens settings with everything off |
| `localStorage.tc-consent` with `"v": 0` or `"at"` 13 months ago | Banner shown again |
| Build without ID (`site.json` empty) | No banner, no footer "Cookie settings", no `tc-analytics` / gtag in `public/**/*.html`; Privacy page exists and lists only necessary storage |
| `public/404.html` | Unchanged, no banner, no tag |

## C. Production validation (after the author deploys)

1. Fresh profile, open `https://tandemcommander.org/?gclid=TEST&utm_source=test&utm_campaign=qs` in a browser preferring Czech → lands on `/cs/?gclid=TEST&utm_source=test&utm_campaign=qs`.
2. Before choosing: DevTools → Application → Cookies: **no** `_ga*`, `_gcl*`. Network: `collect` requests carry `gcs=G100` (all denied) and no `cid` cookie value.
3. Accept all → page view appears immediately in GA4 Realtime / DebugView (enable with the Tag Assistant extension) with `page_language = cs`; cookies `_ga`, `_ga_<id>`, `_gcl_au` (and `_gcl_aw` because of `gclid`) appear - **compare names and lifetimes with the privacy page table** and update `storage.js` if Google set something else.
4. Click installer, portable, winget copy, a GitHub link, a gallery picture, open a version's screenshots on `/cs/releases/` → each event once in DebugView with the parameters from [measurement-events.md](contracts/measurement-events.md).
5. Cookie settings → Reject all → `_ga*` and `_gcl*` cookies gone; further `collect` requests show denied state.
6. Exactly one page view for step 1 (no `/` page view before `/cs/`).

## D. Google Ads (author, after C passes)

> **Superseded by spec 014 (2026-12-11)**: no conversions import, no remarketing audiences - see [014 quickstart §B](../014-analytics-basic-consent/quickstart.md).

1. GA4 Admin → Product links → Google Ads → link, enable **personalised advertising**.
2. GA4 → Key events: mark `download_installer`, `download_portable`, `winget_copy` (they show up after the first occurrence).
3. Google Ads → Goals → Conversions → Import → Google Analytics 4 → the three events; set the primary conversion(s).
4. Remarketing: GA4 → Audiences → e.g. "Visited, did not download" (visited AND NOT any of the three events, 30 days) → it is shared with the linked Ads account. Check after a few days that it populates (research R8).

## E. Search Console (author, outside the code)

Search Console → Add property → **Domain** `tandemcommander.org` → add the TXT record in Cloudflare DNS → Verify → Sitemaps → submit `https://tandemcommander.org/sitemap.xml`. Then link Search Console in GA4 (Admin → Product links).

## F. Pre-launch checklist (author)

- [ ] Privacy texts read through in both languages, especially the basis for anonymous pings (research R12, R15).
- [ ] Cookie table matches what production actually sets (C3).
- [ ] `consentVersion` = 1, `policyUpdated` = launch date.
