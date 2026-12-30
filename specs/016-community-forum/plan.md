# Implementation Plan: Community Forum on the Website

**Branch**: `016-community-forum` | **Date**: 2026-12-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/016-community-forum/spec.md`

## Summary

The site starts pointing to the community's discussion forum in four places: a permanent button at
the top of the home page, a compact block after the downloads, a menu item leading to that block,
and a link in the footer's contact column. All of it is static markup and text in both catalogs;
the forum's address lives once in `src/_data/site.json`.

The one real design problem is the header: it has no room for a fifth item. Measured before the
change, the desktop menu already overflows between 860 and about 935 px. The switch to the
hamburger menu therefore moves from 860 to 1000 px, with tighter spacing up to 1099 px
([research.md](research.md) R3).

## Technical Context

**Language/Version**: Nunjucks, CSS, a one-line change in browser JavaScript; Node ≥ 22 for the build

**Primary Dependencies**: none new - Eleventy 3

**Storage**: committed files - `src/_data/site.json`, `src/_data/i18n/{en,cs}.json`; generated `public/`

**Testing**: `node --test` with in-memory builds (`tests/helpers/build.js`); headless Edge for widths and pictures

**Target Platform**: static site on Cloudflare Workers; evergreen browsers

**Project Type**: static website (Eleventy, EN + CS, `src/` → committed `public/`)

**Performance Goals**: no new requests, no new image files

**Constraints**: no contact with the forum before a click; no horizontal scroll from 320 px up; content breakpoint stays 860 px

**Scale/Scope**: 6 pages, 1 new section template, 3 changed templates, 7 new texts per language

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` is the unfilled template, so there are no formal gates. The
project's standing practices apply instead:

| Practice | Status |
|---|---|
| Every visible text in both catalogs with identical keys | ✅ enforced by the build |
| Shared values in `site.json` only | ✅ forum address |
| No new dependency, nothing loaded from third parties | ✅ |
| Measurement and privacy policy unchanged (FR-010) | ✅ `classifyLink()` ignores the forum; covered by a test |
| `public/` changed only by the build | ✅ |

Post-design re-check: still passing.

## Project Structure

### Documentation (this feature)

```text
specs/016-community-forum/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/community-ui.md
├── checklists/requirements.md
└── tasks.md                  # /speckit-tasks
```

### Source Code (repository root)

```text
src/_data/site.json                       # community.forumUrl
src/_data/i18n/en.json, cs.json           # nav.community, hero.ctaCommunity, community.*, footer.linkForum
src/_includes/sections/community.njk      # NEW - the block
src/_includes/sections/hero.njk           # permanent button
src/_includes/sections/header.njk         # menu item, desktop + mobile
src/_includes/sections/footer.njk         # link in the contact column
src/index.njk, src/cs/index.njk           # include the block after the downloads
src/css/main.css                          # block, hero button, header breakpoint
src/js/main.js                            # the same header breakpoint
tests/community.build.test.js             # NEW
README.md                                 # structure and shared values
public/                                   # rebuilt
```

**Structure Decision**: one more file in `sections/`, like every other part of the home page.

## Complexity Tracking

None.
