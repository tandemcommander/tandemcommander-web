// Everything the site stores in the visitor's browser or allows Google to
// store (spec: specs/013-analytics-consent/, data-model §5, research R11;
// since spec 014-analytics-basic-consent only Google Analytics - no Google
// Ads cookies, no cookies on Google's own domains).
// The privacy page renders its table from this list; tests/privacy.inventory
// .test.js fails when a script of the site uses a storage item that is not
// listed here, or when a "site" row is no longer used.
//
// category: necessary | analytics - "analytics" rows are shown only when
// measurement is configured (spec 013 FR-020).
// lifetimeKey / purposeKey: keys under privacy.lifetime.* / privacy.storage.*
// in both i18n catalogs.
module.exports = [
  { name: "tc-theme", kind: "localStorage", provider: "site", category: "necessary", lifetimeKey: "untilRemoved", purposeKey: "theme" },
  { name: "tc-lang", kind: "localStorage", provider: "site", category: "necessary", lifetimeKey: "untilRemoved", purposeKey: "lang" },
  { name: "tc-consent", kind: "localStorage", provider: "site", category: "necessary", lifetimeKey: "months12", purposeKey: "consent" },
  { name: "_ga", kind: "cookie", provider: "google", category: "analytics", lifetimeKey: "year1", purposeKey: "ga" },
  { name: "_ga_<ID>", kind: "cookie", provider: "google", category: "analytics", lifetimeKey: "year1", purposeKey: "gaSession" },
];
