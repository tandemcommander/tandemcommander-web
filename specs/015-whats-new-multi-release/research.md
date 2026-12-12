# Research: What's New Across Several Releases

No open NEEDS CLARIFICATION items remained after `/speckit-clarify`; the decisions below settle the
design questions of the plan.

## R1 - Where the lists live

- **Decision**: a new file `content/whats-new.json` with `featured` and `other` arrays.
- **Rationale**: the lists span releases, so they belong to no single release record; `content/`
  is where curated site content lives (releases, gallery) and is what the release skill edits;
  `site.json` holds facts about the program, not editorial choices.
- **Alternatives**: a per-highlight field in release records (`"home": "featured"`) - rejected:
  editing old records for each release contradicts "records are history", and order across
  releases could not be expressed; `site.json` - rejected (mixes facts and curation).

## R2 - Entry format

- **Decision**: a string `"<version>/<highlight id>"`, e.g. `"0.4.0/portable-edition"`.
- **Rationale**: the same notation as the spec and the release digest; one line per entry, easy to
  read in diffs; version and id are both strictly formatted (`X.Y.Z`, kebab-case), so splitting on
  the first `/` is unambiguous.
- **Alternatives**: `{ "version", "id" }` objects - more verbose, no gain.

## R3 - Showcase model

- **Decision**: rewrite `buildShowcase(lists, releases, gallery)` → `{ version, date, summary,
  featured: Item[], other: Item[] }`; `Item = { key, version, id, anchor, isCurrent, title, text,
  scene? }`. Validation is a separate `validateWhatsNew()` so tests can target rules one by one.
  `SHOWCASE_MAX_BLOCKS` and the `lead` are removed.
- **Rationale**: list order is display order (the author's choice); the model stays pure and
  testable; without captures a featured item degrades to `other`-style rendering (spec edge case).
- **Alternatives**: keeping the 3-panel cap - rejected (spec: no limit); keeping the lead - retired
  by the clarification defaults.

## R4 - Version label

- **Decision**: reuse `.version-chip` (mono, pill) as a link `<a class="version-chip
  version-chip--link" href="{langUrl}releases/#v{version}">0.4.0</a>` with an
  `aria-label` "Version 0.4.0 in the release history"; the current main release's chips use the
  accent variant so the newest novelties stand out.
- **Rationale**: the chip already exists on the release history page; the bare version is short
  enough for compact items on a phone; the link is the cheap way to the full context.

## R5 - Anchors

- **Decision**: current main release → `new-<id>` (unchanged links keep working); older →
  `new-<version>-<id>` (e.g. `new-0.4.0-portable-edition`).
- **Rationale**: highlight ids are kebab-case without dots, so a dotted version prefix can never
  collide with a current-release id; ids are unique per record (existing rule), hence unique on
  the page.

## R6 - Viewer

- **Decision**: no change; `gallery.js` already opens `[data-showcase]` as one set over
  `a[data-pswp-width]` (panels and "See it" links), `main.js` holds early clicks for that scope.
- **Rationale**: spec FR-012 asks for one set for the section.

## R7 - Release workflow

- **Decision**: `status.mjs#homePageOf(version, mainRecord, gallery, lists, records)` returns for a
  main release `{ main, isPatch:false, featured, other, candidates, currentListed }` where
  `candidates` = the new release's highlights + every currently listed key (deduplicated, newest
  version first, record order). For a patch it stays `{ main, isPatch:true }`. The skill's
  stop 2 item 6 presents a table *candidate → featured / other / drop + one-line reason*; step 7
  writes the approved lists to `content/whats-new.json`. `release:status` prints one line with the
  list sizes and warns when no novelty of the current main release is listed.
- **Rationale**: the proposal needs judgement (Claude), the facts come from the tool; writing
  happens only after approval, like the record itself.

## R8 - Initial content

- **Decision**: featured `0.5.0/git-client`, `0.5.0/tree-view`; other `0.5.0/git-safety`,
  `0.5.0/phone-files`, `0.5.0/viewer-refresh`, `0.5.0/folder-picker` - the section's content today.
  Older novelties are added at the next main release through the procedure (or by hand).
- **Rationale**: the feature ships without changing what visitors see except for the chips and
  the reworded lead; the author curates at the next release as requested.

## R9 - Texts (drafts for approval)

| Key | EN | CS |
|---|---|---|
| `whatsNew.lead` | The latest version and the most important novelties of earlier ones - shown in the program. Every release is in the release history. | Novinky poslední verze a ty nejdůležitější z verzí předchozích - ukázané přímo v programu. Všechna vydání najdete v historii vydání. |
| `whatsNew.more` | More novelties | Další novinky |
| `whatsNew.versionLabel` | Version {version} in the release history | Verze {version} v historii vydání |

Removed: `whatsNew.leadCta`, `whatsNew.alsoIn`.
