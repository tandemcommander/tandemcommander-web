# Feature Specification: Community Forum on the Website

**Feature Branch**: `016-community-forum`

**Created**: 2026-12-30

**Status**: Implemented

**Input**: User description: "Potrebuji pridat na web informaci, ze pro komunitu je vytvorene nove diskusni forum Discource na adrese: https://tandemcommander.discourse.group/" - i.e. the website must tell visitors that a new Discourse discussion forum has been created for the community, at https://tandemcommander.discourse.group/.

## Context

The website offers two ways to reach the project today: GitHub Issues ("report an issue" under the downloads, "Issues" in the footer) and the author's e-mail address (footer, author's note). Neither suits a user who wants to ask a question, share a tip or talk to other users: Issues needs a GitHub account and reads as a place for bugs, and e-mail reaches only the author. No page mentions a forum or a community.

State of the forum on 2026-12-30, as an anonymous visitor sees it:

- It is public and can be read without an account.
- It has two community categories: "Tandem Commander CZ/SK komunita" and "Tandem Commander EN Community".
- Its interface is in Czech for everyone, also when the visitor's browser asks for English.
- It is brand new: one topic in the CZ/SK category, none in the EN category.

## Clarifications

### Session 2026-12-30

- Q: Where and in what form does the home page tell visitors about the forum? → A: A compact block of its own right after the download section, at the end of the page.
- Q: Should the main menu get a "Community" / "Komunita" item? → A: Yes, in the header and the mobile menu; it leads to the community block on the home page, like the other menu items.
- Q: Should the top of the home page carry a temporary line announcing the new forum? → A: Not a temporary line but a permanent button "Komunita - diskusní fórum" in that place, under the download buttons.
- Q: Where does that button lead? → A: Straight to the forum, not to the community block.
- Q: Which forum address do the links use? → A: The forum's front page in both languages, not the language categories.
- Q: What belongs on the forum and what on GitHub Issues? → A: Bug reports go to GitHub Issues; questions, tips, ideas and discussion go to the forum.
- Q: Should the line of links under the downloads also offer the forum? → A: No, it stays unchanged.
- Q: Which footer column gets the forum link? → A: "Contact" / "Kontakt".
- Q: Should clicks on the forum links be measured for visitors who consented to analytics? → A: No; the measurement and the privacy policy stay unchanged.
- Q: What does the community block say? → A: Heading "The Tandem Commander community." / "Komunita Tandem Commanderu." with the proposed text and button, without the word "new" (see Approved texts).
- Author's review of the finished page (2026-12-30): the top of the page gets a fourth button "Report a bug" / "Nahlásit chybu"; all four buttons have the same size and form a 2 × 2 grid - download and source in the first row, community and bug report in the second.

## Open Questions *(for the mandatory /speckit-clarify phase)*

By the author's standing instruction, every open decision was left for the clarify phase, with no limit on the number of questions. All 9 were answered in the clarify session of 2026-12-30; the answers are recorded under Clarifications and applied to the requirements.

- **Q1 - Where on the home page** (FR-001): *Resolved 2026-12-30 - own compact block after the download section (see Clarifications).*
- **Q2 - Main menu** (FR-005): *Resolved 2026-12-30 - yes, an item leading to the block (see Clarifications).*
- **Q3 - Announcement at the top of the page** (FR-006): *Resolved 2026-12-30 - a permanent button instead of a temporary announcement (see Clarifications).*
- **Q4 - Where the links lead** (FR-003): *Resolved 2026-12-30 - the forum's front page (see Clarifications).*
- **Q5 - Forum or GitHub Issues** (FR-004): *Resolved 2026-12-30 - bugs to GitHub Issues, everything else to the forum (see Clarifications).*
- **Q6 - Link next to the downloads** (FR-005a): *Resolved 2026-12-30 - no (see Clarifications).*
- **Q7 - Wording** (FR-002, FR-007): *Resolved 2026-12-30 - the texts below, without "new" (see Clarifications).*
- **Q8 - Footer placement** (FR-008): *Resolved 2026-12-30 - under "Contact" / "Kontakt" (see Clarifications).*
- **Q9 - Measuring clicks** (FR-010): *Resolved 2026-12-30 - no (see Clarifications).*

Approved texts:

| | English | Czech |
|---|---|---|
| Block heading | The Tandem Commander community. | Komunita Tandem Commanderu. |
| Block text | Tandem Commander has a community forum for questions, tips and ideas, with a section in English and one in Czech and Slovak. Anyone can read it. Found a bug? Please report it on GitHub. | Tandem Commander má diskusní fórum pro dotazy, tipy a nápady, s českou a slovenskou sekcí i sekcí v angličtině. Číst ho může každý. Našli jste chybu? Nahlaste ji prosím na GitHubu. |
| Block button | Open the forum | Otevřít fórum |
| Button at the top of the page | Community - discussion forum | Komunita - diskusní fórum |
| Second new button at the top | Report a bug | Nahlásit chybu |
| Menu item | Community | Komunita |
| Footer link | Community forum | Diskusní fórum |

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A visitor learns about the forum and opens it (Priority: P1)

A user of Tandem Commander, or someone considering it, reads the home page in English or Czech. A button at the top of the page takes them straight to the forum. Further down, or through the menu, they find a short block saying that the community has a discussion forum, what it is for and that it has a section in their language. One click takes them there.

**Why this priority**: This is the whole request. Without it nobody coming from the website knows the forum exists.

**Independent Test**: Open the home page in each language, use the button at the top, then reach the community block through the menu, read it and follow its link. Both links open the forum at the address the author gave.

**Acceptance Scenarios**:

1. **Given** the English home page, **When** the visitor reaches the community block, **Then** they read in English what the forum is for and see a clearly visible link to it.
2. **Given** the Czech home page, **When** the visitor reaches the community block, **Then** they read the same information in Czech, with the same link.
3. **Given** either home page, **When** the visitor activates the link, **Then** https://tandemcommander.discourse.group/ opens.
4. **Given** any page with the site header, **When** the visitor chooses "Community" / "Komunita" in the menu, **Then** they arrive at the community block on the home page in the same language.
5. **Given** the top of either home page, **When** the visitor activates the button "Community - discussion forum" / "Komunita - diskusní fórum", **Then** the forum opens directly.
6. **Given** a phone-width screen, or the dark theme, **When** the visitor views the button at the top and the block, **Then** both are fully readable and the links are easy to tap.

---

### User Story 2 - A visitor finds the forum from any page (Priority: P2)

A visitor on the release history or the privacy page wants to ask something. They look at the footer, where the site keeps its contacts, and find the forum there.

**Why this priority**: People look for contacts and support in the footer, and some arrive directly on a sub-page and never see the home page block.

**Independent Test**: Open the home, release history and privacy pages in both languages. Each footer contains the forum link and it opens the forum.

**Acceptance Scenarios**:

1. **Given** any page with the site footer, in either language, **When** the visitor looks at the footer, **Then** it contains a forum link named in that page's language.
2. **Given** a keyboard or screen reader user, **When** they move through the footer links, **Then** the forum link is reachable and its name alone says where it leads.

---

### User Story 3 - A visitor chooses the right place to write (Priority: P3)

A visitor with a question or a bug to report sees both the forum and GitHub Issues on the site and can tell which one to use.

**Why this priority**: Two channels without explanation scatter bug reports and questions, but the forum is already useful without this.

**Independent Test**: Read the community block in each language. It says what belongs on the forum and where bugs are reported, and both links work.

**Acceptance Scenarios**:

1. **Given** the community block, **When** a visitor has a question or an idea, **Then** the text points them to the forum.
2. **Given** the community block, **When** a visitor has found a bug, **Then** the text points them to GitHub Issues with a working link.

### Edge Cases

- **The forum is unavailable**: the website is unaffected, because it only links to the forum and loads nothing from it.
- **The forum's address changes**: the author changes it in one place and every link on the site follows.
- **An English visitor lands on a Czech interface**: the forum's own language setting is outside this website; the text mentions the English section so the visitor knows to look for it (see Assumptions).
- **The forum is still nearly empty**: the site makes no claim about its size or activity (FR-007).
- **A visitor refuses analytics or blocks scripts**: the block and all links work the same.
- **The 404 page**: it has no footer and stays as it is.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The home page MUST contain a community block, in both languages, that tells visitors about the discussion forum. It is a compact block of its own, placed right after the download section, at the end of the page.
- **FR-002**: The block MUST say, in the language of the page, that the forum is for the Tandem Commander community, what it is for, that it has an English section and a Czech and Slovak one, and that it can be read by anyone. It uses the approved texts.
- **FR-003**: Every forum link on the site MUST lead to `https://tandemcommander.discourse.group/`, the forum's front page, in both languages.
- **FR-004**: The block MUST distinguish the forum (questions, tips, ideas, discussion) from GitHub Issues (bug reports) and link to both.
- **FR-005**: The header menu and the mobile menu MUST contain an item "Community" / "Komunita" after the download item. It leads to the community block on the home page, also from the sub-pages, and the header MUST NOT wrap or overflow because of it at any supported width.
- **FR-005a**: The line of links under the downloads MUST stay unchanged.
- **FR-006**: The top of the home page MUST permanently carry a button "Community - discussion forum" / "Komunita - diskusní fórum" and, next to it, a button "Report a bug" / "Nahlásit chybu". The first leads straight to the forum, the second to GitHub Issues; neither is tied to a version. Together with the existing download and source buttons they form a 2 × 2 grid of equally large buttons, download and source in the first row; on phones they stack in one column. The download button stays the only filled one.
- **FR-007**: The texts MUST NOT contain statements that go out of date by themselves, such as "new" or numbers of members or topics.
- **FR-008**: The "Contact" / "Kontakt" column of the footer MUST contain a forum link named "Community forum" / "Diskusní fórum" on every page that has the footer: home, release history and privacy, in both languages.
- **FR-009**: The website MUST NOT load anything from the forum or send anything to it. Contact with the forum starts only when the visitor follows a link.
- **FR-010**: Clicks on the forum links MUST NOT be measured, and the privacy policy and the visitors' existing cookie choices MUST stay unchanged.
- **FR-011**: The block, the button at the top, the menu item and the links MUST match the look of the site in the light and dark themes and at all supported screen widths, and MUST be usable by keyboard and screen reader.
- **FR-012**: The forum's address MUST be kept in one place in the site's content, so that one change updates every link.
- **FR-013**: The existing GitHub Issues and e-mail contacts MUST remain where they are.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On all 6 pages with the footer (home, release history and privacy in 2 languages) a visitor can reach the forum with one click.
- **SC-002**: 100% of the forum links on the site open the forum at the address the author gave.
- **SC-003**: Someone who has never seen the site can say, after reading the block once, what the forum is for and where to report a bug.
- **SC-004**: The button at the top, the menu and the block are readable without horizontal scrolling from 320 px width up, in both themes.
- **SC-005**: Opening any page of the site makes no request to the forum.
- **SC-006**: Changing the forum's address takes an edit in exactly one place.

## Assumptions

- "Discource" in the request means Discourse, the forum software. The site speaks of a "community forum" / "diskusní fórum"; visitors do not need the product name.
- The forum stays public and readable without an account, as checked on 2026-12-30. Whether anyone can register, and how, was not verified, so the texts do not describe registration.
- The forum itself (its interface language, categories, rules and moderation) is managed by the author and is outside this feature. Its Czech-only interface makes it harder for English visitors to use; the author may want to change that before the English page starts sending people there.
- The forum is not a novelty of the program, so it does not go into "What's new" or the release history, and the feature does not depend on a program release.
- The program's own texts, the GitHub repository and the catalogue description of the program (PAD file) are out of scope.
- Publishing the website after the change stays the author's step.
