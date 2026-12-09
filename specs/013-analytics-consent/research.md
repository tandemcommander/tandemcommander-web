# Research: Visitor Analytics with Consent

**Feature**: 013-analytics-consent | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

Every decision below resolves an open point of the Technical Context in [plan.md](plan.md). Items marked **verify on production** cannot be settled from the repository and are checked in [quickstart.md](quickstart.md) after the first deployment.

---

## R1. How the measurement tag is wired (single Google tag, GA4 only)

- **Decision**: One Google tag (`gtag.js`) configured with the GA4 measurement ID only. Ad conversions come from **importing GA4 key events into Google Ads** through the GA4 ↔ Ads link; remarketing audiences come from GA4 audiences shared through the same link. No `AW-…` tag on the site.
- **Rationale**: One script, one ID, one place to configure (FR-020). Ads conversion import from GA4 is Google's supported path for advertisers without their own tag; the link also carries the consent signals.
- **Alternatives considered**: separate Google Ads tag with its own conversion labels (a second ID and per-event conversion labels to keep in sync - rejected for a one-person site); Google Tag Manager (another layer and an external container editable outside the repository - rejected, contrary to keeping the site's behaviour reviewable in git).

## R2. Advanced consent mode - the exact sequence

- **Decision**: An inline script in `<head>`, placed **after** the language-routing script, does, in this order:
  1. stops if measurement is not allowed here (no ID configured is handled at build time; wrong host or a pending language redirect at run time - see R4, R5);
  2. defines `dataLayer` / `gtag`;
  3. `gtag('consent', 'default', {...})` with all four signals (`analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`) taken from the stored valid choice, otherwise all `denied` (GPC → all `denied`, R6);
  4. `gtag('set', 'ads_data_redaction', true)` - when `ad_storage` is denied, ad-click identifiers are redacted from pings;
  5. `gtag('js', new Date())` and `gtag('config', ID, {...})` (R8);
  6. inserts `https://www.googletagmanager.com/gtag/js?id=ID` as an `async` script.
- Consent changes later go through `gtag('consent', 'update', {...})` from the banner script; Google's tag reacts without a reload, so the current page view is sent with full measurement as soon as analytics is granted (FR-008).
- **Rationale**: In advanced mode Google requires the default command to run before the tag loads; reading the stored choice synchronously in `<head>` means returning visitors start in their real state, with no "denied then granted" flicker and no `wait_for_update` delay.
- **`url_passthrough`: off.** It would append click identifiers to internal links when cookies are denied; the site's conversions happen on the landing page itself (the download buttons are on the home page), so passthrough adds URL noise (and interacts with the language switcher's link rewriting) for little gain.
- **Alternatives considered**: basic mode (rejected by the author, Clarifications Q2); loading the tag from the deferred site script (the default would then be set late and the first page view of returning visitors could be sent before their state is known).

## R3. Where the code lives and how it is tested

- **Decision**:
  - `src/_includes/scripts/analytics-head.js` - the head bootstrap (R2), **inlined** by `layout.njk` through a Nunjucks include, with a small JSON config object rendered before it. Plain ES5 like the other inline scripts; no build step.
  - `src/js/consent.js` - deferred, cache-busted through the existing `assetUrl` filter: the banner, settings, footer control, storing the choice, `consent update`, cookie removal and event tracking. Written so that its pure functions are exported when the file is `require`d in Node (`if (typeof module === 'object') module.exports = …`) and the DOM part runs only in a browser.
  - Both scripts are tested with `node --test` (the project's runner): the pure functions directly, the head bootstrap through `node:vm` with a stubbed `window` / `document` / `localStorage` / `navigator`.
- **Rationale**: Matches the repository's style (inline head scripts already exist for theme and routing; `main.js` is plain ES5 without bundling). Keeping the consent logic out of `main.js` keeps unrelated features apart and lets the whole consent feature disappear from pages when no ID is configured (FR-020).
- **Alternatives considered**: adding the banner to `main.js` (would ship to pages even without measurement and mixes concerns); a bundler / ES modules (none exists in the project, and the deferred classic script must work without module support in the same way as `main.js`).

## R4. Only the production domain is measured (FR-015)

- **Decision**: The head bootstrap loads the tag only when `location.hostname` is in an allow-list from the configuration (`tandemcommander.org`, `www.tandemcommander.org`). Preview addresses (`*.workers.dev` previews), `localhost` and the test harness never load the tag. The banner and the consent choice still work everywhere (they are part of `consent.js`), so they can be tested locally; `gtag` is simply absent and every tracking call is a no-op.
- **Rationale**: The allow-list is explicit and testable; a hostname check cannot be fooled by query parameters.
- **Alternatives considered**: build-time switch per environment (Workers Builds use the same build for previews and production - the built files are identical, so a run-time check is required).

## R5. No double page view for routed visitors (FR-011)

- **Finding**: The routing script on the English home page calls `location.replace(...)`; the current document **keeps parsing and running scripts** until the new navigation commits, so a measurement snippet placed after it would still send a page view for `/`.
- **Decision**: The routing script sets `window.tcRedirecting = true` immediately before `location.replace(...)`; the head bootstrap exits when that flag is set, and `consent.js` does not show the banner in that case either. The routing script continues to append `location.search + location.hash`, so `gclid` / `utm_*` survive (FR-014); a test asserts both.
- **Alternatives considered**: delaying the tag until `pageshow` (fragile, still racy).

## R6. Global Privacy Control and Do Not Track (FR-002a)

- **Decision**: `navigator.globalPrivacyControl === true` and no stored choice → treated as Reject all: banner not shown, all signals denied. A stored explicit choice (made in "Cookie settings") wins over the signal. `navigator.doNotTrack` is ignored.
- **Rationale**: Clarifications Q11. GPC is exposed as a boolean in Firefox, Brave and others; browsers without it simply report `undefined`.

## R7. Storing the choice, expiry, versions (FR-006)

- **Decision**: `localStorage` item `tc-consent`, JSON `{"v": <consentVersion>, "at": "<YYYY-MM-DD>", "analytics": bool, "ads": bool, "personalization": bool}`. Valid when `v` equals the configured consent version and `at` is less than 12 months ago; otherwise treated as absent (banner shown, defaults denied). Storage unavailable → the choice lives for the current page only (spec edge case). The item follows the existing `tc-theme` / `tc-lang` naming.
- **Rationale**: Same origin for both languages (`/` and `/cs/`), so one item covers both (FR-006). `localStorage` is not sent to the server and is not a cookie - but it is still listed in the privacy policy (FR-018).
- **Alternatives considered**: a first-party cookie (sent with every request for no reason).

## R8. Tag configuration and the page language

- **Decision**: `gtag('config', ID, { page_language: '<cs|en>', cookie_expires: 31536000, allow_google_signals: false })`.
  - `page_language` - event parameter on the page view and all site events; registered by the author as an event-scoped custom dimension "Page language" (quickstart). GA4's built-in "Language" is the *browser* language, not the page's.
  - `cookie_expires` 365 days - aligns the GA cookie lifetime with the 12-month consent period instead of the default 2 years; the policy states 1 year.
  - `allow_google_signals: false` - FR-016 (cross-device signals not relied upon). Remarketing through GA4 audiences linked to Google Ads does not require Google signals for web audiences; **verify on production** that the audience populates after the link (quickstart).
- **Alternatives considered**: relying on the account-level Google signals switch only (the code-level setting makes the decision reviewable in git; the author also turns it off in the admin).

## R9. Which events, how they are detected (FR-012, FR-012a)

- **Decision**: one delegated `click` + `auxclick` (middle button) listener on `document`, never calling `preventDefault`, classifying the clicked link **by its URL** with the values the build already knows (rendered into the consent config):

  | Link / control | Event | Key event | Parameters |
  |---|---|---|---|
  | `…/releases/download/v…/tandemcommander-<v>-x64-setup.exe` | `download_installer` | yes | `app_version`, `placement` |
  | `…/releases/download/v…/tandemcommander-<v>-x64-portable.zip` | `download_portable` | yes | `app_version`, `placement` |
  | winget copy button (`data-copy-target="winget-cmd"`), on successful click | `winget_copy` | yes | `app_version`, `placement` |
  | other links starting with the GitHub repository URL | `github_click` | no | `link_kind` (`repo` / `issues` / `releases` / `release_notes`), `placement` |
  | gallery / showcase picture link (`a[data-pswp-width]` inside the gallery or showcase) | `gallery_open` | no | `scene` |
  | `<details class="release-shots">` opened (`toggle` event) | `release_shots_open` | no | `version` |

  `placement` = the `id` of the nearest enclosing section (`download`, `top`, `new`, `gallery`, `project`, …), or `header` / `footer`. All events carry `page_language` from the config. Language and theme switches are not tracked.
- **Separate event names** for the three conversions so each can be imported into Google Ads as its own conversion (an event parameter cannot be selected in the import without extra GA admin rules).
- **Sending**: `gtag('event', …)` uses `navigator.sendBeacon` by default, so the hit survives when the click navigates away; the download itself starts immediately (FR-013).
- **Enhanced measurement**: the author turns **off** "Outbound clicks" and "File downloads" in the GA4 web stream (quickstart), because the site's own events cover them with better names and would otherwise be counted twice. Page views, scrolls stay on; "Page changes based on browser history events" off (PhotoSwipe changes the URL hash, which must not create page views).
- **Markup changes**: gallery and showcase items get `data-scene="<scene id>"` (their `id` carries a prefix in the showcase, so it is not reused); release-shots `<details>` get a `data-version` attribute.
- **Alternatives considered**: `data-track` attributes on every link (more template edits, easy to forget on new links); one generic `download` event with a `method` parameter (worse for Ads import).

## R10. Withdrawing consent removes identifiers (FR-009)

- **Decision**: on a change from granted to denied, `consent.js` calls `gtag('consent','update', …denied)` and deletes the site's own cookies: analytics → `_ga`, `_ga_*`; ad measurement → `_gcl_*` (e.g. `_gcl_au`, `_gcl_aw`). Each is expired for the paths `/` and for the domains: none (host-only), the host, and `.` + `site.domain` (GA writes to the top-level registrable domain by default).
- **Limits**: cookies Google sets on **its own domains** (e.g. `doubleclick.net` for remarketing) cannot be removed by the site; the policy says so and links Google's ad settings page.
- **Alternatives considered**: reload after withdrawal (not needed once cookies are removed and consent is denied).

## R11. Storage inventory and the policy (FR-018, FR-019)

- **Decision**: a single data file `src/_data/storage.js` lists every storage item (name or pattern, provider, category - necessary / analytics / ads / personalisation, lifetime, purpose key into the i18n catalogs). The privacy page renders its table from it; items of the measurement categories are shown only when a measurement ID is configured (FR-020). A test scans `src/js/**/*.js`, `src/_includes/**/*.{js,njk}` for `localStorage` keys and `document.cookie` names written by the site and fails when one is missing from the inventory.
- **Inventory at launch** (lifetimes **verify on production**, quickstart step): `tc-theme`, `tc-lang`, `tc-consent` (necessary, localStorage, until removed / 12 months); `_ga`, `_ga_<id>` (analytics, 1 year per R8); `_gcl_au`, `_gcl_aw` and other `_gcl_*` (ad measurement, 90 days); third-party cookies of Google on its own domains for ad personalisation (described as a group, lifetime per Google).
- **Alternatives considered**: hand-written table in the i18n text (drifts from reality - the very problem FR-019 guards against).

## R12. Privacy policy content and where the text lives

- **Decision**: page `src/pages/privacy.njk`, paginated over `languages` exactly like `releases.njk` (`/privacy/`, `/cs/privacy/`, `pagePath: "privacy/"`, `metaKey: "metaPrivacy"`), added to `pages.json` (sitemap, hreflang). Its sentences live in the i18n catalogs under `privacy.*` (parity enforced by the existing build check; paragraphs that need links/emphasis are added to `RICH_TEXT_KEYS`). Controller name and e-mail come from `site.author` (Clarifications Q4). Sections: who / contact; what and why per category; anonymous pings without consent (advanced mode, Clarifications Q2) and their basis; recipients (Google Ireland / Google LLC) and transfer safeguard (EU-US Data Privacy Framework); storage table (R11); legal basis; retention (14 months in GA4, consent 12 months); rights incl. complaint to ÚOOÚ; how to withdraw (link that opens the settings); last updated date (`analytics.policyUpdated`).
- **Legal basis for the cookieless pings**: stated as the controller's legitimate interest in aggregate measurement of the site's reach and of its ads, with no identifier stored on the device. This is the author's legal call; the plan flags it in the quickstart's pre-launch checklist.
- **Without an ID**: the page still exists (it describes theme/language/no-measurement); the banner and the footer "Cookie settings" are absent.

## R13. Configuration in one place (FR-020)

- **Decision**: new block in `src/_data/site.json`:
  ```json
  "analytics": {
    "measurementId": "",
    "consentVersion": 1,
    "consentMonths": 12,
    "hosts": ["tandemcommander.org", "www.tandemcommander.org"],
    "policyUpdated": "2026-12-…"
  }
  ```
  A derived data file `src/_data/analytics.js` exposes `{ enabled, id, … }` and lets the environment variable `TC_ANALYTICS_ID` override the ID - used only by the build test, which needs both an "off" and an "on" build without editing `site.json`. The build fails on a malformed ID (`^G-[A-Z0-9]{6,}$` or empty).
- **Rationale**: `site.json` already is the single source of shared values; the derived-data pattern (`installer.js`) is established.

## R14. Testing the built pages

- **Decision**: a test builds the site **in memory** with Eleventy's programmatic API (`new Eleventy(...).toJSON()`) twice - with `TC_ANALYTICS_ID` empty and with `G-TEST0000` - and asserts (FR-023, SC-008): banner, footer control, head bootstrap and `consent.js` present on every layout page only when on; never on `404.html`; the bootstrap comes after the routing script; privacy pages exist in both languages and are in the sitemap; `public/` is not touched. If the in-memory build proves too slow for `npm test`, it moves to `npm run check` as a separate script (decided during implementation, measured).
- **Browser checks** (keyboard / screen reader, 360 px phone, both themes, no layout shift, no identifier before consent, real-time events) are manual, listed in [quickstart.md](quickstart.md).

## R15. Legal and platform notes for the author (outside the code)

- Advanced consent mode sends identifier-free pings without consent; Czech practice on this is not settled. The policy describes it openly (FR-018); the author accepted this (Clarifications Q2).
- Google requires **certified CMPs only from publishers** (sites showing Google ads); an advertiser's own banner is acceptable as long as it passes the consent signals (done by R2).
- Google Ads policies for downloadable software: the ad must point to the site, the program must match the ad and must not bundle anything else - satisfied by Tandem Commander as released.
