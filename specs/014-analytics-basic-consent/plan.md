# Implementation Plan: Analytics Only, Basic Consent Mode (no ads, no remarketing)

**Branch**: `014-analytics-basic-consent` | **Date**: 2026-12-11 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/014-analytics-basic-consent/spec.md`

## Summary

Narrow spec 013's measurement to a single consent purpose, Analytics, and move Google's tag from *advanced* to *basic* consent mode. The inline head bootstrap no longer loads the tag for everyone. It defines a loader that runs only on the production hosts, never on a page being redirected, and only when the visitor has a valid stored "analytics: yes" choice (consent version 2). `consent.js` calls the same loader when the visitor accepts, so the current page view is recorded without a reload. On withdrawal it turns the tag off for the rest of the page (GA opt-out flag + consent update), deletes the `_ga*` cookies and stores the refusal. Even with consent, the tag is told that ad storage, ad user data and ad personalisation are denied, and Google signals and ad personalisation signals are off.

The cookie bar keeps its 2026-12-10 look but has only **Accept / Reject**. "Cookie settings" reopens the same bar with a sentence giving the current state and an icon Close. The settings panel, its switches and every ad text are removed. The privacy policy loses the pings section, the ad purposes, Google Ads, the ad-settings note, the legitimate-interest basis and the `_gcl_*` / Google-domain rows. Spec 013 gets amendment notes. Tests are updated to the new behaviour, and `public/` is rebuilt.

## Technical Context

**Language/Version**: JavaScript. Node.js 24 runs the build and tests (CommonJS data files). Browser scripts are plain ES5 without bundling (inline head script, deferred `consent.js`). Templates are Nunjucks, plus CSS.

**Primary Dependencies**: Eleventy 3 (existing). Google tag `gtag.js` from `www.googletagmanager.com`, now loaded **only after consent**. No new packages.

**Storage**: Visitor's browser only. `localStorage` `tc-consent` becomes `{v: 2, at, analytics}`. Google cookies `_ga`, `_ga_<ID>` are set only with consent. Configuration lives in `src/_data/site.json` → `analytics` (`consentVersion` 1 → 2, `policyUpdated`).

**Testing**: `node --test`. Unit tests cover `consent.js` pure functions, and the head bootstrap runs in `node:vm` with stubs. The storage-inventory scan stays. The in-memory Eleventy build runs with measurement off and on. Manual browser and production checks are in [quickstart.md](quickstart.md).

**Target Platform**: Static site on an assets-only Cloudflare Worker (`tandemcommander.org`); evergreen browsers, desktop and phone, light and dark theme.

**Project Type**: Static website (Eleventy, `src/` → `public/`, `public/` committed).

**Performance Goals**: No third-party bytes before consent (SC-007). `consent.js` gets smaller than today (FR-022). No layout shift.

**Constraints**:
- Nothing requested from Google before consent (FR-001).
- Advertising signals denied whenever the tag runs (FR-005).
- Leftover `_gcl_*` cookies are not touched (FR-009).
- EN/CS parity is enforced by the build.
- The 404 page stays untouched.
- `release:verify` and the release skill keep passing.

**Scale/Scope**: About 12 files changed:
- Scripts and templates: head bootstrap, `consent.js`, `consent.njk`, `privacy.njk`.
- Styles: CSS block.
- Data: `storage.js`, `site.json`, two catalogs.
- Tests: four test files.
- Docs: README and spec 013 notes.
- `public/` is regenerated.

No unknowns remain. Decisions are in [research.md](research.md) (R1-R10). Request hosts and cookie behaviour after consent are marked **verify on production** (quickstart §C).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` is the unfilled template, with no ratified principles. The gates are the project's established rules (specs 001-013, README):

| Gate | Status |
|---|---|
| Third-party runtime only as amended by spec 013 (Google tag, production hosts, consent rules) | Pass. Narrower than before: the tag now loads only after consent. |
| All user-visible text in i18n catalogs, EN/CS parity enforced at build | Pass. Keys are removed and added in both catalogs together. |
| `site.json` is the single source of shared values | Pass. Only `consentVersion` and `policyUpdated` change. |
| Scripts without a build step; cache busting by `assetUrl` | Pass. Unchanged loading. |
| Progressive enhancement: site works without scripting | Pass. Without scripts nothing loads and the bar stays hidden. |
| `public/` committed, release tooling green | Pass. Rebuilt; `npm test` and `npm run release:verify` are run in tasks. |
| Never push / merge / deploy without the author | Pass. Process rule. |

**Post-design re-check**: unchanged. The design removes behaviour and adds no dependency.

## Project Structure

### Documentation (this feature)

```text
specs/014-analytics-basic-consent/
├── plan.md                   # this file
├── research.md               # Phase 0 - R1-R10
├── data-model.md             # Phase 1 - config, consent choice v2, signals, inventory, events
├── quickstart.md             # Phase 1 - local + production validation, Google-side settings
├── contracts/
│   ├── consent-ui.md         # two-button bar, reopened state, footer control
│   ├── measurement.md        # loader, basic-mode sequence, withdrawal, events
│   └── privacy-page.md       # sections after the change
├── checklists/requirements.md
└── tasks.md                  # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── _data/
│   ├── site.json                    # analytics.consentVersion 2, policyUpdated
│   ├── storage.js                   # drop _gcl_* and Google-domain rows; categories necessary | analytics
│   └── i18n/{en,cs}.json            # consent.* reduced (accept, reject, statusOn, statusOff, close …),
│                                    # privacy.* without ads / pings, + noConsentText
├── _includes/
│   ├── scripts/analytics-head.js    # basic mode: loader window.tcMeasure, loads only on valid consent
│   └── components/consent.njk       # one view, two buttons, status line, Close (reopened only)
├── pages/privacy.njk                # one purpose, no pings / ads sections, no ad-settings note
├── js/consent.js                    # single category; load / disable tag; _ga cleanup only; events gated
└── css/main.css                     # two-column buttons, status, Close in the bar; settings styles removed
tests/
├── analytics.head.test.js           # basic-mode bootstrap
├── consent.logic.test.js            # v2 choice, signals, cookie cleanup
├── analytics.build.test.js          # two buttons, no settings view, policy without ads / pings
└── privacy.inventory.test.js        # no ad rows, _gcl_ never removed by the site
specs/013-analytics-consent/          # amendment notes (FR-021)
README.md                             # "Analytics and consent" section
public/                               # regenerated by npm run build
```

**Structure Decision**: The existing single static-site layout. Every change is to an existing file. No new source files apart from this feature's documentation.

## Complexity Tracking

No violations. The feature removes behaviour.
