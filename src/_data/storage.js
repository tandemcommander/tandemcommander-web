// Everything the site stores in the visitor's browser or allows Google to
// store (spec: specs/013-analytics-consent/, data-model §5, research R11).
// The privacy page renders its table from this list; tests/privacy.inventory
// .test.js fails when a script of the site uses a storage item that is not
// listed here, or when a "site" row is no longer used.
//
// category: necessary | analytics | ads | personalization - all but
// "necessary" are shown only when measurement is configured (FR-020).
// lifetimeKey / purposeKey: keys under privacy.lifetime.* / privacy.storage.*
// in both i18n catalogs.
module.exports = [
  { name: "tc-theme", kind: "localStorage", provider: "site", category: "necessary", lifetimeKey: "untilRemoved", purposeKey: "theme" },
  { name: "tc-lang", kind: "localStorage", provider: "site", category: "necessary", lifetimeKey: "untilRemoved", purposeKey: "lang" },
  { name: "tc-consent", kind: "localStorage", provider: "site", category: "necessary", lifetimeKey: "months12", purposeKey: "consent" },
  { name: "_ga", kind: "cookie", provider: "google", category: "analytics", lifetimeKey: "year1", purposeKey: "ga" },
  { name: "_ga_<ID>", kind: "cookie", provider: "google", category: "analytics", lifetimeKey: "year1", purposeKey: "gaSession" },
  { name: "_gcl_au", kind: "cookie", provider: "google", category: "ads", lifetimeKey: "days90", purposeKey: "gclAu" },
  { name: "_gcl_aw", kind: "cookie", provider: "google", category: "ads", lifetimeKey: "days90", purposeKey: "gclAw" },
  { name: "_gcl_*", kind: "cookie", provider: "google", category: "ads", lifetimeKey: "days90", purposeKey: "gclOther" },
  { name: "Google (doubleclick.net, google.com)", kind: "thirdParty", provider: "google", category: "personalization", lifetimeKey: "google", purposeKey: "googleAds" },
];
