# Research: Analytics Only, Basic Consent Mode

**Feature**: 014-analytics-basic-consent | **Date**: 2026-12-11 | **Spec**: [spec.md](spec.md)

This builds on spec 013's research. Its R3 (code layout), R4 (production hosts only), R5 (no page view while redirecting), R6 (GPC / DNT), R8 (page language, cookie lifetime), R9 (events), R11 (storage inventory) and R14 (build tests) stay valid unless changed below.

---

## R1. Basic consent mode: when the tag is loaded

- **Decision**: The head bootstrap loads Google's tag (`gtag.js`) **only** when all of these hold:
  - the host is allowed;
  - the page is not being redirected;
  - there is a valid stored choice with `analytics: true` under consent version 2.

  In every other case it creates no `dataLayer`, no `gtag` and no script element. GPC needs no extra code: it matters only without a stored choice, and then nothing loads anyway. An explicit later Accept is a stored choice, which wins as before.
- **Rationale**: In basic mode, Google's guidance is to block the tag until consent; then no cookieless pings exist. That is the author's goal (FR-001).
- **Alternatives considered**: keeping the tag with every signal denied (advanced mode, the 013 behaviour, now rejected by the author). Loading the tag but blocking network requests (not possible from a page).

## R2. One loader shared by the head bootstrap and `consent.js`

- **Decision**: The head bootstrap defines `window.tcMeasure.load()` when the host and redirect checks pass, whatever the consent. On a valid granted choice it calls `load()` itself. `consent.js` calls `window.tcMeasure.load()` when the visitor accepts. Off the allowed hosts `window.tcMeasure` does not exist, so Accept does nothing beyond storing the choice (the same as 013 on localhost). `load()` is idempotent: a second call only clears the opt-out flag (R4).
- **`load()` does, in order**:
  1. `dataLayer` / `gtag`;
  2. `gtag('consent','default', { analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' })` (R3);
  3. `gtag('set','ads_data_redaction', true)`;
  4. `gtag('js', new Date())` and `gtag('config', ID, { page_language, cookie_expires: 31536000, allow_google_signals: false, allow_ad_personalization_signals: false })`;
  5. append `<script async src="https://www.googletagmanager.com/gtag/js?id=ID">`.

  Step 4 makes the tag send the current page view as soon as it loads, so accepting records the current page without a reload (FR-006).
- **Rationale**: The host check, the redirect check and the tag configuration live in exactly one place. `consent.js` stays free of Google's URL and options.
- **Alternatives considered**: duplicating the load sequence in `consent.js` (two places to keep in sync). Reloading the page after Accept (spec requires no reload, and the visitor's scroll position would be lost).

## R3. Advertising stays off even with consent (FR-005)

- **Decision**: The ad signals are fixed at `denied` in the consent default and never updated. `allow_google_signals: false` and `allow_ad_personalization_signals: false` go in the config, and `ads_data_redaction: true` stays set. The tag then neither reads nor writes advertising cookies (`_gcl_*`) and sends no data for advertising. That holds whatever the property's settings, including an existing link to Google Ads (Clarifications Q4).
- **Verify on production**: after Accept, only requests to `www.googletagmanager.com` and the Analytics collection endpoint (`*.google-analytics.com` / `analytics.google.com`) appear. No `doubleclick.net`, `googleadservices.com` or `google.com/ccm` requests, and no new or renewed `_gcl_*` cookie (quickstart §C).

## R4. Withdrawal stops sending on the current page (FR-007)

- **Finding**: In basic mode, once the tag is loaded, `gtag('consent','update',{analytics_storage:'denied'})` alone would make it behave as in advanced mode: it keeps sending cookieless pings until the page is left.
- **Decision**: On a change to "no", `consent.js` does three things:
  1. sets Google's documented opt-out flag `window['ga-disable-<ID>'] = true`, so the tag sends nothing more for this ID;
  2. sends `gtag('consent','update',{analytics_storage:'denied'})`, so nothing more is written to cookies;
  3. deletes `_ga` and `_ga_*` for the host-only, host and `.domain` variants (013 R10).

  Its own `track()` also sends events only while the in-memory choice is "yes". On a later Accept on the same page, `load()` clears the flag and updates consent back to granted, and no second page view is sent.
- **Verify on production**: after Reject in the reopened bar, clicking a download sends no request to Google (quickstart §C).
- **Alternatives considered**: reloading the page (disruptive). Removing the script element (does not stop code already loaded).

## R5. The stored choice, version 2 (FR-008)

- **Decision**: `tc-consent` = `{"v": 2, "at": "YYYY-MM-DD", "analytics": true|false}`. It is valid when `v` equals `consentVersion` (now 2), `at` is a valid date less than 12 months ago, and `analytics` is a boolean. Every version-1 item (three purposes) is invalid because of `v`, so those visitors see the bar again (Clarifications Q2). The extra fields of a version-1 item are ignored, since it is never valid.
- **Rationale**: Raising the version is the existing, tested mechanism (013 FR-006/US5).

## R6. Leftover advertising cookies (FR-009)

- **Decision**: Nothing in the site reads, writes or deletes `_gcl_*`. The cookie cleanup in `consent.js` matches only `^_ga(_|$)`. A unit test asserts that `_gcl_*` names are never selected for removal. With `ad_storage` denied (R3), Google's tag does not renew them either.
- **Rationale**: Clarifications Q3 (left to expire, at most 90 days).

## R7. The bar: two buttons, reopened state

- **Decision**: One view only, with title, text, privacy link and two buttons `accept` / `reject` of one class, in a two-column grid of equal width. Hidden elements are added for the reopened state:
  - a status sentence (`consent.statusOn` / `consent.statusOff`), with exactly one of the two shown;
  - the icon Close button, as in the 013 settings view (visually hidden label).

  On first display neither appears; the bar looks like today's with one button fewer. When opened from "Cookie settings" (footer or privacy page), the status line and Close appear. Focus moves to the first button. Escape or Close hides the bar without a change and returns focus to the opener (013 behaviour). A plain Accept / Reject closes the bar and returns focus to the opener if there was one.
- **Status wording**:
  - EN "Measurement is currently allowed." / "Measurement is currently not allowed."
  - CS "Měření je teď povoleno." / "Měření teď není povoleno."

  GPC and "no choice" show the "not allowed" line.
- **Rationale**: Clarifications Q1 specifies "the same bar with a sentence on the current state and both buttons". The Close icon gives mouse and touch users the same no-change exit that Escape gives keyboard users (FR-004). It appears only when reopened, so the first-visit bar is still a plain two-way choice.
- **Removed**: the settings view, the switches, the Necessary row, Save, the sticky footer, `aria-expanded` / `aria-controls` of the old Settings button, and the 359 px rule (two buttons fit in one row at 320 px).

## R8. Privacy policy after the change (FR-014, FR-015)

- **Decision**:
  - **Section 3 "With your consent"**: one paragraph describing Analytics (the existing `privacy.analyticsText`), followed by a new `privacy.noConsentText`. EN: "Without your consent the site does not load Google's code at all and sends Google nothing." CS: "Bez vašeho souhlasu web kód Googlu vůbec nenačte a Googlu nic neposílá." The `<dl>` of three purposes and `consentIntro` are removed.
  - **Removed sections and texts**: the "Without your consent" (pings) section, the ads and personalisation texts, the storage note, the ad-settings link, and the legitimate-interest sentence of the legal basis.
  - **Recipients**: Google Ireland Limited, *the provider of Google Analytics* (Google Ads removed), and Google LLC under the EU-US Data Privacy Framework. The Google partner-sites link stays.
  - **Legal basis**: consent for Analytics, necessity for theme, language and choice.
  - **Change your choice**: "allow or refuse measurement; refusing deletes the Google Analytics cookies on this site".
  - **Retention**: unchanged (14 months / 12 months).
  - **Last updated**: `policyUpdated` set to the publication date. 2026-12-11 is set now; the author adjusts it if the deployment happens on another day.
- No "no ads" sentence is added (Clarifications Q9).

## R9. Translation catalogs

- **Removed `consent.*` keys**: `acceptAll`, `rejectAll`, `settings`, `settingsLegend`, `save`, `alwaysOn`, `necessary`, `necessaryText`, `analytics`, `analyticsText`, `ads`, `adsText`, `personalization`, `personalizationText`.
- **New `consent.*` keys**: `accept` ("Accept" / "Přijmout"), `reject` ("Reject" / "Odmítnout"), `statusOn`, `statusOff`. `title`, `privacyLink` and `close` stay; `text` gets the Clarifications Q5 wording.
- **Removed `privacy.*` keys**: `consentIntro`, `adsText`, `personalizationText`, `pingsTitle`, `pingsText`, `storageNote`, `adSettingsLink`, `kind.thirdParty`, `category.ads`, `category.personalization`, `storage.gclAu|gclAw|gclOther|googleAds`, `lifetime.days90|google`.
- **New and changed `privacy.*` keys**: new `privacy.noConsentText`; changed `recipientsText`, `basisText`, `changeText`.
- The privacy page's purpose heading uses a new `privacy.analyticsTitle` ("Analytics" / "Analytika"), because `consent.analytics` goes away.
- The build's parity check guards both catalogs. A test asserts that the catalogs contain no ad terms ("Google Ads", "remarketing", "personalis", "personaliz") (FR-017, SC-005).

## R10. Spec 013 and documentation (FR-021)

- **Decision**: spec 013 gets an "Amended by spec 014" note in its Context, and short superseded notes in three places:
  - its Clarifications on advanced mode and on three categories;
  - FR-001, FR-003 / FR-004 / FR-004b in part, FR-007, FR-018 in part and FR-024;
  - quickstart §D, and the headers of `contracts/consent-ui.md` and `contracts/measurement-events.md`.

  README "Analytics and consent" is updated: basic mode, one purpose, a link to 014's quickstart for the Google-side settings. The project memory note is updated after implementation.
