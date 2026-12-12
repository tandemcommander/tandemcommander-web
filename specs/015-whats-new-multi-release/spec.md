# Feature Specification: What's New Across Several Releases

**Feature Branch**: `015-whats-new-multi-release`

**Created**: 2026-12-12

**Status**: Implemented

**Input**: User description: "Potreboval bych upravit sekci na uvodni hlavni strance "Co je nového v Tandem Commanderu." .. nyni sekce zobrauzje pouze novinky z aktualni posledni verze, ale ja bych potreboval, abych si zde mohl urcovat zobrazeni novinek z poslednich nekolika verzi - vzdy u novinky zobrazeno, ke ktere verzi patri." - i.e. the home page's "What's new in Tandem Commander." section shows only the novelties of the latest version; the author wants to decide which novelties of the last few versions it shows, and every novelty must say which version it belongs to.

## Context

Today (spec 012) the home page's "What's new" presents exactly one release: the main release X.Y.0 of the current version (now 0.5.0). It opens with that release's version, date and summary, then an optional text "lead" panel (the first highlight without a picture, with a download button), up to 3 picture panels (highlights that reference a published gallery scene), an "Also in X.Y.0" list of the other highlights, the folded "Screenshots of this version (N)" gallery and the "All releases →" link. Which highlights become panels is decided mechanically from the record. Patch releases X.Y.Z (Z > 0) never appear there.

Releases now come quickly (0.3.0, 0.4.0 and 0.5.0 within weeks of each other). A visitor who last looked a release or two ago sees only the newest novelties - e.g. the 0.4.0 portable edition, a headline feature, vanished from the home page the day 0.5.0 was published. Novelties differ in weight: some are fundamental enough to stay on the home page for several releases, others not beyond their own. The author therefore wants to curate the section across versions, at every release: which novelties are shown as the big picture panels (the ones that matter most) and which as plain items without a picture - and each novelty must carry its version so the visitor can tell what is new to them.

Data available today: main releases 0.5.0 (6 highlights, 2 with a scene), 0.4.0 (4, 1), 0.3.0 (5, 4), 0.2.0 (6, 2), and older 0.1.x records; the release history page already gives every release an anchor `#v<version>`.

## Clarifications

### Session 2026-12-12

- Q: How are the novelties of several releases arranged in "What's new"? → A: ~~Grouped by release~~ - superseded by the fourth answer below (two author-curated blocks across versions); every novelty carries a version label.
- Q: How is it decided which novelties the section shows? → A: Not by releases but by novelties: some are fundamental enough to "survive" more releases than others. At every new main release the author explicitly approves which novelties stay on the home page; nothing stays without that approval.
- Q: How does the release procedure pre-fill the proposal? → A: Claude proposes a selection: for every candidate novelty "keep" or "drop" with a one-line reason; the author confirms or edits.
- Q: Who decides which novelties are big picture panels and which are plain items, and how are they arranged? → A: The author decides both groups, across versions, at every release: **featured novelties** (the big picture panels - the ones that matter most) and **other novelties** (items without a picture). The section shows these two author-curated blocks, each novelty with its version label; nothing else needs to be decided.
- The author ended the questioning after this answer ("nic jiného již není potřeba řešit"). The remaining open points were closed with the defaults recorded under "Decisions taken by default" below.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A visitor sees the novelties the author considers important, each with its version (Priority: P1)

A Salamander user who installed Tandem Commander 0.3.0 opens the home page. "What's new" opens with the current version line (version, date, summary), then shows the **featured novelties** the author chose - big panels with a picture, possibly from several versions (e.g. the 0.5.0 Git Client, the 0.5.0 Tree view and the 0.4.0 tab style) - and below them the **other novelties** the author chose, as a compact list without pictures. Every novelty visibly states the version it came with, so the visitor sees at a glance what they already have and what they would get by updating.

**Why this priority**: This is the value asked for: the important novelties of several releases on the home page, each tied to its version.

**Independent Test**: Build the site at 0.5.0 with featured `0.5.0/git-client`, `0.5.0/tree-view`, `0.4.0/tab-style` and other `0.5.0/phone-files`, `0.4.0/portable-edition`; open both language home pages: exactly three picture panels and two list items appear, in that order, each with its version label; nothing else from any release appears.

**Acceptance Scenarios**:

1. **Given** the site at 0.5.0 and the two approved lists, **When** a visitor reaches "What's new", **Then** they see the current version line (0.5.0, date, summary), then one picture panel per featured novelty in the approved order, then the other novelties as compact items in the approved order - and no other novelty.
2. **Given** any shown novelty, **When** the visitor reads its version label, **Then** the label is the main release X.Y.0 that brought it, in the page's language, and leads to that release on the release history page.
3. **Given** a featured panel, **When** the visitor activates its picture, **Then** it opens in the PhotoSwipe viewer exactly as today (held click before the viewer loads, Escape/close, focus return).
4. **Given** an other novelty whose highlight has a published scene, **When** the visitor activates its "See it" control, **Then** that screenshot opens in the viewer.
5. **Given** the Czech page, **When** the visitor reads the section, **Then** every title, text, version label and heading is Czech; screenshots stay the English-UI captures.

---

### User Story 2 - The author curates both groups at every release (Priority: P1)

When the author publishes a new main release through `/tandem-new-version`, the procedure proposes both lists - featured and other - from the new release's novelties and those currently on the home page, marking each candidate "featured", "other" or "drop" with a one-line reason. The author confirms or edits the proposal; exactly the approved lists are recorded in one place in the website's data and determine the section until the next main release. A novelty that is on neither list is not on the home page (it stays on the release history page).

**Why this priority**: The author explicitly wants to control what is shown and in which form; without it Story 1 has no content.

**Independent Test**: Build the site with hand-written lists and check the section follows them exactly; a list entry naming a non-existent novelty, a featured entry without a published scene, or an entry in both lists fails the build with a message naming the entry.

**Acceptance Scenarios**:

1. **Given** the approved lists, **When** the site is built, **Then** exactly the listed novelties appear, in the listed form and order - no more, no fewer.
2. **Given** a list entry that does not name an existing highlight of an existing main release X.Y.0 not newer than the current main release, **When** the site is built, **Then** the build fails and names the entry.
3. **Given** a featured entry whose highlight has no published scene (while screenshots are published), or two featured entries showing the same scene, **When** the site is built, **Then** the build fails and names the entry.
4. **Given** a new main release 0.6.0, **When** the author runs the release procedure, **Then** they are shown every 0.6.0 novelty and every novelty currently on the home page as candidates, each proposed "featured", "other" or "drop" with a one-line reason, and the lists after the release are exactly what they approved.
5. **Given** a patch release 0.5.1, **When** the author runs the release procedure, **Then** the lists are not touched and the procedure says that "What's new" stays unchanged.

---

### User Story 3 - The release digest shows the resulting section (Priority: P3)

For a main release, the digest presented for approval shows how "What's new" will look after the release: the featured panels and other items in order with their versions, and the novelties that leave the home page.

**Why this priority**: Keeps the author informed; the section itself works without it.

**Independent Test**: Run the procedure's digest step for a hypothetical 0.6.0: it lists the approved featured and other novelties with versions, and those that leave the home page.

**Acceptance Scenarios**:

1. **Given** a main release and approved lists, **When** the digest is presented, **Then** it lists the featured panels, the other items and the novelties leaving the home page.

---

### Edge Cases

- **Current version is a patch X.Y.Z**: the version line shows X.Y.0 (spec 012 rule); patch releases never appear in "What's new" and their highlights cannot be listed. A missing X.Y.0 record still fails the build.
- **A novelty of the current main release on neither list**: it is not on the home page; it is on the release history page. Not an error - the author decides.
- **Both lists empty**: the section shows the current version line, the screenshots gallery and the "All releases →" link; the build succeeds, the release procedure warns.
- **A list entry naming a patch release's highlight, an unknown release, an unknown highlight, or a release newer than the current one**: the build fails naming the entry.
- **The same novelty twice, or in both lists**: the build fails naming it.
- **Two featured novelties referencing the same gallery scene**: the build fails naming the second.
- **A featured novelty without a published scene**: the build fails naming it - except when no screenshots are published at all (fresh checkout before the first capture run), in which case every featured novelty falls back to a compact item, never an empty frame.
- **A featured older novelty whose picture was later re-captured**: the panel shows the picture the gallery shows today.
- **Duplicate highlight identifiers across releases**: the in-page anchors of novelties remain unique on the page.
- **Old links to `#new` and to `#new-<id>` of current-release novelties**: keep working.
- **Long section**: there is no hard limit on either list; at 360 px the section still causes no horizontal scrolling and contains no scrollable box.
- **Dark site theme and reduced motion**: as today.

## Requirements *(mandatory)*

### Functional Requirements

#### The two curated lists

- **FR-001**: The website's data MUST hold, in one place, two ordered lists of novelties, each entry identified by its release version and highlight id: **featured novelties** (shown as picture panels) and **other novelties** (shown as compact items without a picture). They MUST be the only thing that decides which novelties "What's new" shows and in which form.
- **FR-002**: The build MUST fail, naming the offending entry, when an entry does not name an existing highlight of an existing main release X.Y.0 not newer than the current main release, when a novelty is listed twice or in both lists, when a featured novelty has no published scene (while screenshots are published), or when two featured novelties reference the same scene.
- **FR-003**: Any novelty of any main release, including the current one, may be placed in either list (featured only if it has a published scene); there is no automatic inclusion and no hard limit on list length.

#### What the section shows

- **FR-004**: The section MUST open with the current main release's version, date and one-sentence summary (as today), followed by the featured novelties as picture panels in list order, then the other novelties as compact items in list order, then the current main release's folded "Screenshots of this version (N)" gallery and the "All releases →" link (as today).
- **FR-005**: Patch releases X.Y.Z (Z > 0) MUST NOT appear in "What's new" in any form (spec 012 rule, unchanged).
- **FR-006**: A novelty that is not shown MUST remain fully available on the release history page.
- **FR-007**: Every shown novelty - picture panel and compact item - MUST visibly carry the version X.Y.0 of the release it belongs to, as a small label with the bare version (e.g. "0.4.0"), placed after the novelty's title (wrapping below it when the line is full), never above it - the title is what matters (author, 2026-12-12).
- **FR-008**: The version label MUST link to that release on the release history page (`/releases/#v<version>` in the page's language).
- **FR-009**: Picture panels MUST keep spec 012's form (title and text left, gallery-sized picture right, stacked below the mobile breakpoint, PhotoSwipe viewer, lazy loading); the picture is the one the gallery shows today.
- **FR-010**: The separate text "lead" panel with the download button (spec 012, release 0.4.0) is retired: every novelty is either a featured panel or a compact item.
- **FR-011**: The compact items MUST appear under one heading for the whole block (e.g. "More novelties" / "Další novinky"; wording drafted in planning); an item whose highlight has a published scene MUST offer the "See it" control that opens its screenshot in the viewer, unless a panel or an earlier item of the section already shows that picture (each picture appears once in the viewer set).
- **FR-012**: The viewer MUST page only through the pictures of "What's new" (not into the gallery), as one set for the section.
- **FR-013**: The section lead text MUST be reworded in both languages to describe the latest and selected earlier novelties rather than only "the current version" (wording drafted in planning and approved by the author).
- **FR-014**: Every anchor of a novelty on the page MUST be unique: current-release novelties keep `#new-<id>`, older ones use `#new-<version>-<id>`.
- **FR-015**: All new labels and texts MUST exist in every site language; the language-parity checks MUST pass.

#### Release workflow

- **FR-016**: The release procedure (`/tandem-new-version`) MUST, for a main release, present as candidates every novelty of the new release and every novelty currently on the home page, propose each as "featured", "other" or "drop" with a one-line reason, let the author confirm or edit the proposal, and record exactly the approved lists; nothing is recorded without that approval.
- **FR-017**: For a main release, the digest MUST show the resulting section: the featured panels and the other items in order with their versions, and the novelties leaving the home page.
- **FR-018**: For a patch release the procedure MUST NOT change the lists and MUST state that "What's new" stays unchanged.
- **FR-019**: The release history page, the gallery section, the PAD file and the existing release-record rules MUST keep working unchanged.

### Key Entities

- **Featured novelties list** (new): ordered references "release version + highlight id" shown as picture panels; each must have a published scene; approved by the author at every main release.
- **Other novelties list** (new): ordered references shown as compact items without a picture; approved together with the featured list.
- **Novelty** (existing highlight, derived view): a listed highlight with its release's version label, displayed as a panel or a compact item.
- **Release record** (existing, `content/releases/<version>.json`): unchanged in shape.
- **Gallery scene** (existing, spec 007/012): unchanged; provides the picture of a featured novelty.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On both language home pages, "What's new" shows exactly the novelties of the two lists - 100 % of them, in their order and form - and zero others.
- **SC-002**: 100 % of the novelties shown in "What's new" carry a visible version label, and every label leads to the matching release on the release history page.
- **SC-003**: A simulated main release 0.6.0 with approved lists builds into the matching section with no manual edits outside its release record and the lists; a simulated patch 0.5.1 leaves the section identical to 0.5.0's.
- **SC-004**: Every invalid list entry (unknown release or highlight, patch release, newer release, duplicate, in both lists, featured without scene, featured scene twice) fails the build with a message naming it.
- **SC-005**: At 360 px viewport width the section causes no horizontal scrolling and contains no scrollable box; no picture of the section loads before the visitor scrolls towards it.
- **SC-006**: The build, the language-parity checks and the existing test suite pass on the branch.

## Decisions taken by default

The author ended clarification after the fourth answer; the remaining points of the earlier open-question list were closed as follows (each can still be changed during planning on request):

- Version label: a small label with the bare version "0.4.0", linking to the release on the release history page (FR-007, FR-008).
- Text "lead" panel with the download button: retired; novelties are only panels or compact items (FR-010).
- Picture of an older featured novelty: the current gallery picture, not the archived one taken with that version (FR-009).
- Panel count: no limit; the author's lists decide (FR-003).
- "Screenshots of this version (N)": only for the current main release, as today (FR-004).
- Viewer paging: one set for the whole section (FR-012).
- Anchors: `#new-<id>` for current-release novelties, `#new-<version>-<id>` for older ones (FR-014).
- Grouping by release and per-release summaries: replaced by the two curated blocks; only the current release's version line and summary open the section (FR-004).
- Display order: the order of the approved lists; the release procedure proposes newest version first, record order within a version.
- Wording of the lead, the compact-block heading and the version label: drafted in planning, approved by the author in both languages.

## Assumptions

- Only main releases X.Y.0 provide novelties for the section; patch releases stay on the release history page only (spec 012 decision kept).
- The lists can also be edited by hand between releases; a rebuild applies them (approval in the release procedure is the normal way to change them).
- When the feature ships, the lists are the author's selection of 2026-12-12 - featured: Git Client, Tree view (0.5.0), Portable edition (0.4.0), Fluent 2 icons (0.3.0), quick search anywhere (0.2.0); other: phone copying, viewer changes (0.5.0), tab style, Desktop item (0.4.0), new tab look, rename in place (0.3.0). The 0.4.0 "Portable edition" highlight got the existing `main-window` scene so it can be a panel (author's decision; no portable-specific scene exists).
- The section title "What's new in Tandem Commander." and its `#new` anchor stay; the section keeps its place directly after the hero and its band background.
- The release history page already anchors every release as `#v<version>`.
- The gallery section below is unchanged and keeps showing all published scenes, so pictures shown in "What's new" may repeat there (accepted in spec 012).
- Release records keep their shape; the two lists are the only new data.
