# Feature Specification: Visitor Analytics with Consent (Google Analytics, cookie banner, privacy policy)

**Feature Branch**: `013-analytics-consent`

**Created**: 2026-12-09

**Status**: Draft

**Input**: User description: "Detailne analyzuj a priprav dle kontextu implementaci Google Analytics vcetne vsech potrebnych soucasti, tedy cookies listy atd." - i.e. analyse in detail and specify, from the session's context, adding Google Analytics to the website with everything it needs, including the cookie consent banner. Context from the session: the author wants to run Google Ads campaigns afterwards to bring people to the site, so the measurement must be able to tell the author how many visitors from an ad went on to download the program.

## Context

- **Amended by spec 014 (2026-12-11).** [Spec 014 - analytics only, basic consent mode](../014-analytics-basic-consent/spec.md) narrows this feature: one consent purpose (Analytics); ad measurement and remarketing removed; Google's tag loaded only after consent (basic mode, no pings); a two-button bar; the privacy policy without ads and pings; consent version 2. Superseded here: FR-001, FR-003/FR-004b in part (three buttons, settings panel), FR-004, FR-007, FR-018 in part (pings, ads, remarketing), FR-024, the Clarifications on advanced mode and on three categories, and quickstart §D. Everything else stays in force.
- **This reverses an earlier decision.** Spec 001 (clarification and **FR-012**) decided: no client-side analytics, no measuring scripts, no cookies; visitor statistics only from the hosting platform's server metrics. The author has now decided (2026-12-09) that the site will measure visitors and later advertise. This feature **amends spec 001 FR-012**: the site may load the analytics and advertising measurement service, but only under the consent rules below. Everything else in FR-012 stays in force (fonts and all other resources are still served by the site itself; no other third-party runtime dependency is added).
- **Why consent is unavoidable.** The measurement service stores identifiers in the visitor's browser. The site's visitors are mostly in the EU, and Czech law (the electronic communications act as amended in 2022) requires prior opt-in consent for any non-essential storage. The advertising platform also requires, for visitors in the EEA, that the site tells it whether the visitor consented to analytics storage, advertising storage, sharing of user data for advertising, and ad personalisation; without those signals, ad conversions are not measured for EEA visitors.
- **The privacy policy does not exist yet.** `specs/008-privacy-policy/` is an empty placeholder (only empty `checklists/` and `contracts/` folders). The privacy policy page is part of this feature; 008 is superseded by it.
- **What the site stores today without asking**: the chosen colour theme and the chosen language, kept in the browser's local storage only after the visitor clicks the theme or language switcher. These are strictly necessary for a feature the visitor asked for and need no consent; the privacy policy must still describe them.
- **What is worth measuring.** The site exists to get the program downloaded. The download buttons (installer, portable ZIP) link directly to the release files on GitHub, so a download is visible only as a click on the site; `winget install` is an alternative way to install, visible only as a click on the copy button. The hero "Download" button and the "portable is new" chip only jump to the download section.
- **Language routing affects measurement.** On the English home page, a visitor whose browser prefers Czech (or who chose Czech before) is immediately redirected to `/cs/` before the page is shown, with the query string and fragment preserved (spec 004). Measuring that page would count every such visitor twice; dropping the query string would lose the ad-click identifier.
- **Where the site runs.** Production is `tandemcommander.org`; the hosting platform also creates preview addresses for branches, and the author runs the site locally during development. Only production traffic belongs in the statistics.

## Clarifications

### Session 2026-12-09

- Q: Which measurement option - the advertising platform's own analytics (needs a consent banner) or the hosting platform's cookieless analytics (no banner)? → A: The former (Google Analytics), because the author wants to run Google Ads and measure which ad clicks lead to downloads; the cookieless option cannot report conversions to the advertising platform.
- Q: May the measurement script load before consent and send anonymous, cookieless pings, or only after consent (basic vs advanced consent mode)? → A: Advanced mode - the service is loaded on every page from the start with all consent states "denied"; until consent (and after refusal) it may send only anonymous, cookieless pings without any stored identifier, which the advertising platform uses to model missing conversions; full measurement with identifiers starts only after consent. *(Superseded by [spec 014](../014-analytics-basic-consent/spec.md), 2026-12-11.)* Basic mode: nothing is loaded before consent.
- Q: Does the advertising consent also cover remarketing (showing ads to past visitors), or only ad conversion measurement? → A: Three separate categories: Analytics, Ad measurement, and Ad personalisation (remarketing); each is chosen independently. *(Superseded by [spec 014](../014-analytics-basic-consent/spec.md), 2026-12-11.)* One purpose, Analytics.
- Q: What is measured as events, and which events are conversions for Google Ads? → A: The three download actions (installer, portable ZIP, winget copy) are the key (conversion) events; in addition, informational (non-conversion) events: clicks to GitHub (source, issues, releases), opening the gallery / image viewer, and expanding a version's screenshots on the release history page. Language and theme switches are not measured.
- Q: Is the consent banner built into the site, or provided by a third-party consent management platform? → A: Built into the site, in the site's own visual style, with no additional external dependency; the storage inventory in the privacy policy is kept in sync by an automated check (FR-019).
- Q: What form and placement does the consent banner have? → A: A compact box in the bottom-left corner (about 380 px wide) on wide screens; on narrow screens (phones) it spans the full width at the bottom edge. Two or three plain sentences, the privacy-policy link, then the three buttons.
- Q (implementation review): The bottom-left box covers the hero's download button on a 1280×900 laptop - where should it go? → A: Bottom-right (over the hero screenshot); phones unchanged. Supersedes the bottom-left placement above.
- Q (author's review): Where should the box sit after all? → A: Centred at the bottom. On wide screens it is a wide, low box (up to 900 px; text left, the three buttons right) so it stays below the hero's buttons; phones unchanged. Supersedes both earlier placements.
- Q: What are the privacy policy's addresses and the footer label? → A: `/privacy/` and `/cs/privacy/` (the same pattern as the release history); link label "Privacy" / "Ochrana soukromí".
- Q: Where in the footer do the new "Privacy" and "Cookie settings" links go? → A: Into the footer's bottom legal line, after the domain and licence ("tandemcommander.org · GPLv2 or later · Privacy · Cookie settings"); the footer columns stay unchanged.
- Q: How long is a visitor's choice remembered before asking again? → A: 12 months for any choice (acceptance, refusal or a custom selection); a new consent version asks again earlier.
- Q: How long does the analytics service keep visitor-level data - 2 or 14 months? → A: 14 months (set by the author in the service's administration; stated in the privacy policy).
- Q: Which controller details does the privacy policy give? → A: The author's name and the e-mail address already published on the site (taken from the site's configuration, not duplicated); no postal address.
- Q: Should Do Not Track or Global Privacy Control be honoured as an automatic refusal? → A: Global Privacy Control - yes: treated as Reject all for every category, the banner is not shown, and the visitor can still opt in through "Cookie settings". Do Not Track - ignored (the banner is shown as to anyone else).
- Q: Is preview and local traffic sent to a separate test property, or is nothing measured off production? → A: Nothing is measured off production (no second property); events are verified with the service's debug view right after deployment, and locally by automated tests without network.
- Q: Does the 404 page get the banner and measurement? → A: No - the standalone 404 page stays unchanged, without banner and measurement; broken links are found through Search Console and the hosting platform's metrics.
- Q: Is Google Search Console verification part of this feature? → A: No - the author verifies the domain through DNS at the hosting platform; the feature's quickstart describes the steps, the site's code is not changed for it.
- Q: Is the empty `specs/008-privacy-policy/` placeholder deleted as part of this feature? → A: Yes - it is deleted as one of this feature's tasks; this spec records that it supersedes the intended 008, whose number stays skipped.

### Session 2026-12-10 (visual revision)

- Q (author's review): The box looks plain, blends into the page, its buttons are too tall and in Czech "Odmítnout vše" wraps; the text is too detailed - what should it look like? → A: Three independent design variants were compared on the built site; the author chose the compact bar: an inverse surface (a dark bar on the light theme, a pale bar on the dark theme) so it always reads as a layer above the page; on wide screens one slim row (icon and "Cookies" | two lines of text with the privacy link | three buttons of equal width, 34 px high, labels never wrap), up to 1200 px wide; on phones a floating sheet with the three buttons in one row. Settings: one row per category with a switch (a restyled native checkbox), Close as an icon in the corner. The banner text is shortened to two sentences that still name Google Analytics and Google Ads, all three purposes (including showing the site's ads elsewhere) and where to change the choice. Refines FR-004a and FR-004b.

## Open Questions *(for the mandatory /speckit-clarify phase)*

The author asked (2026-12-09) to leave every open decision for the clarify phase, with no limit on the number of questions. All 15 were answered in the clarify session of 2026-12-09; the answers are recorded under Clarifications and applied to the requirements.

- **Q1 - Remarketing / ad personalisation** (FR-004, FR-007): *Resolved 2026-12-09 - three separate categories (see Clarifications).*
- **Q2 - Basic or advanced consent mode** (FR-007, FR-024): *Resolved 2026-12-09 - advanced mode (see Clarifications).*
- **Q3 - Remember period** (FR-006): *Resolved 2026-12-09 - 12 months for any choice (see Clarifications).*
- **Q4 - Controller details in the policy** (FR-018): *Resolved 2026-12-09 - name and published e-mail (see Clarifications).*
- **Q5 - What is measured as events** (FR-012): *Resolved 2026-12-09 - three key events plus informational events (see Clarifications).*
- **Q6 - Banner form and placement** (FR-002, FR-005): *Resolved 2026-12-09 - centred at the bottom after the author's review, full width on phones; restyled as a slim inverse bar 2026-12-10 (see Clarifications).*
- **Q7 - Privacy policy address and name** (FR-017): *Resolved 2026-12-09 - `/privacy/`, `/cs/privacy/`, "Privacy" / "Ochrana soukromí" (see Clarifications).*
- **Q8 - Footer placement of the new links** (FR-009, FR-017): *Resolved 2026-12-09 - bottom legal line (see Clarifications).*
- **Q9 - Data retention in the service** (Assumptions, FR-018): *Resolved 2026-12-09 - 14 months (see Clarifications).*
- **Q10 - Own banner or a third-party consent platform** (Assumptions): *Resolved 2026-12-09 - own banner (see Clarifications).*
- **Q11 - Privacy signals** (Edge cases): *Resolved 2026-12-09 - GPC honoured as refusal, DNT ignored (see Clarifications).*
- **Q12 - Preview and local measurement** (FR-015): *Resolved 2026-12-09 - nothing off production (see Clarifications).*
- **Q13 - Search Console** (scope): *Resolved 2026-12-09 - outside the site, via DNS; quickstart only (see Clarifications).*
- **Q14 - Spec 008 placeholder** (Assumptions): *Resolved 2026-12-09 - deleted by this feature (see Clarifications).*
- **Q15 - Banner on the 404 page** (Edge cases): *Resolved 2026-12-09 - unchanged, unmeasured (see Clarifications).*

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A visitor decides about cookies before anything identifies them (Priority: P1)

A visitor opens any page of the site for the first time. A consent banner in the page's language tells them, in two or three plain sentences, that the site would like to use cookies to measure visits and the effect of its ads, links to the privacy policy, and offers **Accept all**, **Reject all** and **Settings** as equally prominent choices. Until they choose (and if they refuse), nothing is stored in their browser for measurement and the service receives only anonymous, cookieless pings that carry no identifier and cannot be linked to the visitor or to their other visits. The banner does not hide or block the page: the visitor can read, browse and download without answering. Their choice is remembered on every page and in both languages, so the banner does not appear again on the next page or the next visit.

**Why this priority**: Without a lawful consent step, the site must not measure anything at all; this is the gate the rest depends on, and it is also what every single visitor sees.

**Independent Test**: Open the site in a fresh browser profile with network inspection on: confirm the banner is shown, no measurement identifier (cookie or other storage) is stored and every request to the measurement service carries the "denied" consent state and no identifier; choose Reject all, browse to other pages and the other language, reload - the banner stays hidden and still only identifier-free pings are sent; repeat with Accept all - measurement starts on that page without a reload.

**Acceptance Scenarios**:

1. **Given** a first visit to the English home page, **When** the page loads, **Then** the banner is shown in English, the page content is fully readable and usable, no measurement identifier is stored, and any request to the measurement service is an identifier-free ping with every consent state "denied".
2. **Given** the banner is shown, **When** the visitor chooses Reject all, **Then** the banner closes, no identifier is stored on this or any later page, only identifier-free pings with the "denied" state are sent, and the choice is remembered.
3. **Given** the banner is shown, **When** the visitor chooses Accept all, **Then** the banner closes, the current page view is measured immediately (no reload needed), and later pages are measured.
4. **Given** the visitor chose on the Czech page, **When** they switch to English or open the release history, **Then** the banner is not shown again and their choice applies.
5. **Given** the banner is shown, **When** the visitor uses only the keyboard or a screen reader, **Then** they can reach, understand and operate every banner control, and focus is not trapped in the banner.
6. **Given** the banner is shown, **When** the visitor ignores it and keeps browsing, **Then** the visitor is treated as not consenting - no identifier is stored and only identifier-free pings are sent (silence is not consent) - and the banner remains available on the following pages until a choice is made.
7. **Given** a first visit from a browser sending Global Privacy Control, **When** the page loads, **Then** no banner is shown and the visitor is treated as after Reject all; the "Cookie settings" link in the footer still lets them opt in.

---

### User Story 2 - The author sees visits and downloads, attributed to their source (Priority: P1)

The author opens the analytics service and sees, for visitors who consented: how many people came, from where (search, links, ads, direct), which pages and which language they viewed, and how many of them clicked to download the installer, the portable ZIP, or copied the winget command. Each download is recorded with which file it was, which version, the page language, and where on the page the click happened. The three download actions are marked as the site's key events, so they can later be imported into the advertising platform as conversions.

**Why this priority**: This is the reason for the whole feature; without download events the statistics would only count page views, and ads could not be evaluated.

**Independent Test**: With consent given on the production site (or a dedicated test property), click each download action once and confirm in the service's real-time view that one page view and one event per click arrived, each with the expected file, version, language and placement details.

**Acceptance Scenarios**:

1. **Given** consent was given, **When** the visitor clicks "Download installer", **Then** exactly one download event is recorded with file type "installer", the current version and the page language, and the download itself starts exactly as before.
2. **Given** consent was given, **When** the visitor clicks the portable ZIP button, **Then** one download event with file type "portable" is recorded.
3. **Given** consent was given, **When** the visitor clicks the winget copy button, **Then** one event for the winget install method is recorded.
4. **Given** consent was refused or not given, **When** the visitor clicks any download action, **Then** the download works exactly as before and nothing identifying the visitor is recorded; at most an identifier-free ping with the "denied" state reaches the service.
5. **Given** a Czech-preferring visitor opens the English home page, **When** they are redirected to the Czech page, **Then** exactly one page view (of the Czech page) is recorded, not two.
6. **Given** the site runs on a preview address or locally, **When** pages are opened and consent is given, **Then** nothing is sent to the production statistics.
7. **Given** consent was given, **When** the visitor opens a gallery picture, expands a version's screenshots on the release history, or follows a link to GitHub, **Then** one informational event is recorded for each, and none of them is counted as a key event; switching language or theme records nothing.

---

### User Story 3 - The visitor can read the privacy policy and change their mind (Priority: P2)

From the banner and from the footer of every page, the visitor can open a privacy policy page in their language that explains, plainly: who runs the site and how to contact them, what is measured and why, which services receive data (and that they may process it outside the EU), which cookies and browser storage items are used with their purpose and lifetime, the legal basis, how long data is kept, the visitor's rights including the right to complain to the Czech data protection authority, and how to withdraw consent. A "Cookie settings" link in every footer reopens the consent choices, where the visitor can switch each category (analytics, ad measurement, ad personalisation) on or off at any time; withdrawing is as easy as consenting, takes effect immediately and removes the measurement identifiers the site set.

**Why this priority**: Required for the consent to be informed and revocable; the site cannot go live with measurement without it, but it builds on Story 1.

**Independent Test**: From any page, open the privacy policy via the footer in both languages and check every item listed above is present; give consent, then use "Cookie settings" to withdraw it and confirm measurement stops and the measurement identifiers are gone.

**Acceptance Scenarios**:

1. **Given** any page, **When** the visitor clicks "Privacy" in the footer, **Then** the privacy policy opens in the page's language.
2. **Given** consent was given earlier, **When** the visitor opens "Cookie settings" from the footer and turns everything off, **Then** measurement stops immediately, the measurement identifiers set for this site are removed, and the new choice is remembered.
3. **Given** consent was refused earlier, **When** the visitor opens "Cookie settings" and turns analytics on, **Then** measurement starts on that page.
4. **Given** the privacy policy is open, **When** the visitor switches the language, **Then** the same policy opens in the other language.

---

### User Story 4 - Ad visitors are attributed correctly (Priority: P2)

A person clicks one of the author's ads and lands on the site, possibly on the English URL while their browser prefers Czech. When they consent, their visit and any download they make are attributed to that ad, so the advertising platform can report cost per download.

**Why this priority**: The stated next step for the author is advertising; attribution must work from the first campaign, but only after Stories 1-2 exist.

**Independent Test**: Open the English home page with an ad-click identifier and campaign parameters in the address, in a browser preferring Czech; confirm the Czech page keeps those parameters in its address and, after consent, the visit is reported with that campaign source.

**Acceptance Scenarios**:

1. **Given** a landing address carrying an ad-click identifier and campaign parameters, **When** language routing redirects the visitor, **Then** the parameters are still present on the page they end up on.
2. **Given** such a visitor consents and downloads, **Then** the visit and the download are reported with the campaign source.
3. **Given** such a visitor refuses consent, **Then** nothing identifying them is stored or sent; only an identifier-free ping with the "denied" state may reach the service.

---

### User Story 5 - The author keeps the measurement under control (Priority: P3)

The author can switch measurement on or off and set the measurement ID in one place in the site's configuration, without touching templates; if no ID is configured, the site builds and behaves exactly as today (no banner, no measurement). When the author later changes what is measured in a way that needs new consent (for example, a new purpose or a new service), raising the consent version makes every visitor see the banner again.

**Why this priority**: Operational convenience and future-proofing; not needed for the first launch to work, but it keeps the site safe to build before the measurement account exists.

**Independent Test**: Build with no ID configured and confirm the output contains no banner and no measurement code; build with an ID and confirm both appear; raise the consent version and confirm a visitor with a stored choice sees the banner again.

**Acceptance Scenarios**:

1. **Given** no measurement ID is configured, **When** the site is built, **Then** no page contains the banner, the "Cookie settings" link or any measurement code, and the privacy policy describes only the necessary storage.
2. **Given** an ID is configured, **When** the site is built, **Then** every page contains the banner and the consent-gated measurement.
3. **Given** a stored choice made under consent version N, **When** the site is published with version N+1, **Then** the visitor is asked again.

---

### Edge Cases

- **Browser storage unavailable** (private mode with storage blocked): the banner works and the choice applies to the current page; on the next page the visitor is asked again. No errors are shown. Refusal is never assumed to be consent.
- **Scripts disabled**: no banner, no measurement, the site works as today (the banner itself needs scripts; without them nothing can be measured anyway).
- **Measurement service blocked** (ad blocker, network filter): the banner still works, the site and the downloads work, no errors are visible.
- **Visitor double-clicks a download button**: each real click counts once; the download is never delayed or blocked to wait for the measurement to be sent.
- **Download opened with middle click / "open in new tab"**: counted as a download if consent was given; the browser's normal behaviour is unchanged.
- **Consent given on one device/browser**: applies only there; nothing links choices across devices.
- **Choice older than the remember period** (see Assumptions): the visitor is asked again.
- **The 404 page**: it is a standalone page outside the shared layout; it shows no banner and measures nothing (it must not set anything either).
- **Generated files that are not pages** (sitemap, PAD file, robots.txt): unaffected.
- **Theme and language switching**: keep working exactly as now, with or without consent; they are not measured as consent-requiring storage.
- **Visitors with Global Privacy Control**: treated exactly as after Reject all (no identifier stored, only identifier-free pings), the banner is not shown; if they open "Cookie settings" and switch a category on, that explicit choice is stored and wins over the signal. **Visitors with Do Not Track**: the signal is ignored; the banner is shown as to anyone else.
- **Narrow phones and both colour themes**: the banner (full width at the bottom on phones) is readable, its buttons are usable, and its height is kept low enough that the page above it stays usable; it never covers the download buttons in a way that cannot be dismissed. On wide screens the centred box stays below the hero's buttons.
- **The page jumps** (layout shift) when the banner appears: must not happen; the banner overlays the page edge rather than pushing content.

## Requirements *(mandatory)*

### Functional Requirements

**Consent**

- **FR-001**: *(Superseded by [spec 014](../014-analytics-basic-consent/spec.md), 2026-12-11.)* The site MUST NOT store any measurement or advertising identifier (cookie or any other browser storage), nor send any identifier to the measurement or advertising service, before the visitor has given consent for that purpose. Before consent and after refusal, the service MAY be loaded and MAY send only anonymous, cookieless pings with every consent state "denied" (advanced consent mode, Clarifications 2026-12-09).
- **FR-002**: Every page built from the shared layout (home pages and release history in both languages, and the privacy policy) MUST show a consent banner on the first visit, in the page's language, until the visitor makes a choice.
- **FR-002a**: A visitor whose browser sends the Global Privacy Control signal MUST be treated as having chosen Reject all, without the banner being shown; an explicit choice later made in "Cookie settings" MUST take precedence over the signal. The Do Not Track signal MUST NOT change the behaviour.
- **FR-003**: *(Two buttons since spec 014.)* The banner MUST offer Accept all, Reject all and Settings as controls of equal visual prominence and size; refusing MUST take no more clicks than accepting.
- **FR-004**: *(Superseded by [spec 014](../014-analytics-basic-consent/spec.md), 2026-12-11.)* Settings MUST let the visitor decide separately about three categories: (a) **Analytics** - measuring visits and downloads; (b) **Ad measurement** - recognising that a visit came from an ad and counting its downloads as ad conversions; (c) **Ad personalisation** - remarketing: adding the visitor to audiences of past visitors so they may later see the site's ads elsewhere. Accept all switches on all three, Reject all switches off all three. Necessary storage (theme, language, the consent choice itself) MUST be shown as always on and not switchable. No category is pre-selected.
- **FR-004a**: The banner and settings MUST be part of the site itself - same typography and brand colours as the rest of the site, following the light and dark theme (the box uses the inverse surface of the current theme - a dark bar on the light theme, a pale bar on the dark theme - so that it reads as a layer above the page; author's review 2026-12-10) - and MUST NOT load any third-party consent platform or other additional external resource.
- **FR-004b**: *(Two buttons and no settings panel since spec 014.)* On wide screens the banner MUST be a slim bar centred at the bottom of the window - up to 1200 px wide, one row: an icon with the title, two plain sentences with a link to the privacy policy, and the three buttons of equal width (author's review 2026-12-10; replaces the 900 px box of 2026-12-09 and the earlier corner placements); button labels MUST NOT wrap in either language; on narrow screens (phones) it MUST be a sheet across the full width at the bottom edge (small inset allowed), with the three buttons in one row. Settings open within the same box (centred, narrower panel), listing the three categories with a short description and an on/off switch each; Close is an icon button in the corner.
- **FR-005**: The banner MUST NOT block or hide the page content, MUST NOT cause the content to shift, and MUST be fully operable with keyboard and screen readers (labelled controls, visible focus, no focus trap, announced as a region).
- **FR-006**: The choice MUST be remembered across pages and both languages for 12 months (the same for acceptance, refusal and a custom selection), together with the date it was made and the consent version; it MUST be re-requested when it expires or when the consent version changes.
- **FR-007**: *(Superseded by [spec 014](../014-analytics-basic-consent/spec.md), 2026-12-11.)* Each consent category MUST map to the advertising platform's consent signals: Analytics → analytics storage; Ad measurement → ad storage and ad user data; Ad personalisation → ad personalisation. Because remarketing cannot work without ad measurement, switching Ad personalisation on in Settings also switches Ad measurement on, and switching Ad measurement off also switches Ad personalisation off. Signals MUST default to "denied" for every visitor and change only on the visitor's choice. The service runs in advanced consent mode: it is loaded on every measured page from the start with all signals "denied" (set before the service loads), sends only identifier-free pings while they stay denied, and switches to full measurement for the consented categories as soon as the visitor consents.
- **FR-008**: Giving consent MUST start measurement on the current page without a reload, including recording the current page view.
- **FR-009**: Every page footer MUST contain, in its bottom legal line after the domain and licence and next to the "Privacy" link, a "Cookie settings" / "Nastavení cookies" control that reopens the consent settings; changing or withdrawing consent MUST take effect immediately, and withdrawing MUST remove the measurement identifiers the site set for its own domain.

**Measurement**

- **FR-010**: With analytics consent, the site MUST record page views for every page built from the shared layout, including the page language.
- **FR-011**: The English home page MUST NOT record a page view when it is about to redirect the visitor to another language (spec 004 routing); only the page the visitor ends up on is recorded.
- **FR-012**: With analytics consent, the site MUST record one event per click on: the installer download, the portable ZIP download, and the winget command copy. Each event MUST carry the file or method, the program version and the place on the page the click came from. These three MUST be the site's designated key (conversion) events.
- **FR-012a**: With analytics consent, the site MUST also record informational events that are NOT key events: a click on a link to the GitHub project (source repository, issues, all releases), with the link kind and placement; opening the gallery image viewer, with the picture's scene; and expanding a version's screenshots on the release history page, with the version. Language and theme switches MUST NOT be recorded as events.
- **FR-013**: Recording an event MUST NOT delay, block or alter the download or the copy action; if the service is unreachable, the action works exactly as without consent.
- **FR-014**: Language routing MUST keep the query string (including ad-click identifiers and campaign parameters) and the fragment when it redirects (already true per spec 004; this feature MUST keep it true and cover it by an automated check).
- **FR-015**: Measurement MUST run only on the production domain; on preview addresses, locally and in automated tests, the measurement service MUST NOT be loaded and nothing MUST be sent anywhere, even with consent (the banner and the consent choice still work there, so they can be tested). There is one measurement ID only; events are verified on production with the service's debug view after deployment, and the event wiring by automated tests that run without network.
- **FR-016**: Measurement MUST NOT collect anything that identifies the visitor beyond what the service collects by itself (no names, e-mails, or other personal data sent by the site); the service's cross-device "signals" feature MUST NOT be relied upon.

**Privacy policy**

- **FR-017**: The site MUST have a privacy policy page in English and Czech, at `/privacy/` and `/cs/privacy/` (the same address pattern as the release history, so the language switcher keeps the visitor on the policy), with the link label "Privacy" / "Ochrana soukromí", linked from the bottom legal line of every page footer, from the banner, and listed in the sitemap with language alternates like the other pages.
- **FR-018**: *(Pings, ads and remarketing parts superseded by spec 014.)* The policy MUST state: the controller and contact - the author's name and the e-mail already published on the site, taken from the same site configuration as the footer so they cannot diverge, no postal address; what is processed and why, per consent category; which services receive data and that the data may be transferred outside the EU (with the safeguard relied on); a list of every cookie and browser-storage item the site sets or allows, with purpose, provider and lifetime - including the theme, language and consent-choice items; the legal basis (consent for measurement and ads, necessity for the rest); that, without consent, the service still receives anonymous cookieless pings (page address, time, browser type, consent state - no identifier) used for aggregate modelling, and on what basis; retention (14 months for visitor-level data in the analytics service, the consent choice 12 months); the visitor's rights including complaint to the Czech data protection authority (ÚOOÚ); how to withdraw consent; and the date of the last update.
- **FR-019**: The policy's list of cookies MUST stay consistent with what the site actually sets; an automated check MUST fail when a storage item used by the site's own scripts is missing from the policy.

**Configuration and quality**

- **FR-020**: The measurement ID and the consent version MUST be set in one place in the site's configuration; with no ID set, the built site MUST contain no banner, no "Cookie settings" control and no measurement code (FR-012 of spec 001 then holds fully).
- **FR-021**: The amendment to spec 001 FR-012 MUST be recorded in spec 001, pointing to this spec. The empty placeholder folder `specs/008-privacy-policy/` MUST be removed, since this spec supersedes it.
- **FR-022**: All banner, settings and policy texts MUST exist in both languages in the existing translation catalogs; the language-completeness checks MUST cover them.
- **FR-023**: Automated checks MUST verify: no measurement code is reachable without consent, the banner and footer control exist on every layout page when an ID is configured and on none when it is not, the policy is in the sitemap, and the routing keeps query parameters.
- **FR-024**: *(Superseded by [spec 014](../014-analytics-basic-consent/spec.md), 2026-12-11.)* The measurement service's script MUST load without delaying the page's first display or the language routing (loaded asynchronously, after the routing decision), and the site's own added code MUST remain small (see SC-006).

### Key Entities

- **Consent choice**: the visitor's decision per category (analytics, ad measurement, ad personalisation), the date it was made and the consent version it was made under; stored only in the visitor's browser for this site.
- **Consent version**: a number in the site configuration; raising it invalidates all stored choices.
- **Measurement configuration**: the measurement ID, the production domain on which measurement may run, and the consent version.
- **Interest event**: an informational, non-conversion action - GitHub link click (kind, placement), image viewer opened (scene), version screenshots expanded (version) - with the page language.
- **Download event**: an action the author counts as a conversion - installer download, portable download, or winget copy - with file/method, program version, page language and placement (download section, release history, …).
- **Privacy policy**: one page per language, with its storage inventory and last-updated date.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a fresh browser, 0 measurement identifiers are stored and 100% of requests to the measurement or advertising service carry the "denied" consent state and no identifier, both before a choice and after Reject all, on every layout page in both languages.
- **SC-002**: Refusing takes exactly 1 click from the banner - the same as accepting - and changing a previous choice takes at most 2 clicks from any page.
- **SC-003**: After consent, 100% of clicks on the three download actions in a test session appear as events in the service's real-time view with correct file/method, version and language, and a Czech-routed visitor produces exactly 1 page view.
- **SC-004**: A landing address with campaign parameters keeps 100% of them through language routing, and the test visit is attributed to that campaign in the service.
- **SC-005**: The banner and policy pass keyboard-only and screen-reader checks on desktop and a 360 px wide phone, in both themes, and cause no visible layout shift.
- **SC-006**: The site's own added code (banner, settings, consent logic, events) adds no more than 10 KB to the transferred page weight; the measurement service's script loads asynchronously, so the time until the page content is displayed is not measurably worse than today.
- **SC-007**: Every storage item the site sets is listed in the privacy policy in both languages (automated check passes), and the policy is reachable in 1 click from every page.
- **SC-008**: A build without a measurement ID is identical in behaviour to today's site: no banner, no footer control, no measurement code.

## Assumptions

- **Service and account**: Google Analytics 4 is the measurement service; the author creates the property and its web data stream for `https://tandemcommander.org` and provides the measurement ID (`G-…`). Ad conversions are obtained by linking the property with the author's Google Ads account and importing the key events, so no separate advertising tag is needed on the site. Account setup, linking and conversion import are done by the author in their accounts and are outside this feature.
- **Recommended account settings** (done by the author, mentioned in the quickstart, not enforced by the site): Google signals off; data retention 14 months (confirmed in clarify; 2 months is too short for evaluating campaigns); data sharing settings reviewed.
- **Remember period** (confirmed in clarify): a choice is remembered for 12 months, then the visitor is asked again, in line with Czech regulator guidance that consent should be renewed periodically.
- **Controller** (confirmed in clarify): the controller named in the policy is the author as a natural person, contacted by the e-mail already published on the site; no postal address is published (the PAD file's address fields are empty too).
- **Transfer safeguard**: transfers to the USA rely on the service provider's certification under the EU-US Data Privacy Framework, as stated in the provider's terms.
- **Own banner** (confirmed in clarify): the banner is built into the site rather than bought as a third-party consent platform; a certified consent platform is required by Google only of sites that *show* ads, not of advertisers, and a third-party platform would add another external dependency (contrary to the rest of spec 001 FR-012).
- **Privacy signals** (confirmed in clarify): Global Privacy Control is honoured as a refusal; Do Not Track is ignored, because it is obsolete and sent by default by some browsers, so it does not express a deliberate choice.
- **Download clicks as conversions**: since the files are served by GitHub, a click on the button is the closest measurable proxy for a download; finished downloads and installs are not measurable by the site.
- **404 page and generated files** (confirmed in clarify) stay unmeasured and without the banner; broken links are watched through Search Console and the hosting platform's metrics.
- **Search Console** (confirmed in clarify): out of scope for the site's code; the author verifies the domain through a DNS record at the hosting platform, and the quickstart lists the steps (including submitting the sitemap).
- **Server-side metrics** of the hosting platform stay enabled as they are; they do not depend on consent and are not part of this feature.
- **Spec 008** (empty placeholder "privacy-policy", never committed) is superseded by this spec; its empty folder is deleted as part of this feature and the number 008 stays skipped.
- **No new consent for existing storage**: the theme and language items keep working without consent, as strictly necessary for a function the visitor asked for.
