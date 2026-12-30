# Research: Community Forum on the Website

## R1 - Where the address lives

- **Decision**: `site.json` → `community.forumUrl`; templates use only `site.community.forumUrl`.
- **Rationale**: `site.json` already holds every shared address; the release tool edits its version fields in place and leaves the rest alone. Satisfies FR-012.
- **Alternatives considered**: the i18n catalogs (two places to change, and they hold texts, not values).

## R2 - The link inside the block's text

- **Decision**: the approved text is split into `community.text`, `community.bugQuestion` and `community.bugLink`. The template joins them, and the last part is the link to GitHub Issues.
- **Rationale**: the visible wording stays as approved, the catalogs stay free of markup and the Issues address stays in `site.json`.
- **Alternatives considered**: HTML in the catalog through `RICH_TEXT_KEYS` (would repeat the Issues address in each language).

## R3 - Room for a fifth menu item

Measured on the site as it was (headless Edge, `/` and `/cs/`): the desktop menu ran past the header by 71-78 px at 860 px and still by 31-38 px at 900 px; the English one fitted without wrapping only from about 980 px. The fifth item needs roughly 110 px more. At 320 px the hamburger button itself stuck out by 19 px and made the page scroll sideways.

- **Decision**: the header switches to the hamburger menu below 1000 px instead of 860 px, in `main.css` and in the matching query in `main.js`. From 1000 to 1099 px the gap between items is smaller. Below 360 px the brand is slightly smaller. All other layout rules keep the 860 px breakpoint.
- **Rationale**: FR-005 forbids wrapping and overflow at any width, and this also removes the two existing overflows.
- **Alternatives considered**: only tighter gaps (cannot recover enough space at 860 px); dropping another item (not asked for).

## R4 - Form of the button at the top

- **Decision**: a secondary (outlined) button with a speech-bubble icon. After the author's review it is part of a 2 × 2 grid of equal buttons, next to "Report a bug".
- **Rationale**: the author asked for a button under the download buttons; the outlined style keeps the download button dominant (FR-006).
- **Alternatives considered**: the rounded chip of the portable-edition line (it reads as a temporary announcement).

## R5 - Measurement

- **Decision**: no change in `consent.js`. `classifyLink()` returns nothing for addresses outside the project's GitHub repository, so forum links send no event. A test pins this.
- **Notes**: the Issues link in the block is measured like every other GitHub link, as the privacy policy already says. Google's automatic "outbound clicks" would count forum clicks if it were on; spec 013's quickstart tells the author to keep it off.

## R6 - Opening the forum

- **Decision**: plain links in the same tab, with no `target`.
- **Rationale**: every other external link on the site works this way.
