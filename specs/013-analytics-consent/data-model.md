# Data Model: Visitor Analytics with Consent

**Feature**: 013-analytics-consent | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md) | **Research**: [research.md](research.md)

There is no server-side data. The entities below are build-time configuration (in the repository), one item in the visitor's browser, and the events sent to Google Analytics.

## 1. Measurement configuration (`src/_data/site.json` → `analytics`)

| Field | Type | Rule |
|---|---|---|
| `measurementId` | string | `""` (measurement off) or `^G-[A-Z0-9]{6,}$`; anything else fails the build. Overridable by env `TC_ANALYTICS_ID` (tests only). |
| `consentVersion` | integer ≥ 1 | Raised by hand when the purposes or services change; invalidates every stored choice (FR-006, US5). |
| `consentMonths` | integer | 12 (Clarifications Q3). |
| `hosts` | string[] | Host names where the tag may load (R4). Must include `site.domain`. |
| `policyUpdated` | `YYYY-MM-DD` | Shown as "Last updated" on the privacy page; must be a valid date. |

**Derived** (`src/_data/analytics.js`, R13): `enabled = measurementId !== ""`, plus the values rendered into the page config (§2).

## 2. Page config (rendered into every layout page when enabled)

A JSON object inlined before the head bootstrap, read by both scripts:

| Key | Source | Example |
|---|---|---|
| `id` | `measurementId` | `G-XXXXXXX` |
| `hosts` | `analytics.hosts` | `["tandemcommander.org", …]` |
| `cv` | `consentVersion` | `1` |
| `months` | `consentMonths` | `12` |
| `lang` | page language | `cs` |
| `domain` | `site.domain` | `tandemcommander.org` (cookie removal, R10) |
| `version` | `site.version` | `0.4.0` (event parameter `app_version`) |
| `repo` | `site.github.repoUrl` | link classification (R9) |

## 3. Consent choice (browser `localStorage` item `tc-consent`)

```json
{ "v": 1, "at": "2026-12-09", "analytics": true, "ads": true, "personalization": false }
```

| Field | Rule |
|---|---|
| `v` | Must equal `cv`; otherwise the choice is invalid. |
| `at` | Date of the choice; invalid when older than `months`. |
| `analytics`, `ads`, `personalization` | Booleans. **Invariant**: `personalization ⇒ ads` (FR-007): saving with personalisation on forces ad measurement on; switching ad measurement off forces personalisation off. |

**Validity**: parseable JSON + all fields present + `v == cv` + not expired. Invalid or absent → *no choice*.

**State transitions**

```text
            first visit / expired / new version
                         │
                         ▼
                   ┌──────────┐  GPC signal, no stored choice
                   │ NO CHOICE│──────────────────────────────┐
                   └──────────┘                              ▼
          Accept all │   │ Reject all │ Save (custom)   ┌────────────┐
                     ▼   ▼            ▼                 │ GPC-REFUSED│ (nothing stored;
               ┌──────────────────────────┐             └────────────┘  banner hidden)
               │ STORED CHOICE (a, m, p)   │◄──── Cookie settings → Save ──┘
               └──────────────────────────┘
                 │  ▲     Cookie settings → Save / Accept all / Reject all
                 └──┘     (granted → denied removes that category's cookies)
```

- *No choice*: banner shown (unless redirecting, R5); all signals denied.
- *GPC-refused*: banner hidden, all signals denied, nothing written; the footer control still opens the settings.
- *Stored choice*: banner hidden; signals as stored.

## 4. Consent signals (Google consent mode)

| Category (UI) | `analytics_storage` | `ad_storage` | `ad_user_data` | `ad_personalization` |
|---|---|---|---|---|
| Analytics | granted/denied | | | |
| Ad measurement | | granted/denied | granted/denied | |
| Ad personalisation | | | | granted/denied |

Defaults before any choice and for GPC-refused: all `denied`. `ads_data_redaction` is always set (it only takes effect while `ad_storage` is denied).

## 5. Storage inventory (`src/_data/storage.js`)

One entry per item the site sets or allows; rendered as the policy table (FR-018) and checked by a test (FR-019).

| Field | Type | Note |
|---|---|---|
| `name` | string | Exact name or pattern (`_ga_<ID>`, `_gcl_*`). |
| `kind` | `localStorage` \| `cookie` \| `third-party cookie` | |
| `provider` | `site` \| `google` | |
| `category` | `necessary` \| `analytics` \| `ads` \| `personalization` | Non-necessary entries are rendered only when measurement is enabled. |
| `lifetime` | i18n key | e.g. "1 year", "90 days", "until you remove it". |
| `purpose` | i18n key | Under `privacy.storage.*`. |

Initial entries: `tc-theme`, `tc-lang`, `tc-consent` (necessary, site); `_ga`, `_ga_<ID>` (analytics, google, 1 year); `_gcl_au`, `_gcl_aw`, other `_gcl_*` (ads, google, 90 days); Google advertising cookies on Google's own domains (personalization, google, per Google).

## 6. Events (sent to GA4 only with analytics consent; otherwise as identifier-free pings)

Defined in [contracts/measurement-events.md](contracts/measurement-events.md).

| Event | Key event | Parameters |
|---|---|---|
| `page_view` (automatic) | no | `page_language` |
| `download_installer` | **yes** | `app_version`, `placement`, `page_language` |
| `download_portable` | **yes** | `app_version`, `placement`, `page_language` |
| `winget_copy` | **yes** | `app_version`, `placement`, `page_language` |
| `github_click` | no | `link_kind`, `placement`, `page_language` |
| `gallery_open` | no | `scene`, `page_language` |
| `release_shots_open` | no | `version`, `page_language` |

## 7. Pages

| Page | Address | In sitemap | Banner / control / tag |
|---|---|---|---|
| Home | `/`, `/cs/` | yes | when enabled |
| Release history | `/releases/`, `/cs/releases/` | yes | when enabled |
| Privacy policy (new) | `/privacy/`, `/cs/privacy/` | yes (`pages.json`, priority 0.3) | when enabled; page always exists |
| 404 | `/404.html` | no | never (Clarifications Q15) |
