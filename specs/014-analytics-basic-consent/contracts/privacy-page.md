# Contract: Privacy policy page after the change

**Feature**: 014-analytics-basic-consent | Requirements: FR-014 – FR-017 | Research: R8, R9

Addresses, navigation, sitemap and template structure are unchanged ([013 privacy-page](../../013-analytics-consent/contracts/privacy-page.md)).

## Sections (in this order)

1. **Who runs this website**: unchanged.
2. **What the site does without asking**: unchanged (theme, language, cookie choice, Cloudflare). Without an ID, `offText` still follows.
3. **With your consent** *(only when enabled)*: heading, then `privacy.analyticsTitle` as a bold lead ("Analytics" / "Analytika") and `privacy.analyticsText` (unchanged text), then `privacy.noConsentText`.
4. *(removed)* "Without your consent" (pings).
5. **Who receives the data** *(only when enabled)*: `recipientsText` names Google Ireland Limited as the provider of Google Analytics, with possible processing in the USA by Google LLC under the EU-US Data Privacy Framework. The Google partner-sites link stays.
6. **Cookies and browser storage**: table from `storage.js` (five rows when enabled, three when not). *(removed)* the note about Google's own-domain cookies and the ad-settings link.
7. **How long the data is kept** *(only when enabled)*: unchanged text (14 months / 12 months).
8. **Legal basis** *(only when enabled)*: consent for Analytics; necessity for theme, language and choice. No legitimate interest.
9. **Your rights**: unchanged.
10. **Change your choice** *(only when enabled)*: `changeText` ("allow or refuse measurement; refusing deletes the Google Analytics cookies on this site"), plus the button with `data-consent-open`.
11. **Last updated**: `analytics.policyUpdated` (2026-12-11).

## New and changed texts

| Key | EN | CS |
|---|---|---|
| `privacy.analyticsTitle` | Analytics | Analytika |
| `privacy.noConsentText` | Without your consent the site does not load Google's code at all and sends Google nothing. | Bez vašeho souhlasu web kód Googlu vůbec nenačte a Googlu nic neposílá. |
| `privacy.recipientsText` | Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Ireland), the provider of Google Analytics. Google may also process the data in the USA through Google LLC, which is certified under the EU-US Data Privacy Framework. | Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Irsko), poskytovatel Google Analytics. Google může data zpracovávat i v USA prostřednictvím společnosti Google LLC, která je certifikována podle rámce EU-US Data Privacy Framework. |
| `privacy.basisText` | Analytics: your consent, which you can withdraw at any time (Art. 6(1)(a) GDPR; storing in your browser follows the Czech Electronic Communications Act). Remembering the theme, the language and your cookie choice: necessary for the function you asked for. | Analytika: váš souhlas, který můžete kdykoli odvolat (čl. 6 odst. 1 písm. a) GDPR; ukládání ve vašem prohlížeči se řídí zákonem o elektronických komunikacích). Zapamatování motivu, jazyka a vaší volby cookies: nezbytné pro funkci, o kterou jste si řekli. |
| `privacy.changeText` | Open the cookie settings to allow or refuse measurement. Refusing deletes the Google Analytics cookies on this site. | V nastavení cookies můžete měření povolit nebo odmítnout. Odmítnutím se smažou cookies Google Analytics na tomto webu. |

## Checks

- **Build test (on)**: no "Without your consent" / "Bez vašeho souhlasu" heading, no `_gcl`, no "Google Ads", no `adssettings.google.com`. Contains the `noConsentText` sentence and `_ga`.
- **Build test (off)**: unchanged (only necessary storage).
- **Inventory test**: kinds `localStorage | cookie`, categories `necessary | analytics`, and no `_gcl` row.
