---
description: "Tasks for 014-analytics-basic-consent"
---

# Tasks: Analytics Only, Basic Consent Mode (no ads, no remarketing)

**Input**: Design documents from `specs/014-analytics-basic-consent/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: Included. The spec requires automated checks (FR-016, FR-018), and the existing `node --test` suite covers every file touched here.

**Organization**: Grouped by user story (spec priorities P1-P3). All paths are relative to the repository root.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1-US5 from spec.md

---

## Phase 1: Setup

- [X] T001 Confirm the baseline: `npm test` is green on branch `014-analytics-basic-consent` before any change (from the repository root)

---

## Phase 2: Foundational (blocking prerequisites)

**Purpose**: The stored choice in version 2 and the configuration bump, which every story relies on.

- [X] T002 In `src/_data/site.json` → `analytics`, set `consentVersion` to `2` and `policyUpdated` to `"2026-12-11"` (data-model §1).
- [X] T003 Rewrite the pure functions of `src/js/consent.js` for one category (research R5, R6, data-model §3):
  - `readChoice(raw, cv, months, today)` returns `{analytics: bool}` or `null`; it requires `v === cv`, a valid `at` that is less than `months` old, and a boolean `analytics`.
  - `serialize(choice, cv, today)` writes `{v, at, analytics}`.
  - Drop `normalize` and `toSignals`.
  - `bannerState` stays.
  - `cookiesToRemove(names)` returns only names matching `^_ga(_|$)`, never `_gcl_*`.
  - `cookieDomains`, `classifyLink` and `placementOf` stay.
  - Update the exported `api` object.
- [X] T004 Update `tests/consent.logic.test.js` for T003:
  - v2 choices valid and invalid, including a v1 three-purpose item counting as none (US5) and exactly 12 months expired;
  - `serialize` writing `{v, at, analytics}`;
  - `cookiesToRemove` selecting `_ga` and `_ga_<ID>` but never `_gcl_au` / `_gcl_aw` / `tc-*`;
  - remove the `normalize` and `toSignals` tests;
  - keep the event classification tests.

**Checkpoint**: `node --test tests/consent.logic.test.js` green.

---

## Phase 3: User Story 1 - A visitor who does not consent sends nothing to Google (Priority: P1) 🎯 MVP

**Goal**: No Google script, request or cookie unless there is a valid "analytics: yes" choice.

**Independent Test**: Head bootstrap in a VM: no `dataLayer`, no script for no choice, refusal, GPC, v1 item, expired item or blocked storage. Quickstart §A rows 1-3 and §C steps 2-3.

- [X] T005 [US1] Rewrite `src/_includes/scripts/analytics-head.js` to basic mode (contracts/measurement.md, research R1-R3):
  - Exit early when redirecting, when the config or ID is missing, or when the host is not allowed.
  - Define `window.tcMeasure = {load, loaded:false}`.
  - `load()` runs once. It pushes consent default (analytics granted, three ad signals denied), `ads_data_redaction`, `js`, and `config` with `page_language`, `cookie_expires: 31536000`, `allow_google_signals: false` and `allow_ad_personalization_signals: false`. Then it appends the async gtag script and sets `loaded = true`.
  - On a repeated call, if already loaded, set `window['ga-disable-'+id] = false` and push `consent update analytics_storage granted`.
  - Call `load()` only for a valid stored v2 choice with `analytics === true`.
  - Update the header comment (spec 014, basic mode).
- [X] T006 [US1] Rewrite `tests/analytics.head.test.js` for T005:
  - Off hosts and while redirecting: nothing, and no `tcMeasure`.
  - No choice, refusal, GPC, v1 three-purpose item, expired, malformed or blocked storage: `tcMeasure` defined, but no `dataLayer` and no script appended.
  - Valid granted choice: the exact command order and values from contracts/measurement.md, one async script with the right URL, and `tcMeasure.loaded === true`.
  - Calling `tcMeasure.load()` on a page without consent loads the tag exactly once; a second call appends no second script, clears `ga-disable-<id>` and pushes `consent update` granted.
  - GPC with a stored granted choice still loads (an explicit choice wins).
- [X] T007 [US1] Update the comment above the analytics include in `src/_includes/layout.njk` to say the bootstrap loads Google's tag only after consent (basic mode, spec 014). Markup order unchanged.

**Checkpoint**: `node --test tests/analytics.head.test.js` green. Before consent, nothing is requested from Google.

---

## Phase 4: User Story 2 - One clear choice, and measurement only after it (Priority: P1)

**Goal**: A two-button bar naming only Google Analytics. Accept loads the tag on the current page and events flow; no ad features.

**Independent Test**: Build test, then quickstart §A rows 1-2 and §C steps 4-5.

- [X] T008 [P] [US2] In both `src/_data/i18n/en.json` and `src/_data/i18n/cs.json`, edit `consent.*` (contracts/consent-ui.md "Texts", research R9):
  - Set `text` to the Clarifications Q5 wording.
  - Add `accept`, `reject`, `statusOn`, `statusOff`.
  - Remove `acceptAll`, `rejectAll`, `settings`, `settingsLegend`, `save`, `alwaysOn`, `necessary`, `necessaryText`, `analytics`, `analyticsText`, `ads`, `adsText`, `personalization`, `personalizationText`.
  - Keep `title`, `privacyLink`, `close`.
- [X] T009 [P] [US2] Rewrite `src/_includes/components/consent.njk` per contracts/consent-ui.md "Markup":
  - One banner view with text, privacy link, the hidden status line (two spans) and the two buttons `accept` / `reject`.
  - The Close icon button (hidden) as a direct child of the section, after the view.
  - Remove the settings view.
  - Update the header comment.
- [X] T010 [US2] Rewrite the browser part of `src/js/consent.js` (contracts/consent-ui.md "Behaviour", contracts/measurement.md "consent.js side"):
  - In-memory `choice` (`{analytics}` or null).
  - `apply(analytics)` stores the choice. On true it calls `window.tcMeasure.load()` when present. On false: if `tcMeasure.loaded`, set `window['ga-disable-'+cfg.id] = true` and `gtag('consent','update',{analytics_storage:'denied'})`; always delete `cookiesToRemove(cookieNames())` on all `cookieDomains`. Then close.
  - `track()` sends only when `choice && choice.analytics` and `window.gtag` exists.
  - Remove the checkbox, personalisation and settings-view code.
  - The event listeners stay.
- [X] T011 [US2] Restyle the consent block in `src/css/main.css` (contracts/consent-ui.md "Layout"):
  - `.consent-actions` becomes two equal columns.
  - Add `.consent-status` (second line under the text, `--c-fg`, weight 600).
  - Close: inline at the end of the slim bar at ≥ 860 px, in the top-right corner below that, with the title row padded for it.
  - Remove the `.consent-options`, `.consent-option*`, `.consent-foot` and `.consent-privacy` rules, the switch drawing, the reduced-motion switch rule, the 359 px rule and the `scroll-padding-bottom` rules.
  - Update the block comment.
- [X] T012 [US2] Update `tests/analytics.build.test.js` for the bar:
  - With measurement on, every layout page's bar has exactly the buttons `accept`, `reject` sharing one class, the privacy link in the page language, and the Q5 text in the page language.
  - No `data-consent-view="settings"`, no `type="checkbox"` and no `data-consent-action="settings"`/`"save"` inside `#consent`.
  - A status line and a Close button with `hidden` are present.
  - Keep the on/off marker tests.

**Checkpoint**: `npm test` green. The bar shows two equal buttons in both languages.

---

## Phase 5: User Story 3 - Changing one's mind stops everything at once (Priority: P2)

**Goal**: "Cookie settings" reopens the bar with the current state. Reject stops sending on the page and deletes `_ga*`.

**Independent Test**: Quickstart §A rows 4-5 and §C steps 6-7.

- [X] T013 [US3] In `src/js/consent.js`, implement the reopened state:
  - `openFromControl(btn)` shows the bar, the status line (`on` when the choice is analytics:true, otherwise `off`) and Close, and focuses Accept.
  - Escape or Close returns to the previous state without a change. If there is still no choice (and no GPC), back to the first-visit bar (status and Close hidden); otherwise hidden. Focus returns to the opener.
  - Accept / Reject close the bar and return focus to the opener when there is one, else to `<main>` if focus was inside the bar.
  - Footer and privacy-page `[data-consent-open]` buttons are unhidden and wired.
  - `window.tcConsent.open()` stays.
- [X] T014 [US3] Add a unit test in `tests/consent.logic.test.js` for an exported pure helper `statusOf(choice)` → `'on' | 'off'` (on only for `{analytics:true}`; null, `{analytics:false}` → off), used by T013.

**Checkpoint**: Withdrawal is covered by unit tests (cookie selection, status) and by the manual checks.

---

## Phase 6: User Story 4 - The privacy policy matches the new reality (Priority: P2)

**Goal**: One purpose, "nothing is sent without consent", no pings / ads / legitimate interest, and a five-row storage table.

**Independent Test**: Build test, inventory test and the catalog check. Quickstart §A row "privacy".

- [X] T015 [P] [US4] In `src/_data/storage.js`, remove the `_gcl_au`, `_gcl_aw`, `_gcl_*` and Google-domain rows, and update the header comment (categories `necessary | analytics`, spec 014).
- [X] T016 [P] [US4] In both `src/_data/i18n/en.json` and `src/_data/i18n/cs.json`, edit `privacy.*` (contracts/privacy-page.md, research R9):
  - Add `analyticsTitle` and `noConsentText`.
  - Replace `recipientsText`, `basisText` and `changeText`.
  - Remove `consentIntro`, `adsText`, `personalizationText`, `pingsTitle`, `pingsText`, `storageNote`, `adSettingsLink`, `kind.thirdParty`, `category.ads`, `category.personalization`, `storage.gclAu`, `storage.gclAw`, `storage.gclOther`, `storage.googleAds`, `lifetime.days90` and `lifetime.google`.
- [X] T017 [US4] Update `src/pages/privacy.njk` per contracts/privacy-page.md:
  - The "With your consent" section becomes a paragraph with a `<strong>` lead from `privacy.analyticsTitle`, then `privacy.analyticsText`, then a paragraph `privacy.noConsentText`.
  - Remove the pings section, the storage note and the ad-settings link.
  - Update the header comment.
- [X] T018 [P] [US4] In `src/css/main.css`, remove the `.privacy-purposes` rules (no longer used).
- [X] T019 [US4] Update `tests/privacy.inventory.test.js`:
  - Kinds `localStorage | cookie` and categories `necessary | analytics`.
  - Replace the "_ga and _gcl_ groups" test with: `_ga` rows listed, and no `_gcl` row.
  - Add a test that neither catalog contains "Google Ads", "remarketing", "personalis" or "personaliz" (case-insensitive) anywhere (FR-017, SC-005).
- [X] T020 [US4] Update the privacy assertions in `tests/analytics.build.test.js`:
  - On: no "Without your consent" / "Bez vašeho souhlasu" heading, no `_gcl`, no "Google Ads", no `adssettings.google.com`.
  - Contains the `noConsentText` sentence in each language, plus `_ga`, and "Last updated" with 11 December 2026.
  - Off: unchanged.

**Checkpoint**: `npm test` green. The policy reads correctly in both languages.

---

## Phase 7: User Story 5 - Visitors who chose under the old version are handled cleanly (Priority: P3)

**Goal**: v1 choices are invalid, and `_gcl_*` is never touched by the site.

**Independent Test**: Covered by T004 (v1 invalid, `_gcl` never removed) and T006 (v1 item loads nothing). Quickstart §A row "v1".

- [X] T021 [US5] Verify by search that no file under `src/` other than i18n history reads, writes or deletes `_gcl` (`grep -rn "_gcl" src` returns nothing), and that `consentVersion` is 2 in the built page config (`public/index.html` after T025). *Done 2026-12-11: the only match is the explanatory comment in `src/js/consent.js` saying `_gcl_*` is never touched; `public/index.html` carries `"cv":2`.*

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T022 [P] Record the amendment in spec 013 (research R10, FR-021):
  - An "Amended by spec 014 (2026-12-11)" bullet in `specs/013-analytics-consent/spec.md` Context.
  - Superseded notes on its Clarifications about advanced mode and three categories, and on FR-001, FR-003/FR-004/FR-004b (in part), FR-007, FR-018 (in part) and FR-024.
  - "Superseded by spec 014" notes at the top of `specs/013-analytics-consent/contracts/consent-ui.md` and `specs/013-analytics-consent/contracts/measurement-events.md`, and on §D of `specs/013-analytics-consent/quickstart.md`.
- [X] T023 [P] Update `README.md` "Analytics and consent" and the file-tree comments for `consent.njk`, `analytics-head.js` and `consent.js`:
  - basic consent mode, one purpose, two buttons;
  - Google-side settings in `specs/014-analytics-basic-consent/quickstart.md`.
- [X] T024 Run `npm test` and `npm run release:verify` (repository root); fix any failure.
- [X] T025 Run `npm run build` and review the `public/` diff: bar markup, privacy pages, `consent.js`, inlined bootstrap and `cv: 2`; no `_gcl` and no `Google Ads` in `public/**/*.html`.
- [X] T026 Browser check of the built site in headless Edge via CDP (the project's pattern, `.work/pswp-check.mjs`):
  - fresh profile, no Google request on `/` and `/cs/`;
  - two buttons in both languages at 1280 and 360 px, both themes, labels not wrapped;
  - Reject stores `{v:2,…,analytics:false}`;
  - "Cookie settings" shows the status line and Close, and Escape returns focus.
  - Save screenshots to the scratchpad for the author.
  - *Done 2026-12-11 with CDP Fetch interception (tandemcommander.org served from `public/`, Google requests failed and recorded): no Google request before consent, after Reject, or with a v1 choice; Accept requests `gtag/js` once with ad signals denied; Reject sets the opt-out flag and sends no further event; localhost has no loader.*
- [X] T027 Compare `consent.js` size with `git show devel:src/js/consent.js` (FR-022 / SC-007: not larger), and mark the finished tasks in this file. *Done: 12,722 → 11,670 bytes.*

---

## Dependencies & Execution Order

- **Setup (T001)** → **Foundational (T002-T004)** → user stories.
- **US1 (T005-T007)** depends on Foundational. It is the MVP: nothing reaches Google without consent.
- **US2 (T008-T012)** depends on T003 and T005 (the `tcMeasure` loader). T008 and T009 run in parallel; T010 needs T009's markup; T011 needs T009; T012 needs T008-T009.
- **US3 (T013-T014)** depends on T010 (the same file, extended).
- **US4 (T015-T020)** depends on Foundational only. T015, T016 and T018 are parallel. T017 needs T016; T019 needs T015-T016; T020 needs T016-T017.
- **US5 (T021)** depends on T003, T005 and T025.
- **Polish**: T022 and T023 anytime. T024 → T025 → T026 → T027 last.

## Parallel Example

```text
After T005:  T008 (catalog consent.*)  |  T009 (consent.njk)  |  T015 (storage.js)  |  T016 (catalog privacy.*)
             (T008 and T016 touch the same catalog files - do them one after the other in practice)
Anytime:     T022 (spec 013 notes)  |  T023 (README)
```

## Implementation Strategy

- **MVP**: Phases 1-3. Basic mode in the head alone already guarantees that refusing visitors send nothing to Google.
- **Increment 2**: US2 + US3 (bar and withdrawal), then US4 (policy). These must ship together with the MVP, because the bar text and the policy must match the behaviour in one deployment.
- **Finish**: US5 check, polish, build, browser check. The author reviews, commits, deploys, and does quickstart §B/§C.
