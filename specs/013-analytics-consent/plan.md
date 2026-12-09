# Implementation Plan: Visitor Analytics with Consent (Google Analytics, cookie banner, privacy policy)

**Branch**: `013-analytics-consent` (to be created from `devel`; work so far is uncommitted on `devel`) | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/013-analytics-consent/spec.md`

## Summary

Add Google Analytics 4 to the static Eleventy site in **advanced consent mode**, with the site's own bilingual consent banner (three categories: Analytics, Ad measurement, Ad personalisation), a "Cookie settings" control and "Privacy" link in every footer, and a new bilingual privacy policy page (`/privacy/`, `/cs/privacy/`). A small inline bootstrap in `<head>` sets Google's consent defaults from the visitor's stored choice (or GPC) and loads the tag only on the production host and never on a page that is being redirected by language routing. A deferred `consent.js` runs the banner, stores the choice for 12 months, updates consent, removes cookies on withdrawal and sends three key events (installer, portable, winget) plus informational events. Everything is driven by one `analytics` block in `site.json`; with no measurement ID the site is as today. Ad conversions and remarketing come from linking GA4 to Google Ads (author's accounts).

## Technical Context

**Language/Version**: JavaScript - Node.js 24 for the build and tests (CommonJS data files, ESM tools); browser scripts in plain ES5 without bundling, like `main.js` and the inline head scripts. Nunjucks templates, HTML, CSS.

**Primary Dependencies**: Eleventy 3 (existing). Google tag `gtag.js` loaded at run time from `www.googletagmanager.com` on the production host only. No new npm packages.

**Storage**: Visitor's browser only - `localStorage` item `tc-consent` (choice); Google cookies `_ga*`, `_gcl*` when granted. Configuration in `src/_data/site.json`. No server-side storage.

**Testing**: `node --test` (existing runner): unit tests of `consent.js` pure functions, the head bootstrap run in `node:vm` with stubs, the storage-inventory scan, and an in-memory Eleventy build (programmatic API) with the measurement off and on. Manual browser and production checks in [quickstart.md](quickstart.md).

**Target Platform**: Static site served by an assets-only Cloudflare Worker (`tandemcommander.org`); current evergreen browsers, desktop and phone, light and dark theme.

**Project Type**: Static website (Eleventy, `src/` → `public/`, `public/` committed).

**Performance Goals**: Site's own added code ≤ 10 KB transferred (SC-006); tag loaded `async` after the routing decision - no delay of first render; no layout shift from the banner.

**Constraints**: Nothing stored and no identifier sent before consent (FR-001); measurement only on allowed hosts (FR-015); no third-party consent platform (FR-004a); EN/CS parity enforced by the build; 404 page untouched; release tooling (`release:verify`) must keep passing.

**Scale/Scope**: 6 layout pages (home, release history, privacy × 2 languages); ~1 new template, 1 component, 1 inline script, 1 deferred script, 2 data files, ~60 i18n keys per language, ~5 test files.

All unknowns are resolved in [research.md](research.md) (R1-R15); a few values are marked **verify on production** (cookie lifetimes, remarketing audience population) and are checked in quickstart §C/§D.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` is the unfilled template - no ratified principles. The gates below are the project's established rules (specs 001-012, README):

| Gate | Status |
|---|---|
| **No third-party runtime dependency, no client analytics, no cookies** (spec 001 FR-012) | **Amended by this feature** (spec FR-021, author's decision 2026-12-09): one dependency - Google tag - is allowed, only on the production host, only under the consent rules. Fonts and all other assets stay self-hosted. Justified in Complexity Tracking. |
| All user-visible text in i18n catalogs, EN/CS parity enforced at build | Pass - new texts under `consent.*`, `privacy.*`, `footer.*`, `metaPrivacy.*`. |
| `site.json` is the single source of shared values | Pass - `analytics` block; controller details reuse `site.author`. |
| Derived values built in exactly one place (`installer.js` pattern) | Pass - `analytics.js` derives page config; link classification uses the same repo URL / file-name pattern. |
| Scripts without a build step; cache busting by `assetUrl` | Pass - `consent.js` loaded through `assetUrl`. |
| Progressive enhancement: site works without scripting | Pass - without scripts nothing is measured, the banner and control stay hidden, the Privacy link works. |
| `public/` committed, release tooling green | Pass - privacy page has no installer links; `release:verify` checks are unaffected (verified in tasks). |
| Never push / merge / deploy without the author | Pass - process rule. |

**Post-design re-check (after Phase 1)**: unchanged - the design adds no further external resource; the amendment is limited to the Google tag (FR-021 records it in spec 001).

## Project Structure

### Documentation (this feature)

```text
specs/013-analytics-consent/
├── plan.md                  # this file
├── research.md              # Phase 0 - R1-R15
├── data-model.md            # Phase 1 - config, consent choice, signals, inventory, events, pages
├── quickstart.md            # Phase 1 - author's account setup, local + production validation, Ads, Search Console
├── contracts/
│   ├── consent-ui.md        # banner, settings, footer control
│   ├── measurement-events.md# head bootstrap order, events, GA4 settings
│   └── privacy-page.md      # privacy policy page
├── checklists/requirements.md
└── tasks.md                 # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── _data/
│   ├── site.json                    # + "analytics" block (R13)
│   ├── analytics.js                 # NEW - derived config, ID validation, TC_ANALYTICS_ID override
│   ├── storage.js                   # NEW - storage inventory (R11)
│   ├── pages.json                   # + privacy/
│   └── i18n/{en,cs}.json            # + consent.*, privacy.*, footer.privacy/cookieSettings, metaPrivacy.*
├── _includes/
│   ├── layout.njk                   # routing sets tcRedirecting; config JSON + inline bootstrap; consent.js; consent component
│   ├── scripts/analytics-head.js    # NEW - inline head bootstrap (R2, R4, R5, R6)
│   ├── components/consent.njk       # NEW - banner + settings markup
│   ├── components/gallery-card.njk  # + data-scene
│   ├── components/release-shots.njk # + data-version
│   └── sections/footer.njk          # bottom line: Privacy link + Cookie settings button
├── pages/privacy.njk                # NEW - /privacy/, /cs/privacy/
├── js/consent.js                    # NEW - banner UI, storage, consent update, cookie removal, events
└── css/main.css                     # + consent box, footer legal links, privacy page table

eleventy.config.js                   # RICH_TEXT_KEYS for privacy paragraphs (if needed)

tests/
├── analytics.config.test.js         # NEW - config shape, ID format, hosts include domain
├── consent.logic.test.js            # NEW - parse/validate/expire choice, invariant, signals mapping, link classification, cookie names
├── analytics.head.test.js           # NEW - bootstrap in node:vm: host allow-list, tcRedirecting, GPC, defaults, order of gtag calls
├── privacy.inventory.test.js        # NEW - FR-019 scan
└── analytics.build.test.js          # NEW - in-memory build off/on: banner/control/tag presence, 404 untouched, sitemap, routing keeps search

specs/001-convert-design-export/spec.md  # FR-012 amendment note (FR-021)
specs/008-privacy-policy/                # removed (empty, untracked)
public/                                  # regenerated by npm run build
```

**Structure Decision**: Keep the existing single-site layout. New behaviour is split into an inline head bootstrap (must run before the tag, R2) and one deferred script (`consent.js`), both plain ES5 and unit-testable in Node; the privacy page follows the paginated-page pattern of `releases.njk`; configuration extends `site.json` with a derived data file like `installer.js`.

## Implementation order (for /speckit-tasks)

1. Config + derived data (`site.json`, `analytics.js`) and its tests - ID empty → nothing changes (SC-008 from the start).
2. Head bootstrap + routing flag + tests (US1/US2 foundation, FR-011, FR-014, FR-015).
3. `consent.js` logic + tests; banner component, CSS, i18n (US1).
4. Footer links, privacy page, storage inventory, inventory test (US3).
5. Events wiring, template attributes (US2, US4).
6. Build test off/on, `release:verify`, `npm run build`, manual quickstart §B.
7. Spec 001 amendment note, remove `specs/008-privacy-policy/`, README section on analytics.
8. Author: quickstart §A (ID), then production §C-§E after deploy.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| External runtime dependency (Google tag) despite spec 001 FR-012 | The author wants Google Ads; ad conversions and remarketing require Google's tag and consent signals (spec Clarifications) | Cloudflare Web Analytics (cookieless, no banner) cannot report conversions to Google Ads; server metrics cannot attribute downloads to ad clicks |
| Advanced consent mode (pings without consent) | Author's decision (Clarifications Q2): conversion modelling for visitors who refuse | Basic mode was offered and declined; the policy discloses the pings (FR-018) |
