# Contract: Measurement in basic consent mode

**Feature**: 014-analytics-basic-consent | Requirements: FR-001, FR-005 – FR-007, FR-011 – FR-013 | Research: R1 – R6

Replaces the "Head bootstrap" and "Consent signals" parts of [013 measurement-events](../../013-analytics-consent/contracts/measurement-events.md). Its **Events** table (E1-E6), `placement` rules and "Not tracked" list stay valid.

## Head bootstrap (`src/_includes/scripts/analytics-head.js`, inlined after the routing script)

1. Exit without defining anything if any of these holds:
   - `window.tcRedirecting` is set;
   - the config is missing;
   - `cfg.id` is empty;
   - `location.hostname` ∉ `cfg.hosts`.
2. Define `window.tcMeasure = { load: load, loaded: false }`.
3. Read `tc-consent`. If it is valid (`v === cfg.cv`, `at` < `cfg.months` months old, `analytics` boolean) **and** `analytics === true`, call `load()`.
4. Otherwise do nothing more: no `dataLayer`, no `gtag`, no script element, no request.

`load()` runs only once (later calls set `window['ga-disable-' + id] = false` and send `consent update analytics_storage granted` when the tag was loaded):

```text
dataLayer = dataLayer || []; gtag = function(){dataLayer.push(arguments)}
gtag('consent','default',{analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'})
gtag('set','ads_data_redaction',true)
gtag('js', new Date())
gtag('config', id, {page_language, cookie_expires:31536000, allow_google_signals:false, allow_ad_personalization_signals:false})
append <script async src="https://www.googletagmanager.com/gtag/js?id=<id>">
tcMeasure.loaded = true
```

Whole bootstrap wrapped in `try { … } catch (e) {}` as today.

## `consent.js` side

| Action | Calls |
|---|---|
| Accept | `window.tcMeasure && window.tcMeasure.load()` |
| Reject / withdraw | if `window.tcMeasure && tcMeasure.loaded`: `window['ga-disable-'+id] = true`, then `gtag('consent','update',{analytics_storage:'denied'})`; always: delete `_ga`, `_ga_*` (host-only, host, `.domain`) |
| `track(name, params)` | sends `gtag('event', …)` only if the in-memory choice is "yes" and `window.gtag` exists |

Never touched: `_gcl_*` (FR-009). The ad signals are never updated.

## GA property settings (author, see quickstart)

Unchanged:
- web stream;
- enhanced measurement toggles (Outbound clicks, File downloads, history page changes off);
- key events;
- custom dimensions;
- retention 14 months;
- granular location and device data on.

Changed:
- **ads personalisation off** for the property;
- **Google signals off**;
- an existing Google Ads link is kept, but no conversions are imported and no audiences are used.
