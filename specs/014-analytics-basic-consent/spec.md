# Feature Specification: Analytics Only, Basic Consent Mode (no ads, no remarketing)

**Feature Branch**: `014-analytics-basic-consent` (not created yet)

**Created**: 2026-12-11

**Status**: Draft

**Input**: User description: "Potrebuji upravit integraci Google Analytics - zatim web pouze meri a nepouzivaji se reklamy, chci tedy pouze jednu polozku tj zakladni mereni, reklamy, ani remarketing zatim neni potreba a ten odstranime. Zaroven upravime vlozeni google analytics tak, aby to byl ten basic rezim - tj. ten nejvice bezpecny pro uzivatele" - i.e. for now the site only measures and runs no ads, so the consent should offer just one purpose, basic measurement; ad measurement and remarketing are not needed yet and are removed. At the same time the way Google Analytics is embedded changes to the basic mode - the one that is safest for the visitor.

## Context

- **What is live today (spec 013, implemented 2026-12-09/10).** The consent bar offers three purposes chosen separately - Analytics, Ad measurement, Ad personalisation (remarketing) - behind Accept all / Reject all / Settings. Google's tag runs in *advanced* consent mode: it is loaded on every page from the start, and before consent or after refusal it still sends Google anonymous, cookieless pings (page, time, browser type, consent state). The privacy policy describes all three purposes, the pings (under "Without your consent", on legitimate interest), Google Ads as a recipient, the Google Ads cookies and the remarketing cookies on Google's domains.
- **The author's decision (2026-12-11).** The site measures visits and downloads only; no ads are run now. Ad measurement and remarketing are removed, and the measurement switches to *basic* consent mode - the safest for the visitor: until the visitor consents, and after they refuse, the site does not load Google's tag at all and nothing whatsoever is sent to Google.
- **Price of basic mode.** Visitors who do not consent are not counted at all - no pings, no modelled estimates. The statistics cover only consenting visitors; the hosting platform's cookieless server metrics stay as the consent-independent total (unchanged, outside this feature).
- **This amends spec 013.** Superseded there: FR-001 (pings allowed before consent), FR-003 and FR-004b in part (three buttons, the settings panel), FR-004 (three categories), FR-007 (signal mapping and advanced mode), FR-024 (tag loaded on every page), the parts of FR-018 on pings, ads and remarketing, the Clarifications on advanced mode and on three categories, and the quickstart's Google Ads section. The consent version moves from 1 to 2. Everything else of spec 013 stays in force: the events and key events, the 12-month remember period, Global Privacy Control as refusal, production hosts only, no page view on a page being redirected to another language, the 404 page untouched, no banner without a measurement ID, the policy addresses and footer links, the own banner in the site's style (slim inverse bar of 2026-12-10), accessibility and no layout shift.

## Clarifications

### Session 2026-12-11

- Q: Which controls should the cookie bar have now that only one purpose (Analytics) is left? → A: Two equally prominent buttons, **Accept** / **Reject** ("Přijmout" / "Odmítnout"); no Settings button and no separate settings panel. The footer "Cookie settings" (and the button on the privacy page) reopens the same bar with one added sentence stating the current choice (e.g. "Measurement is currently allowed.") and both buttons again.
- Q: What happens to visitors who made a choice under the earlier three-purpose version? → A: The consent version is raised (1 → 2); every earlier choice becomes invalid, those visitors see the bar again, and Google's tag is not loaded for them until they accept under the new version. Nothing of the earlier choice is carried over.
- Q: Should the site delete the Google Ads cookies (`_gcl_*`) that the earlier version may have left on the site's domain? → A: No - they are left to expire on their own (at most 90 days after they were set); the site does not delete them, does not renew them and sets no new ones.
- Q: What should the author change on Google's side? → A: Only two settings: turn off ads personalisation for the analytics property and keep Google signals off. A link between the property and Google Ads, if it exists, is kept for future advertising (nothing is imported or sent through it, because the site refuses ad user data); remarketing audiences are not part of the steps.
- Q: What exactly do the bar's two sentences say? → A: EN: "With your consent, Google Analytics counts visits and downloads on this site. Nothing is sent to Google without it; change your choice any time at the bottom of the page." CS: "S vaším souhlasem počítá Google Analytics návštěvy a stažení na tomto webu. Bez souhlasu se Googlu nic neposílá; volbu změníte kdykoli dole na stránce." The privacy link follows them, as today.
- Q: How long should Google Analytics keep browser-linked data - 14 months as today, or 2 months? → A: 14 months, unchanged (detailed explorations with year-on-year comparison stay possible); the privacy policy keeps stating 14 months.
- Q: Should Google Analytics keep collecting granular location (city) and granular device data (device model, browser minor version, operating-system version, screen resolution)? → A: Yes, left on in all regions, unchanged - the Windows version of consenting visitors is useful for a Windows program; the quickstart only names where the setting is.
- Q: Are the advertising parts (ad measurement, remarketing, their texts and code) removed completely, or kept switched off behind a configuration switch? → A: Removed completely; if the author advertises later, a new spec adds them back (spec 013 and the git history show how they worked), with a new consent version.
- Q: Should the privacy policy say explicitly that the site uses no advertising cookies and no remarketing? → A: No - advertising simply disappears from the policy; no "no ads" sentence is added.

## Open Questions *(for the mandatory /speckit-clarify phase)*

By the author's standing instruction (2026-12-09), every open decision was left for the clarify phase, with no limit on the number of questions. All 9 were answered in the clarify session of 2026-12-11; the answers are recorded under Clarifications and applied to the requirements.

- **Q1 - Banner controls with a single purpose** (FR-003, FR-004): *Resolved 2026-12-11 - Accept / Reject only; "Cookie settings" reopens the same bar with the current state (see Clarifications).*
- **Q2 - Choices made under the three-purpose version** (FR-008, SC-006): *Resolved 2026-12-11 - consent version raised, everyone asked again (see Clarifications).*
- **Q3 - Advertising cookies left from the earlier version** (FR-009): *Resolved 2026-12-11 - left to expire, not deleted (see Clarifications).*
- **Q4 - Google-side advertising settings** (FR-020): *Resolved 2026-12-11 - ads personalisation off, Google signals off; an existing Google Ads link is kept (see Clarifications).*
- **Q5 - Banner wording** (FR-003): *Resolved 2026-12-11 - the proposed EN and CS sentences (see Clarifications).*
- **Q6 - Data retention in Google Analytics** (FR-015): *Resolved 2026-12-11 - 14 months, unchanged (see Clarifications).*
- **Q7 - Granular location and device data** (FR-020): *Resolved 2026-12-11 - left on, unchanged (see Clarifications).*
- **Q8 - Future advertising** (scope, Assumptions): *Resolved 2026-12-11 - removed completely (see Clarifications).*
- **Q9 - Saying "no ads" in the privacy policy** (FR-015): *Resolved 2026-12-11 - no such sentence; ads just disappear from the policy (see Clarifications).*

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A visitor who does not consent sends nothing to Google (Priority: P1)

A visitor opens any page for the first time. The consent bar asks about one thing only - whether Google Analytics may count their visits and downloads. Until they answer, if they ignore the bar, if they refuse, or if their browser sends Global Privacy Control, the site does not load Google's tag at all: no Google script, no request to any Google address, no cookie. The page, the downloads and every other feature work as usual.

**Why this priority**: This is the core of the change and the reason for it - the safest possible default for the visitor; it applies to every visitor.

**Independent Test**: In a fresh browser profile with network inspection, open each layout page in both languages: no request to any Google address and no cookie appear; choose Reject, browse and reload - still none; repeat with Global Privacy Control on - no bar is shown and still none.

**Acceptance Scenarios**:

1. **Given** a first visit to any layout page, **When** the page loads, **Then** the bar is shown in the page's language, no Google script is loaded, no request is made to any Google address, and no cookie is set.
2. **Given** the bar is shown, **When** the visitor chooses Reject, **Then** the bar closes, the choice is remembered, and on this and every later page nothing is loaded from or sent to Google.
3. **Given** the bar is shown, **When** the visitor ignores it and keeps browsing, **Then** nothing is loaded from or sent to Google on any page, and the bar keeps being offered until a choice is made.
4. **Given** a first visit from a browser with Global Privacy Control, **When** the page loads, **Then** no bar is shown and nothing is loaded from or sent to Google; "Cookie settings" in the footer still lets the visitor opt in.
5. **Given** no consent, **When** the visitor clicks a download, the winget copy button, a GitHub link or a gallery picture, **Then** the action works exactly as before and nothing is sent anywhere.

---

### User Story 2 - One clear choice, and measurement only after it (Priority: P1)

The bar names only Google Analytics and its purpose (counting visits and downloads), links to the privacy policy and offers two buttons of equal weight, Accept and Reject. When the visitor accepts, measurement starts on the current page without a reload - the current page view is recorded - and on later pages the page views and the same events as today (the three download actions as key events; GitHub links, gallery, release screenshots as informational events) are recorded. Even with consent, Google is told that advertising storage, ad user data and ad personalisation are refused, so nothing is collected for advertising.

**Why this priority**: The author still needs visits and downloads counted; the single purpose must be clear enough for an informed choice.

**Independent Test**: On the production site with the service's debug view, accept in a fresh browser: one page view arrives, then one event per download action and per informational action; no advertising cookie is set and no request goes to Google's advertising addresses.

**Acceptance Scenarios**:

1. **Given** the bar is shown, **Then** it mentions no advertising, ad measurement or remarketing, and its choices have equal visual weight; refusing takes no more clicks than accepting.
2. **Given** the bar is shown, **When** the visitor accepts, **Then** the bar closes, Google's tag loads and the current page view is recorded without a reload.
3. **Given** consent was given, **When** the visitor clicks the installer, portable ZIP or winget copy, **Then** one key event with file or method, version, language and placement is recorded, and the action is not delayed.
4. **Given** consent was given, **Then** no advertising cookie is set on the site's domain, no request goes to Google's advertising services, and the visit is not used for ad personalisation.
5. **Given** consent was given on the Czech page, **When** the visitor opens the English page or the release history, **Then** the bar is not shown and measurement continues.

---

### User Story 3 - Changing one's mind stops everything at once (Priority: P2)

From "Cookie settings" in the footer (and on the privacy page) the visitor reopens the bar, which now also says what their current choice is, and can accept or reject analytics at any time. Switching it off stops all sending on the current page immediately, deletes the analytics cookies the site's measurement set on its domain, and from the next page on Google's tag is not loaded any more.

**Why this priority**: Withdrawal must be as easy as consent and complete; it builds on Stories 1-2.

**Independent Test**: Accept, browse, then withdraw through "Cookie settings": the analytics cookies are gone, further clicks on that page send nothing, and the next page loads nothing from Google.

**Acceptance Scenarios**:

1. **Given** consent was given, **When** the visitor opens "Cookie settings", **Then** the bar states that measurement is currently allowed and offers Accept and Reject.
2. **Given** consent was given, **When** the visitor chooses Reject in the reopened bar, **Then** no further request leaves the current page for Google, the analytics cookies on the site's domain are deleted, and the new choice is remembered.
3. **Given** consent was withdrawn, **When** the visitor opens another page, **Then** Google's tag is not loaded.
4. **Given** consent was refused (or GPC applied), **When** the visitor opens "Cookie settings", **Then** the bar states that measurement is currently not allowed; **When** they choose Accept, **Then** measurement starts on that page, as in Story 2.
5. **Given** the bar was reopened from "Cookie settings", **When** the visitor presses Escape, **Then** the bar closes without changing the choice and focus returns to the control that opened it.

---

### User Story 4 - The privacy policy matches the new reality (Priority: P2)

The privacy policy in both languages describes one purpose - analytics with Google Analytics - and says that without consent nothing is sent to Google. Everything about ad measurement, remarketing, Google Ads, the anonymous pings and their legal basis disappears, and the storage table lists only the necessary items and the Google Analytics cookies.

**Why this priority**: The consent is valid only if the information is accurate; the policy must change in the same release as the behaviour.

**Independent Test**: Read the policy in both languages: no mention of ad measurement, remarketing, Google Ads or pings; the table matches what the site sets (automated inventory check passes); the last-updated date is the date of this change.

**Acceptance Scenarios**:

1. **Given** the policy page, **Then** it lists Analytics as the only purpose that needs consent, states that without consent nothing is sent to Google, and names Google as the only recipient of measurement data.
2. **Given** the storage table, **Then** it contains the theme, language and consent-choice items and the Google Analytics cookies, and nothing for advertising.
3. **Given** the legal basis section, **Then** it names consent for analytics and necessity for the necessary items, and no legitimate interest.

---

### User Story 5 - Visitors who chose under the old version are handled cleanly (Priority: P3)

A visitor who made a choice under the three-purpose version comes back. They are asked again (the consent version is raised). Advertising cookies the old version may have left on the site's domain are not touched; nothing renews them and they expire on their own within 90 days.

**Why this priority**: Affects only returning visitors and only once, but keeps the consent record and the visitor's browser consistent with the new policy.

**Independent Test**: Store a choice in the earlier format (all purposes accepted) and the earlier advertising cookies, load a page: the bar is shown, Google's tag is not loaded until the visitor accepts again, and after accepting the advertising cookies are neither renewed nor joined by new ones.

**Acceptance Scenarios**:

1. **Given** a stored choice from the earlier version, **When** a page loads, **Then** the bar is shown and nothing is loaded from Google until a new choice is made.
2. **Given** advertising cookies from the earlier version on the site's domain, **When** the visitor accepts analytics, **Then** those cookies are not renewed or extended and no new advertising cookie is set; they disappear when they expire.

---

### Edge Cases

- **Browser storage unavailable**: the choice applies to the current page only; on the next page the visitor is asked again and nothing is loaded from Google until they accept.
- **Scripts disabled**: no bar, nothing loaded, the site works as today.
- **Google's tag blocked** (ad blocker, network filter) after consent: the site, the downloads and the bar work; no errors are visible.
- **Consent withdrawn on a page where the tag is already loaded**: the tag stays in memory until the page is left, but sends nothing more (US3).
- **Accepting on a page that is being redirected to another language**: does not happen - the bar is not shown on such a page; only the page the visitor ends up on loads the tag and records a page view.
- **Ad-click or campaign parameters in the landing address**: still preserved through language routing (spec 004); for consenting visitors Google Analytics reports the campaign source from them; no advertising cookie is set.
- **No measurement ID configured**: as today - no bar, no "Cookie settings", nothing loaded.
- **Preview addresses and local runs**: the bar and the choice work, Google's tag is never loaded (unchanged from spec 013).
- **The 404 page and generated non-page files**: unchanged - no bar, nothing loaded.
- **Leftover advertising cookies from the earlier version**: up to 90 days after the earlier version was replaced, a visitor may still carry them; the site does not touch them and does not use them, and the privacy policy's storage table does not list them, because the site no longer sets or allows them.
- **Narrow phones, both themes**: the bar with fewer controls still fits the 013 layout rules (inverse surface, buttons never wrap, no layout shift).

## Requirements *(mandatory)*

### Functional Requirements

**Consent**

- **FR-001**: Before the visitor consents to analytics - with no choice yet, while the bar is ignored, after refusal, after withdrawal (from the next page on), with Global Privacy Control and no explicit opt-in, and when storage is unavailable and no choice was made on the page - the site MUST NOT load Google's tag nor make any request to Google or any other measurement or advertising service, and MUST NOT set any measurement cookie (basic consent mode; supersedes spec 013 FR-001 and FR-024).
- **FR-002**: The consent MUST cover exactly one purpose, **Analytics** - counting visits and downloads with Google Analytics. The Ad measurement and Ad personalisation (remarketing) purposes MUST be removed from the bar, the stored choice and the privacy policy (supersedes spec 013 FR-004 and FR-007).
- **FR-003**: The bar MUST state the one purpose and the service in these two sentences (Clarifications 2026-12-11) - EN: "With your consent, Google Analytics counts visits and downloads on this site. Nothing is sent to Google without it; change your choice any time at the bottom of the page." CS: "S vaším souhlasem počítá Google Analytics návštěvy a stažení na tomto webu. Bez souhlasu se Googlu nic neposílá; volbu změníte kdykoli dole na stránce." - followed by the link to the privacy policy; it MUST offer exactly two buttons of equal visual prominence, size and width, **Accept** and **Reject** ("Přijmout" / "Odmítnout"); there is no Settings button and no separate settings panel (Clarifications 2026-12-11). Refusing MUST take the same single click as accepting. It MUST NOT mention advertising or remarketing. Its look, placement, accessibility and no-layout-shift rules stay as in spec 013 (FR-004a, FR-004b, FR-005), with two buttons instead of three.
- **FR-004**: "Cookie settings" in the footer and the button on the privacy page MUST reopen the same bar, with one added sentence stating the current choice (allowed / not allowed - GPC or no choice counts as not allowed) and the same two buttons; the choice made there MUST take effect immediately. When reopened this way, focus moves into the bar, and Escape closes it without a change and returns focus to the control that opened it (as in spec 013).
- **FR-005**: When analytics consent is given, Google's tag MUST be loaded with advertising storage, ad user data and ad personalisation refused, cross-device signals off and ad personalisation signals off, so that no advertising cookie is set and no data is used for advertising regardless of the property's settings.
- **FR-006**: Giving consent MUST start measurement on the current page without a reload, including the current page view; on later pages with a valid consent, the tag MUST load after the language-routing decision without delaying the page's first display.
- **FR-007**: Withdrawing consent MUST stop all sending from the current page immediately, delete the analytics cookies the site's measurement set for its own domain, and the tag MUST NOT be loaded on later pages.
- **FR-008**: The choice MUST be remembered for 12 months across pages and both languages, with its date and consent version (unchanged). The consent version MUST be raised from 1 to 2, so that every choice stored under the three-purpose version is invalid: those visitors see the bar again and the tag is not loaded for them until they accept anew; nothing of the earlier choice is carried over (Clarifications 2026-12-11).
- **FR-009**: Advertising cookies that the earlier version may have left on the site's domain are left to expire on their own (at most 90 days); the site MUST NOT delete, read, renew or extend them, and MUST NOT set new ones (Clarifications 2026-12-11).
- **FR-010**: Global Privacy Control MUST still count as refusal without showing the bar, an explicit later opt-in in "Cookie settings" taking precedence; Do Not Track MUST still be ignored (unchanged from spec 013 FR-002a).

**Measurement**

- **FR-011**: With consent, page views and events MUST be recorded exactly as specified in spec 013 (FR-010 to FR-013, FR-012a): the three download actions as key events, the informational events, no event for language or theme switches, no page view on a page being redirected, never delaying or blocking an action. Without consent, no page view or event MUST leave the browser.
- **FR-012**: Language routing MUST keep the query string and fragment (spec 004, spec 013 FR-014; still covered by an automated check), so that campaign sources are reported for consenting visitors.
- **FR-013**: Measurement MUST still run only on the production hosts (spec 013 FR-015) and MUST NOT send any personal data from the site (spec 013 FR-016).

**Privacy policy**

- **FR-014**: The policy in both languages MUST describe only the Analytics purpose; it MUST state that without consent the site loads nothing from Google and sends Google nothing; it MUST name Google (Google Ireland Limited, with possible processing in the USA under the EU-US Data Privacy Framework) as the only recipient of measurement data.
- **FR-015**: The policy MUST NOT contain the "Without your consent" (anonymous pings) section, the ad measurement and remarketing purposes, Google Ads, the note and link about Google's ad settings, the legitimate-interest basis, or any advertising row in the storage table; no sentence about the absence of ads is added - advertising simply disappears from the policy (Clarifications 2026-12-11). Retention MUST stay stated as 14 months for browser-linked data in Google Analytics (unchanged, Clarifications 2026-12-11) and 12 months for the choice. The last-updated date MUST be the date this change is published.
- **FR-016**: The storage inventory MUST list exactly what the site sets or allows: the theme, language and consent-choice items and the Google Analytics cookies; the automated inventory check (spec 013 FR-019) MUST keep passing and MUST fail if an advertising item remains listed or used.

**Configuration, texts and quality**

- **FR-017**: All bar and policy texts (including the current-state sentence) MUST exist in both languages; texts of the removed purposes and of the settings panel MUST be removed from the translation catalogs; the language-completeness checks MUST pass.
- **FR-018**: Automated checks MUST verify that: no built page references Google's tag in a way that loads it without a valid analytics consent; the tag is loaded with a valid consent and not with a refused, missing, expired or earlier-version choice or with GPC; the advertising signals are refused when the tag loads; the bar offers only Accept and Reject for the Analytics purpose in both languages, and "Cookie settings" reopens it with the current state; withdrawal deletes the analytics cookies; the policy contains no advertising sections.
- **FR-019**: No code, text, configuration or test for ad measurement or remarketing MUST remain in the site; nothing is kept dormant behind a switch (Clarifications 2026-12-11). The only advertising-related behaviour left is FR-005 (the advertising signals refused when the tag loads).
- **FR-020**: The author-side setup MUST be described in the feature's quickstart (outside the site's code): turning off ads personalisation for the analytics property and checking that Google signals stay off, while an existing Google Ads link is kept for future advertising and no conversions are imported through it (Clarifications 2026-12-11); a check that data retention stays at 14 months; where the granular location and device data setting is (left on, Clarifications 2026-12-11); and how to verify on production that nothing reaches Google before consent.
- **FR-021**: Spec 013 MUST record the amendment, pointing to this spec, as spec 013 did for spec 001; spec 013's quickstart section on Google Ads MUST be marked as superseded.
- **FR-022**: The site's own consent and measurement code MUST NOT grow in transferred size compared with today.

### Key Entities

- **Consent choice**: whether the visitor allows analytics (yes / no), the date of the choice and the consent version; stored only in the visitor's browser for this site; 12 months.
- **Consent version**: a number in the site configuration; raised by this feature from 1 to 2, invalidating the three-purpose choices.
- **Measurement configuration**: the measurement ID (unchanged), the production hosts, the consent version and the remember period.
- **Storage inventory**: the list of browser storage items and cookies shown in the privacy policy; after this feature, the necessary items and the Google Analytics cookies only.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a fresh browser, on every layout page in both languages, 0 requests reach any Google address and 0 cookies are set - before a choice, after Reject, while the bar is ignored, and with Global Privacy Control.
- **SC-002**: Refusing takes exactly 1 click from the bar - the same as accepting - and changing a previous choice takes at most 2 clicks from any page.
- **SC-003**: After Accept, 100% of the test session's page views and clicks on the three download actions appear in the service's real-time view with the correct details, and 0 advertising cookies are set and 0 requests go to Google's advertising services.
- **SC-004**: After withdrawal, 0 further requests leave that page for Google, 0 analytics cookies of the site remain, and the next page loads nothing from Google.
- **SC-005**: The bar and the privacy policy contain 0 mentions of ad measurement, remarketing or Google Ads in both languages, and the inventory check passes.
- **SC-006**: 100% of visitors with a choice stored under the earlier version see the bar again on their next visit and have nothing loaded from Google until they accept, and no earlier advertising cookie is renewed during that visit.
- **SC-007**: A page opened without consent transfers no third-party bytes at all, and the site's own consent and measurement code is not larger than today.

## Assumptions

- **Fewer counted visitors is accepted**: basic mode counts only consenting visitors and gives no modelled estimates; the hosting platform's server metrics remain the cookieless total (author's decision 2026-12-11).
- **Same property and ID**: the Google Analytics property and its measurement ID `G-9BR9PWC6ZB` stay; the key events stay designated in the property but are not imported into any advertising platform. A link to Google Ads, if the author has created one, stays in place for future advertising; with the site refusing ad user data and the property's ads personalisation off, no visitor data flows to it.
- **Ads later** (confirmed in clarify): if the author starts advertising, a new spec adds the advertising purposes back, with a new consent version so visitors are asked again; spec 013 and the git history show the earlier design.
- **Unchanged from spec 013**: the bar's visual design (inverse slim bar, 2026-12-10), its placement and accessibility, the 12-month remember period, GPC as refusal and DNT ignored, production hosts only, the 404 page, the policy addresses and footer links, no third-party consent platform, the events and their parameters.
- **Author-side work** (FR-020): changes in Google Analytics and Google Ads are done by the author following the quickstart; the site cannot enforce them, which is why FR-005 refuses the advertising signals on the site's side as well.
- **Release**: the change is published with a normal deployment by the author; no program release is involved.
