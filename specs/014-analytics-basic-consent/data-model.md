# Data Model: Analytics Only, Basic Consent Mode

**Feature**: 014-analytics-basic-consent | **Date**: 2026-12-11 | **Spec**: [spec.md](spec.md) | **Research**: [research.md](research.md)

This changes spec 013's data model; anything not listed here is unchanged ([013 data-model](../013-analytics-consent/data-model.md)).

## 1. Measurement configuration (`src/_data/site.json` → `analytics`)

| Field | Change |
|---|---|
| `measurementId` | unchanged (`G-9BR9PWC6ZB`) |
| `consentVersion` | **1 → 2** (invalidates every three-purpose choice, Clarifications Q2) |
| `consentMonths` | unchanged (12) |
| `hosts` | unchanged |
| `policyUpdated` | **2026-12-11** (publication date of this change) |

## 2. Page config (`#tc-analytics`)

Unchanged keys: `id`, `hosts`, `cv`, `months`, `lang`, `domain`, `version`, `repo`.

## 3. Consent choice (`localStorage` `tc-consent`)

```json
{ "v": 2, "at": "2026-12-11", "analytics": true }
```

| Field | Rule |
|---|---|
| `v` | Must equal `cv` (2). |
| `at` | `YYYY-MM-DD`; invalid once 12 months old. |
| `analytics` | Boolean. |

Valid means parseable JSON, all three fields of the right type, `v == cv` and not expired. Anything else counts as *no choice*. A version-1 item (`v: 1`, with `ads` / `personalization`) is therefore no choice.

**States**

```text
 NO CHOICE ──Accept──► ALLOWED (stored analytics:true)   tag loaded on this and later pages
     │  └──Reject──► REFUSED (stored analytics:false)   nothing loaded
     │
     └─ GPC, nothing stored ─► GPC-REFUSED (nothing stored, bar hidden, nothing loaded)

 Cookie settings (any state) → bar reopened with status line → Accept / Reject / Close / Escape
 ALLOWED → Reject : opt-out flag set, consent update denied, _ga* deleted, stored false
 REFUSED / GPC-REFUSED / NO CHOICE → Accept : stored true, loader runs (page view sent)
```

## 4. Consent signals (whenever the tag runs)

| Signal | Value |
|---|---|
| `analytics_storage` | `granted` when loaded; `denied` after withdrawal on the same page |
| `ad_storage` | always `denied` |
| `ad_user_data` | always `denied` |
| `ad_personalization` | always `denied` |

Config: `allow_google_signals: false`, `allow_ad_personalization_signals: false`, `cookie_expires: 31536000`, `page_language`. Also `ads_data_redaction: true`.

## 5. Storage inventory (`src/_data/storage.js`)

| Name | Kind | Provider | Category | Lifetime |
|---|---|---|---|---|
| `tc-theme` | localStorage | site | necessary | until removed |
| `tc-lang` | localStorage | site | necessary | until removed |
| `tc-consent` | localStorage | site | necessary | 12 months |
| `_ga` | cookie | google | analytics | 1 year |
| `_ga_<ID>` | cookie | google | analytics | 1 year |

Removed: `_gcl_au`, `_gcl_aw`, `_gcl_*`, and the Google-domain row. Categories are now `necessary | analytics`, and kinds `localStorage | cookie`.

## 6. Events

Unchanged names and parameters (013 data-model §6). They are sent **only** while the choice is "yes" and the tag is loaded. Without consent nothing leaves the browser: no pings, no page view.
