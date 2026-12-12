# Contract: `content/whats-new.json`

The author's curation of the home page's "What's new" (spec FR-001..FR-003). Format and rules W1-W9:
[data-model.md §1](../data-model.md).

## Who writes it

- `/tandem-new-version` for a **main release**, step 7, after the author approved the proposal at
  stop 2 (item 6). Exactly the approved lists, 2-space JSON, UTF-8, trailing newline.
- The author by hand, any time; a rebuild applies it.
- Never for a **patch release**.

## The proposal at stop 2 (item 6)

For a main release `X.Y.0` the skill reads `npm run release:status -- X.Y.0 --json` (`homePage`)
and presents one table:

| Novelty | Version | Picture | Now | Proposal | Reason |
|---|---|---|---|---|---|
| Git Client | 0.6.0 | git-client | - | featured | headline of the release |
| Portable edition | 0.4.0 | - | other | other | still the main reason to try the ZIP |
| Viewer changes | 0.5.0 | - | other | drop | small improvement, superseded |

- Candidates: every highlight of the new release + every currently listed novelty.
- Proposal values: `featured` (only with a published scene), `other`, `drop`; one-line reason each.
- Order proposed: newest version first, record order within a version; the author may reorder.
- Then the resulting section: featured panels and other items in order with versions, and the
  novelties leaving the home page.
- Warn when the new release would have no listed novelty or both lists would be empty.

## Errors (build)

`whats-new.json: featured[1] "0.4.0/portable-edition": highlight has no scene - a featured novelty needs a picture`

Each message names the list, index, entry and the broken rule.
