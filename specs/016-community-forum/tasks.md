# Tasks: Community Forum on the Website

**Input**: Design documents from `specs/016-community-forum/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/community-ui.md](contracts/community-ui.md)

**Tests**: one build test file, as for the site's earlier features.

**Format**: `[ID] [P?] [Story] Description` - [P] = different files, no open dependency

## Phase 1: Setup

- [X] T001 Record the state before the change: `npm test` passes; header widths and overflow measured in headless Edge, results in specs/016-community-forum/research.md (R3)

## Phase 2: Foundational

- [X] T002 Add `community.forumUrl` to src/_data/site.json
- [X] T003 Add the texts from data-model.md to src/_data/i18n/en.json and src/_data/i18n/cs.json, same keys in both

**Checkpoint**: the build still passes, nothing visible changed

## Phase 3: User Story 1 - A visitor learns about the forum and opens it (P1) 🎯 MVP

**Goal**: button at the top, block after the downloads, menu item leading to the block

**Independent Test**: on `/` and `/cs/` the top button and the block's button open the forum; the menu item leads to the block; no overflow from 320 px

- [X] T004 [US1] Write tests/community.build.test.js for the home pages: block after the downloads with the approved texts, top button, menu items on all 6 pages, forum address written once in src/
- [X] T005 [P] [US1] Create src/_includes/sections/community.njk per contracts/community-ui.md and include it after the download section in src/index.njk and src/cs/index.njk
- [X] T006 [P] [US1] Add the permanent button under `.hero-cta` in src/_includes/sections/hero.njk
- [X] T007 [P] [US1] Add the menu item after Download to the header and mobile menus in src/_includes/sections/header.njk
- [X] T008 [US1] Style the block and the top button in src/css/main.css, both themes, stacked below 860 px
- [X] T009 [US1] Move the switch to the hamburger menu to 1000 px in src/css/main.css and src/js/main.js, tighten the gaps up to 1099 px and shrink the brand below 360 px in src/css/main.css

**Checkpoint**: User Story 1 works on its own

## Phase 4: User Story 2 - A visitor finds the forum from any page (P2)

**Goal**: forum link in the footer of all 6 pages

**Independent Test**: the contact column of every footer has the forum link in the page's language

- [X] T010 [US2] Add the footer check for all 6 pages to tests/community.build.test.js
- [X] T011 [US2] Add the forum link to the contact column in src/_includes/sections/footer.njk

## Phase 5: User Story 3 - A visitor chooses the right place to write (P3)

**Goal**: the block separates questions (forum) from bugs (GitHub Issues)

**Independent Test**: the block names both and both links work

- [X] T012 [US3] Add the GitHub Issues sentence with its link to src/_includes/sections/community.njk and its check to tests/community.build.test.js

## Phase 6: Polish & Cross-Cutting

- [X] T013 [P] Add checks to tests/community.build.test.js: forum links are not measured, nothing is loaded from the forum, the header breakpoint is the same in src/css/main.css and src/js/main.js
- [X] T014 [P] Update README.md: the new section and the shared address in src/_data/site.json
- [X] T015 Run `npm test` and `npm run build`; confirm that only the expected files in public/ changed
- [X] T016 Validate specs/016-community-forum/quickstart.md in headless Edge: widths 320-1280 px, both themes and languages, links, menu, keyboard, no request to the forum; review the pictures and fix what is wrong
- [X] T017 After the author's review: add "Report a bug" and lay out the four top buttons as an equal 2 × 2 grid in src/_includes/sections/hero.njk and src/css/main.css; update both catalogs and tests/community.build.test.js

## Dependencies & Execution Order

- T001 → T002, T003 → everything else
- US1: T004-T007 after T003; T008 after T005 and T006; T009 after T007
- US2 needs only T002 and T003. US3 extends the block from T005
- T013-T016 after all stories; T016 last

## Parallel Opportunities

- US1: T005, T006 and T007 touch different templates
- US2 can run alongside US1
- T013 and T014 are independent

## Implementation Strategy

US1 alone is a complete MVP. US2 and US3 add small, independent steps; the public output is rebuilt once at the end.
