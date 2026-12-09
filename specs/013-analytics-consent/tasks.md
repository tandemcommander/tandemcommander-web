---

description: "Task list for 013-analytics-consent"
---

# Tasks: Visitor Analytics with Consent (Google Analytics, cookie banner, privacy policy)

**Input**: Design documents from `specs/013-analytics-consent/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: Included - the spec requires automated checks (FR-019, FR-023). Runner: `node --test` (`npm test`). Test tasks are written before the code they cover and must fail first.

**Organization**: Grouped by user story (spec priorities: US1 P1, US2 P1, US3 P2, US4 P2, US5 P3).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on unfinished tasks)
- **[Story]**: US1-US5 from spec.md
- Paths are relative to the repository root `D:\Projects\tandemcommander-web`

## Conventions for every task

- Browser scripts are plain ES5 (`var`, `function`, no modules, no arrow functions), like `src/js/main.js` and the inline scripts in `src/_includes/layout.njk`; every `localStorage` access is wrapped in `try/catch`.
- Every user-visible string goes to **both** `src/_data/i18n/en.json` and `src/_data/i18n/cs.json` (the build fails on missing keys; markup in a value needs the key in `RICH_TEXT_KEYS` in `eleventy.config.js`). Czech texts are natural Czech, not word-for-word translations.
- Nothing may change the site when `site.json` → `analytics.measurementId` is `""` except the new privacy page and its footer link (spec FR-020, SC-008).
- Local runs with measurement enabled: `TC_ANALYTICS_ID=G-TEST0000 npm run dev` (the tag still never loads on localhost - research R4).
- Do not push, merge or deploy; commits only after the author approves.

---

## Phase 1: Setup

**Purpose**: Branch and housekeeping decided in clarify.

- [ ] T001 With the author's approval, create branch `013-analytics-consent` from `devel` and commit `specs/013-analytics-consent/` and `.specify/feature.json` as the first commit
  - *2026-12-09: branch `013-analytics-consent` created from `devel`; the commit waits for the author's approval (T039).*
- [X] T002 [P] Delete the empty, untracked folder `specs/008-privacy-policy/` (Clarifications Q14; spec FR-021)
- [X] T003 [P] Record the amendment in `specs/001-convert-design-export/spec.md`: under FR-012 add a note "Amended 2026-12-09 by spec 013 (013-analytics-consent): Google Analytics may load on the production host only, under the consent rules of spec 013; everything else in FR-012 stays in force"; do the same next to the clarification at line 18

---

## Phase 2: Foundational (blocking all stories)

**Purpose**: Configuration, the head bootstrap that sets consent defaults before Google's tag, the routing flag, and the in-memory build helper used by later tests.

- [X] T004 Add the `analytics` block to `src/_data/site.json` exactly as in data-model §1: `"analytics": { "measurementId": "", "consentVersion": 1, "consentMonths": 12, "hosts": ["tandemcommander.org", "www.tandemcommander.org"], "policyUpdated": "2026-12-09" }`
- [X] T005 [P] Write `tests/analytics.config.test.js`: `measurementId` is `""` or matches `^G-[A-Z0-9]{6,}$`; `consentVersion` integer ≥ 1; `consentMonths` = 12; `hosts` non-empty and contains `site.domain`; `policyUpdated` is a valid `YYYY-MM-DD`; `require("../src/_data/analytics.js")()` returns `enabled:false` for `""`, `enabled:true` with `TC_ANALYTICS_ID=G-TEST0000` (set/restore `process.env` in the test), and throws on `TC_ANALYTICS_ID=UA-1`
- [X] T006 Create `src/_data/analytics.js` (CommonJS function export like `src/_data/installer.js`): read `site.json`; id = `process.env.TC_ANALYTICS_ID` if defined, else `analytics.measurementId`; throw `analytics: invalid measurement ID "<id>"` if not `""` and not `^G-[A-Z0-9]{6,}$`; return `{ enabled, id, consentVersion, consentMonths, hosts, policyUpdated, config(lang) }` where `config(lang)` returns the page-config object of data-model §2 (`id, hosts, cv, months, lang, domain, version, repo`)
- [X] T007 Create `tests/helpers/build.js`: `async function buildSite(measurementId)` sets `process.env.TC_ANALYTICS_ID`, imports `@11ty/eleventy`, runs `new Eleventy("src", <tmp dir name>, { quietMode: true }).toJSON()` (writes nothing), restores the env, and returns `{ pages: Map<outputPath-like url, html> }` keyed by URL (`/`, `/cs/`, `/releases/`, `/cs/releases/`, `/privacy/`, `/cs/privacy/`, `/sitemap.xml`); passthrough files are not included, so `404.html` is read from `src/root/404.html` by the tests that need it. Clear the `require` cache of `src/_data/*.js` between builds so the env override is re-read
- [X] T008 In `src/_includes/layout.njk` language-routing script: set `window.tcRedirecting=true;` immediately before `location.replace(target+location.search+location.hash);` (keep search and hash exactly as now - FR-011, FR-014)
- [X] T009 [P] Write `tests/analytics.head.test.js` running `src/_includes/scripts/analytics-head.js` in `node:vm` with stubs (`window`, `document.getElementById('tc-analytics').textContent` = config JSON, `document.createElement`, `document.head.appendChild` recorder, `localStorage`, `navigator`, `location.hostname`, `Date`): (a) hostname `localhost` → no `dataLayer` entries, no script appended; (b) `window.tcRedirecting` → nothing; (c) production host, no stored choice → first `dataLayer` entry is `consent default` with all four signals `denied`, then `set ads_data_redaction true`, then `js`, then `config` with `page_language`, `cookie_expires: 31536000`, `allow_google_signals: false`, and one async script `https://www.googletagmanager.com/gtag/js?id=<id>`; (d) valid stored `tc-consent` `{v:1, at:<today>, analytics:true, ads:false, personalization:false}` → default has `analytics_storage: granted`, others denied; (e) stored choice with `v:0` or `at` 13 months old → all denied; (f) `navigator.globalPrivacyControl = true`, no stored choice → all denied; with a stored granted choice → stored choice wins; (g) `localStorage` throwing → all denied, no exception
- [X] T010 Create `src/_includes/scripts/analytics-head.js` (ES5, wrapped in an IIFE with `try/catch` around everything) implementing contracts/measurement-events.md "Head bootstrap" steps and passing T009; choice validation identical to data-model §3 (version, `at` + `months` months > today, three booleans, invariant `personalization ⇒ ads` applied when reading)
- [X] T011 Wire into `src/_includes/layout.njk`: when `analytics.enabled`, right after the routing script block render `<script id="tc-analytics" type="application/json">{{ analytics.config(lang) | dump | safe }}</script>` and `<script>{% include "scripts/analytics-head.js" %}</script>`; after the `main.js` script tag add `<script defer src="{{ "/js/consent.js" | assetUrl }}"></script>`; render nothing of this when disabled

**Checkpoint**: `npm test` green; `npm run build` produces a `public/` identical to before (measurement ID empty).

---

## Phase 3: User Story 1 - A visitor decides about cookies before anything identifies them (P1) 🎯 MVP part 1

**Goal**: Bilingual consent box (centred at the bottom after the author's review / full width on phones), Accept all / Reject all / Settings with three categories, choice stored 12 months, GPC honoured, consent updates without reload.

**Independent Test**: `TC_ANALYTICS_ID=G-TEST0000 npm run dev`, fresh profile: banner shown in the page language; Reject all → never shown again across pages and languages, `tc-consent` stored; Accept all → stored all true; GPC browser → no banner; old `v`/`at` → banner again (quickstart §B rows 1-3, 5-9).

- [X] T012 [P] [US1] Write `tests/consent.logic.test.js` for the pure functions exported by `src/js/consent.js`: `readChoice(raw, cv, months, today)` (valid / malformed JSON / missing field / wrong version / expired at exactly `months` months → invalid), `normalize(choice)` (personalisation on forces ads on), `toSignals(choice)` (data-model §4 mapping; `null` → all denied), `bannerState({choice, gpc, redirecting})` → `"hidden" | "banner"`, `cookiesToRemove(prev, next, cookieNames)` (granted→denied analytics → names starting `_ga`; ads → names starting `_gcl_`; nothing on denied→granted), `cookieDomains(hostname, domain)` → `["", hostname, "." + domain]` without duplicates, `serialize(choice, cv, today)` → the JSON of data-model §3
- [X] T013 [US1] Create `src/js/consent.js` with an ES5 IIFE: pure functions from T012 at the top, exported with `if (typeof module === "object" && module.exports) { module.exports = {...}; return; }` before any DOM code; read the page config from `#tc-analytics`; make T012 pass
- [X] T014 [P] [US1] Add `consent.*` keys to `src/_data/i18n/en.json` and `src/_data/i18n/cs.json`: `regionLabel`, `title`, `text` (2-3 sentences: cookies to measure visits and the effect of ads, choice can be changed any time in the footer), `privacyLink`, `acceptAll`, `rejectAll`, `settings`, `save`, `close`, `necessary`, `necessaryText`, `analytics`, `analyticsText`, `ads`, `adsText`, `personalization`, `personalizationText`
- [X] T015 [US1] Create `src/_includes/components/consent.njk` per contracts/consent-ui.md "Markup": `<section class="consent" id="consent" role="region" aria-labelledby="consent-title" hidden>` with banner view (title, text, link to `{{ locale.url }}privacy/`, three equal buttons with `data-consent-action="accept|reject|settings"`) and settings view (`hidden` by default; Necessary checkbox checked+disabled; checkboxes `name="analytics|ads|personalization"` with labels and descriptions; buttons `save`, `accept`, `reject`, `close`); include it at the end of `<body>` in `src/_includes/layout.njk` only when `analytics.enabled`
- [X] T016 [P] [US1] Add consent styles to `src/css/main.css` using existing tokens: `.consent` fixed, bottom 16 px, left 16 px, width min(380px, calc(100vw - 32px)), max-height 80vh, overflow auto, card background/border/shadow/radius of the site, z-index below `.pswp`; `@media (max-width: 599px)` full width at the bottom edge with no side margins and top border only; buttons in one row of equal width that wraps; checkbox rows with descriptions; visible `:focus-visible`; works in `[data-theme="dark"]` and `prefers-color-scheme: dark`
- [X] T017 [US1] Add the DOM behaviour to `src/js/consent.js` per contracts/consent-ui.md "Behaviour": decide state on `DOMContentLoaded`-safe start (script is deferred) - stay hidden when `window.tcRedirecting`; show banner when `bannerState` says so (no focus move); Accept/Reject/Save → `normalize`, store with `serialize` (storage failure keeps the choice in memory for this page), call `window.gtag('consent','update', toSignals(choice))` if `gtag` exists, remove cookies from `cookiesToRemove` for every domain of `cookieDomains` and path `/`, hide the box and return focus only if it was inside; Settings → show settings view pre-filled, focus first enabled checkbox; checkbox coupling (personalisation on → ads on; ads off → personalisation off); expose `window.tcConsent = { open: function () {...} }` for the footer control (US3)
- [X] T018 [US1] Manual check with `TC_ANALYTICS_ID=G-TEST0000 npm run dev` in Chrome: quickstart §B rows (specs/013-analytics-consent/quickstart.md) for banner EN/CS, Reject all persistence across `/`, `/cs/`, `/releases/`, personalisation coupling, 360 px width in both themes, keyboard only, no layout shift, `v:0` / 13-month-old `at` → banner again; record results under this task in specs/013-analytics-consent/tasks.md
  - *2026-12-09: Chrome extension not connected - checked in headless Edge over the DevTools protocol against `TC_ANALYTICS_ID=G-TEST0000` dev server: 36/36 checks passed (banner EN/CS, equal buttons, no Google request and no `gtag` on localhost, focus not stolen, CLS 0.001, settings coupling, Reject all stored + `_ga`/`_gcl_au` removed, hidden on `/releases/`, `/privacy/`, `/cs/privacy/`, expired and old-version choice → banner, 360 px full width, GPC → no banner). Screenshots in light, dark, settings, phone reviewed. Found and fixed: Czech buttons wrapped unequally (now an equal 3-column grid); the bottom-left box covered the hero download button at 1280×900 → moved bottom-right with the author's approval, then centred at the bottom as a wide, low box at the author's request (37/37 checks; box starts at y 731, hero buttons end at 704 at 1280×900).*

**Checkpoint**: US1 works on localhost; `npm test` green.

---

## Phase 4: User Story 2 - The author sees visits and downloads (P1) 🎯 MVP part 2

**Goal**: Page views with `page_language` (from the head bootstrap) plus the three key events and the informational events of contracts/measurement-events.md.

**Independent Test**: with a stubbed `window.gtag` in the browser console (`window.gtag = function(){console.log(arguments)}` on localhost after the page loads), clicking installer, portable, winget copy, a GitHub link, a gallery picture and opening release screenshots logs exactly one call each with the documented parameters; theme/language switches log nothing. On production: quickstart §C4.

- [X] T019 [P] [US2] Extend `tests/consent.logic.test.js` for `classifyLink(href, cfg)` (installer `…/releases/download/v0.4.0/tandemcommander-0.4.0-x64-setup.exe` → `{event:"download_installer"}`, portable `…-x64-portable.zip` → `download_portable`, `<repo>/issues` → `github_click`/`issues`, `<repo>/releases` → `releases`, `<repo>/releases/tag/v0.4.0` → `release_notes`, `<repo>` → `repo`, `https://www.gnu.org/...` and `#download` → `null`) and `placementOf(pathOfAncestors)` (`header`, `footer`, nearest section id, `other`)
- [X] T020 [P] [US2] Add `data-scene="{{ scene.id }}"` to the picture items rendered by both macros in `src/_includes/components/gallery-card.njk` and to the showcase picture links in `src/_includes/sections/whats-new.njk` (around line 54, `item.scene.id`); add `data-version="{{ version }}"` to the `<details class="release-shots">` in `src/_includes/components/release-shots.njk`
- [X] T021 [US2] Add tracking to `src/js/consent.js`: `track(name, params)` adds `page_language` and calls `window.gtag('event', …)` only if `gtag` exists; one capturing `click` listener and one `auxclick` (button 1) listener on `document` → nearest `a[href]` → `classifyLink` → event with `app_version` + `placement` (downloads) or `link_kind` + `placement` (GitHub); `gallery_open` with `scene` from the nearest `[data-scene]` for `a[data-pswp-width]` inside `[data-gallery]`/`[data-showcase]`; `winget_copy` on click of `[data-copy-target="winget-cmd"]`; a capturing `toggle` listener for `details.release-shots` (only when it becomes open) → `release_shots_open` with `version`; never call `preventDefault` or `stopPropagation`; make T019 pass
- [X] T022 [US2] Manual check per the Independent Test above on `/`, `/cs/` and `/cs/releases/` with `TC_ANALYTICS_ID=G-TEST0000 npm run dev`; confirm downloads still start and the PhotoSwipe viewer still opens on the first click; record results under this task in specs/013-analytics-consent/tasks.md
  - *2026-12-09 (same headless run, stubbed `gtag`): Accept all → `consent update` all granted; events in order `download_installer`, `download_portable`, `github_click` (issues, footer), `winget_copy`, `gallery_open` (scene main-window, viewer opened); theme switch not tracked; `release_shots_open` with version 0.4.0 on `/cs/releases/`; parameters `app_version`, `placement`, `page_language` correct.*

**Checkpoint**: US1 + US2 complete the measurement; not to be deployed without US3 (privacy policy is a legal prerequisite).

---

## Phase 5: User Story 3 - Privacy policy and changing one's mind (P2) 🎯 required before launch

**Goal**: `/privacy/` and `/cs/privacy/` per contracts/privacy-page.md; footer bottom line "Privacy · Cookie settings"; the storage inventory guarded by a test.

**Independent Test**: from every page the footer "Privacy" opens the policy in the page language and the switcher keeps you on it; "Cookie settings" opens the settings pre-filled; withdrawing removes `_ga*`/`_gcl*` cookies (create fake ones in DevTools on localhost first); `npm test` fails if a new `localStorage` key is added to `src/js` without an inventory entry.

- [X] T023 [P] [US3] Create `src/_data/storage.js` with the inventory of data-model §5 (fields `name, kind, provider, category, lifetimeKey, purposeKey`): `tc-theme`, `tc-lang`, `tc-consent` (necessary, site, localStorage), `_ga`, `_ga_<ID>` (analytics, google, cookie, 1 year), `_gcl_au`, `_gcl_aw`, `_gcl_*` (ads, google, cookie, 90 days), "Google advertising cookies on Google domains" (personalization, google, third-party cookie)
- [X] T024 [P] [US3] Write `tests/privacy.inventory.test.js`: scan `src/js/**/*.js` (excluding `src/js/vendor/`), `src/_includes/**/*.js` and `src/_includes/**/*.njk` for `localStorage.setItem('<key>'` / `getItem('<key>'` literals and `document.cookie` writes of literal names; every found name must match an inventory entry (exact or pattern); every inventory entry with `provider: "site"` must be found in the sources (no stale rows); every `lifetimeKey`/`purposeKey` exists in both catalogs
- [X] T025 [US3] Add i18n keys to both catalogs: `metaPrivacy.title`, `metaPrivacy.description`; `footer.privacy` ("Privacy" / "Ochrana soukromí"), `footer.cookieSettings` ("Cookie settings" / "Nastavení cookies"); `privacy.*` for the 11 sections of contracts/privacy-page.md (headings + paragraphs; the controller's name and e-mail are inserted from `site.author`, not written into the catalogs), table headers, `privacy.storage.<purpose>` and `privacy.lifetime.<lifetime>` keys referenced by `storage.js`, `privacy.openSettings`, `privacy.updated`; register keys whose values contain links/emphasis in `RICH_TEXT_KEYS` in `eleventy.config.js`
- [X] T026 [US3] Create `src/pages/privacy.njk` modelled on `src/pages/releases.njk` (pagination over `languages`, `permalink: "{{ pageLang.url }}privacy/"`, `pagePath: "privacy/"`, `metaKey: metaPrivacy`, header + footer includes): sections 1-11 of contracts/privacy-page.md; sections 4, 5, 10 and the non-necessary table rows only when `analytics.enabled`; storage table from `storage` data; "Last updated" with the existing `releaseDate` filter and the locale's `intl`; section 10 button `<button type="button" data-consent-open hidden>`
- [X] T027 [P] [US3] Add `{ "path": "privacy/", "priority": "0.3" }` to `src/_data/pages.json` (sitemap + hreflang)
- [X] T028 [US3] Change the bottom legal line in `src/_includes/sections/footer.njk` to `{{ site.domain }} · {{ site.license }} · <a href="{{ locale.url }}privacy/" class="footer-legal-link">{{ footer.privacy }}</a>` and, only when `analytics.enabled`, ` · <button type="button" class="footer-legal-link" data-consent-open hidden>{{ footer.cookieSettings }}</button>`; style `.footer-legal-link` (button looks like the link) and the privacy page (prose width, table with horizontal scroll on phones) in `src/css/main.css`
- [X] T029 [US3] In `src/js/consent.js`: unhide every `[data-consent-open]` and wire it to `window.tcConsent.open()` - settings view pre-filled from the current state (stored, or all off for GPC/none), focus into the box, a Close button and Escape restore the previous view and return focus to the opener without changing the choice
- [X] T030 [US3] Manual check per the Independent Test above (both languages, desktop + 360 px) on `/privacy/`, `/cs/privacy/` and the footers rendered by `src/_includes/sections/footer.njk`; record results under this task in specs/013-analytics-consent/tasks.md
  - *2026-12-09 (same headless run): footer "Cookie settings" visible after a choice, opens the settings pre-filled, Escape closes and returns focus to the control; the privacy page button is shown; privacy pages render in both languages with and without measurement (build test).*

**Checkpoint**: US1-US3 = the launchable feature.

---

## Phase 6: User Story 4 - Ad visitors are attributed correctly (P2)

**Goal**: Ad-click identifiers survive language routing; `ads_data_redaction` protects them without consent.

**Independent Test**: automated routing test below; on production quickstart §C1, §C3, §C6.

- [X] T031 [P] [US4] Write `tests/analytics.routing.test.js`: with `buildSite("G-TEST0000")` take the EN home page HTML, extract the language-routing `<script>` (the one containing `location.replace`), run it in `node:vm` with `navigator.languages = ["cs-CZ"]`, empty `localStorage`, `location = { search: "?gclid=TEST&utm_source=x", hash: "#download", replace: recorder }`: expect `replace("/cs/?gclid=TEST&utm_source=x#download")` and `window.tcRedirecting === true`; with `navigator.languages = ["en"]` expect no replace and no flag; assert in the same HTML that the `tc-analytics` config script comes after the routing script
- [ ] T032 [US4] Production verification by the author after deployment: quickstart §C1 (parameters kept on `/cs/`), §C3 (`_gcl_aw` present after Accept all with `gclid`), §C6 (one page view only) in specs/013-analytics-consent/quickstart.md - tick here when reported

---

## Phase 7: User Story 5 - The author keeps the measurement under control (P3)

**Goal**: One switch (`measurementId`), consent version invalidation, build checks that prove "off = today's site".

**Independent Test**: `npm test` (build test below) and quickstart §B last two rows.

- [X] T033 [P] [US5] Write `tests/analytics.build.test.js` using `buildSite`: **off** (`""`) - no page contains `id="consent"`, `data-consent-open`, `tc-analytics`, `googletagmanager`, `consent.js`; `/privacy/` and `/cs/privacy/` exist with the footer Privacy link and without sections 4/5/10 and without `_ga` rows; **on** (`G-TEST0000`) - all six layout pages contain the consent section, the footer button, the config JSON with `"id":"G-TEST0000"` and the correct `"lang"`, the bootstrap after the routing script, and `consent.js?v=`; `src/root/404.html` contains none of these; `/sitemap.xml` lists `/privacy/` and `/cs/privacy/` with hreflang alternates; building with `TC_ANALYTICS_ID=UA-123` rejects
- [X] T034 [US5] Add a consent-version case to `tests/consent.logic.test.js` if not already covered by T012 (stored `v:1`, config `cv:2` → invalid → banner) and to `tests/analytics.head.test.js` (→ all denied)

---

## Phase 8: Polish & Cross-Cutting

- [X] T035 [P] Add an "Analytics and consent" section to `README.md`: what is measured, `site.json` → `analytics` fields, raising `consentVersion` when purposes/services change and updating `policyUpdated` + `storage.js`, `TC_ANALYTICS_ID` for local runs, link to `specs/013-analytics-consent/quickstart.md`; add the new files to the Structure tree
- [X] T036 [P] Measure the added weight: gzip size of `public/js/consent.js` + the inline config/bootstrap of `public/index.html` built with `G-TEST0000`; must be ≤ 10 KB (SC-006) - note the numbers in this task
  - *2026-12-09: gzip - `consent.js` 4.4 KB, inline config + bootstrap + box markup 2.0 KB per page, CSS ≈ 1 KB → ≈ 7.4 KB ≤ 10 KB.*
- [X] T037 Run `npm test`, `npm run build` (with the real `site.json`), `npm run release:verify` and `npm run check`; review `git diff --stat public/` (expected: privacy pages, sitemap, footer line, `data-*` attributes; no tag while the ID is empty)
  - *2026-12-09: `npm test` 137/137, `npm run build`, `release:verify` all ✓, `npm run check` dry run OK; `public/` changes: privacy pages, sitemap, footer line, data attributes, consent box/scripts with the real ID; `404.html` unchanged.*
- [X] T038 Author (quickstart §A): create the GA4 property and send the Measurement ID → put it in `src/_data/site.json` `analytics.measurementId`, set `policyUpdated` to the launch date, rebuild, re-run T037
  - *2026-12-09: author sent `G-9BR9PWC6ZB`; set in `site.json`; `policyUpdated` stays 2026-12-09 - change it to the launch date if launch is later.*
- [ ] T039 With the author's approval commit the work on `013-analytics-consent`; the author merges and deploys; then specs/013-analytics-consent/quickstart.md §C (production validation, incl. comparing real cookies with `src/_data/storage.js` - fix and redeploy if they differ), §D (Google Ads link, key events, conversions import, remarketing audience), §E (Search Console via DNS), §F (pre-launch checklist)

---

## Dependencies & Execution Order

### Phase dependencies

- **Setup (T001-T003)** → first; T002/T003 independent of each other.
- **Foundational (T004-T011)** → blocks every story. Order: T004 → (T005 ∥ T006) → T007; T008; T009 → T010 → T011.
- **US1 (T012-T018)** → after Foundational.
- **US2 (T019-T022)** → after US1's T013/T017 (same file `src/js/consent.js`; the tracking part sits next to the consent logic).
- **US3 (T023-T030)** → after Foundational; T029 needs T017 (`window.tcConsent`). T023-T028 can start in parallel with US1/US2.
- **US4 (T031-T032)** → after Foundational (T007, T008, T011); T032 after deployment.
- **US5 (T033-T034)** → after US1 and US3 (the build test checks the banner, footer and privacy page).
- **Polish (T035-T039)** → last; T038 needs the author's ID; T039 needs approval.

### Story dependency graph

```text
Setup ─► Foundational ─┬─► US1 ─► US2
                       ├─► US3 (T029 needs US1)
                       ├─► US4 (test now, prod check after deploy)
                       └─► US5 (needs US1 + US3) ─► Polish ─► author: ID, deploy, Ads
```

### Within each story

Tests first (they must fail), then data/markup, then script behaviour, then the manual check.

## Parallel Examples

```text
Foundational:  T005 (config test) ∥ T006 (analytics.js) ∥ T008 (routing flag) ∥ T009 (head test)
US1:           T012 (logic tests) ∥ T014 (i18n consent.*) ∥ T016 (CSS)
US2:           T019 (classify tests) ∥ T020 (data-scene / data-version attributes)
US3:           T023 (storage.js) ∥ T024 (inventory test) ∥ T027 (pages.json) - while US1/US2 run
US4/US5:       T031 (routing test) ∥ T033 (build test)
Polish:        T035 (README) ∥ T036 (size)
```

## Implementation Strategy

1. **Foundation first** (Phases 1-2): with the ID empty, the built site must equal today's - the safe state to merge at any point.
2. **Launchable increment = US1 + US2 + US3** (consent, measurement, privacy policy). US1 alone is not deployable with an ID because the banner links to the policy and consent must be informed.
3. **US4** is mostly verification (the routing already keeps parameters); its test guards against regressions.
4. **US5** locks the "off = today" guarantee and the consent-version mechanism into `npm test`.
5. **Launch** (T038-T039) needs the author: Measurement ID, approval to commit, deployment, and the Google-side setup in quickstart §C-§F.
