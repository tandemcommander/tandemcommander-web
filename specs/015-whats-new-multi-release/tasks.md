# Tasks: What's New Across Several Releases

**Input**: Design documents from `specs/015-whats-new-multi-release/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: included - the project gates every content rule with `node --test` (spec SC-004, SC-006).

## Phase 1: Setup

- [X] T001 Create `content/whats-new.json` with the launch lists from research R8 (featured `0.5.0/git-client`, `0.5.0/tree-view`; other `0.5.0/git-safety`, `0.5.0/phone-files`, `0.5.0/viewer-refresh`, `0.5.0/folder-picker`), 2-space JSON, trailing newline

## Phase 2: Foundational (blocking)

- [X] T002 Add `loadWhatsNew(options)` (reads `content/whats-new.json`, W1-W2) and `validateWhatsNew(lists, { byVersion, mainVersion, gallery })` (W3-W9, error format of contracts/whats-new-file.md) to `lib/content.js`; export both
- [X] T003 Rewrite `buildShowcase(lists, releases, gallery)` in `lib/content.js` per data-model §2 (items with key, version, id, isCurrent, anchor, title, text, scene; featured fall back to `other` without captures); remove `SHOWCASE_MAX_BLOCKS` and the lead; keep `byVersion` reachable from `loadReleases()` (return it)
- [X] T004 Wire it in `src/_data/releases.js`: load the lists, validate them, `releases.showcase = buildShowcase(...)`

## Phase 3: User Story 1 - Visitor sees curated novelties with versions (P1) 🎯 MVP

**Goal**: section renders the version line, featured panels, "More novelties" list, each item with a version chip.
**Independent test**: quickstart §2 and §3.

- [X] T005 [P] [US1] Rewrite `tests/content.showcase.test.js` for the new model: list order kept, items of several versions, anchors `new-<id>` / `new-<version>-<id>`, isCurrent, scene on panels and on compact items, fallback without captures, empty lists
- [X] T006 [US1] Rewrite `src/_includes/sections/whats-new.njk` per contracts/showcase-ui.md (version line, panels with chip, `whatsNew.more` list with chip and "See it", screenshots gallery, history link; lead removed)
- [X] T007 [P] [US1] Update `src/_data/i18n/en.json` and `src/_data/i18n/cs.json`: reword `whatsNew.lead`, add `whatsNew.more` and `whatsNew.versionLabel`, remove `whatsNew.leadCta` and `whatsNew.alsoIn` (texts of research R9)
- [X] T008 [P] [US1] Update `src/css/main.css`: `.version-chip--link` (hover/focus), `.version-chip--new` accent, chip spacing in `.showcase-text` and `.showcase-item`; remove `.showcase-lead*` rules; update the section comment

## Phase 4: User Story 2 - Author curates both lists (P1)

**Goal**: invalid lists fail the build naming the entry; the release procedure proposes and records the lists.
**Independent test**: quickstart §4; `npm test`.

- [X] T009 [P] [US2] Add `tests/content.whatsnew.test.js`: W1-W9 each fail with the entry named (fixture records incl. a patch 0.5.1, a newer version, a duplicate, featured without scene, same scene twice), valid lists pass, W8/W9 skipped without captures; plus a test that the real `content/whats-new.json` validates against the real records
- [X] T010 [US2] Extend `homePageOf()` in `tools/release/status.mjs` per data-model §3 (featured, other, candidates, currentListed) and pass the lists and records from `releaseStatus()` in `tools/release/release.mjs`; rewrite `homePageLine()` (list sizes, warning when `currentListed` is 0)
- [X] T011 [P] [US2] Update `tests/release.status.test.js` home-page expectations for the new `homePage` shape (patch unchanged, main with candidates ordered newest first and deduplicated)
- [X] T012 [US2] Update `.claude/skills/tandem-new-version/SKILL.md`: stop 2 item 6 = the proposal table of contracts/whats-new-file.md (featured / other / drop + reason, resulting section, warnings); step 7 writes the approved lists to `content/whats-new.json`; patches never touch it

## Phase 5: User Story 3 - Digest shows the resulting section (P3)

- [X] T013 [US3] In `.claude/skills/tandem-new-version/SKILL.md` handover / final summary, list the "What's new" result (featured, other, leaving) next to the other release facts

## Phase 6: Polish

- [X] T014 [P] Update `README.md` content section: `content/whats-new.json`, its rules and who edits it
- [X] T015 Remove stale references to the lead / 3-panel cap in comments (`src/js/gallery.js`, `tools/release/release.mjs`, `lib/content.js`)
- [X] T016 Run `npm test`, `npm run build`, `npm run release:verify`, `npm run release:status -- 0.5.0`; fix failures
- [X] T017 Visual check of `public/index.html` and `public/cs/index.html` at 1280 px and 360 px (headless Edge), including a temporary multi-version list (quickstart §3), then restore the launch lists and rebuild `public/`

## Dependencies

- T001 → T002 → T003 → T004 → US1 (T005-T008) → US2 (T009-T012) → US3 (T013) → Polish.
- US1 and US2 share `lib/content.js`; their tests (T005, T009, T011) are independent files.

## Parallel examples

- US1: T005, T007, T008 together after T006 is drafted.
- US2: T009 and T011 together; T012 alongside T010.

## Implementation strategy

MVP = Phases 1-3 (the section renders from the lists). Then US2 (validation tests + release
procedure), US3 (digest wording), polish and the full gate run.
