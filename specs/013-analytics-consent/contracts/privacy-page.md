# Contract: Privacy policy page

> **Superseded in part by spec 014 (2026-12-11)**: one purpose, no "Without your consent" section, no ads, no legitimate interest - see [014 contracts/privacy-page.md](../../014-analytics-basic-consent/contracts/privacy-page.md).

**Feature**: 013-analytics-consent | Requirements: FR-017 – FR-019, FR-021, FR-022 | Research: R11, R12

## Addresses and navigation

- `src/pages/privacy.njk`, paginated over `languages` (as `releases.njk`): `/privacy/` (en), `/cs/privacy/` (cs); `pagePath: "privacy/"`, `metaKey: "metaPrivacy"` (title, description).
- `pages.json` gains `{ "path": "privacy/", "priority": "0.3" }` → sitemap with hreflang alternates; canonical / hreflang in `<head>` work through the existing layout.
- Linked from: footer bottom line of every page ("Privacy" / "Ochrana soukromí"), the consent banner text. The language switcher keeps the visitor on the policy (same `pagePath`).

## Sections (in this order; texts under `privacy.*` in both catalogs)

1. **Who runs this site** - `site.author.name`, `mailto:site.author.email` (not duplicated in the catalogs).
2. **What the site does without asking** - theme and language remembered in the browser after the visitor uses the switchers; the consent choice itself; the hosting platform's server metrics (no cookies).
3. **With your consent** - one paragraph per category: Analytics, Ad measurement, Ad personalisation (what, why, which service).
4. **Without your consent** *(only when enabled)* - anonymous cookieless pings (page address, time, browser type, consent state; no identifier) used by Google for aggregate modelling; basis: legitimate interest.
5. **Who receives the data** *(only when enabled)* - Google Ireland Ltd / Google LLC; transfer to the USA under the EU-US Data Privacy Framework.
6. **Cookies and browser storage** - table from `src/_data/storage.js`: name, kind, provider, purpose, lifetime; measurement rows only when enabled. A note that cookies Google sets on its own domains are governed by Google and can be managed at Google's ad settings.
7. **How long** - GA4 data 14 months; consent choice 12 months.
8. **Legal basis** - consent (categories), legitimate interest (pings), necessity (theme, language, consent choice).
9. **Your rights** - access, rectification, erasure, restriction, objection, withdrawal of consent at any time; complaint to the Office for Personal Data Protection (ÚOOÚ, uoou.gov.cz).
10. **Change your choice** *(only when enabled)* - button that opens the consent settings (`data-consent-open`).
11. **Last updated** - `analytics.policyUpdated`, formatted with the existing `releaseDate` filter.

## Checks

- Build: i18n parity (existing) covers all `privacy.*`, `consent.*`, new `footer.*` and `metaPrivacy.*` keys.
- Test (FR-019): every `localStorage` key and cookie name the site's scripts write appears in `storage.js`.
- Test (FR-023): privacy pages exist in both languages; in the sitemap; sections 4, 5, 10 and measurement rows absent when disabled.
