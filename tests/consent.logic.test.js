// Pure logic of src/js/consent.js (specs/013-analytics-consent/data-model.md
// §3-§4, research R7, R9, R10). The same file runs the banner in the browser.
const { test } = require("node:test");
const assert = require("node:assert/strict");

const consent = require("../src/js/consent.js");

const TODAY = new Date("2026-12-09T12:00:00Z");
const ALL = { analytics: true, ads: true, personalization: true };
const NONE = { analytics: false, ads: false, personalization: false };
const stored = (o) => JSON.stringify(o);

// ---- stored choice -------------------------------------------------------

test("readChoice accepts a valid stored choice", () => {
  assert.deepEqual(consent.readChoice(stored({ v: 1, at: "2026-12-09", ...ALL }), 1, 12, TODAY), ALL);
  assert.deepEqual(
    consent.readChoice(stored({ v: 1, at: "2025-12-10", analytics: true, ads: false, personalization: false }), 1, 12, TODAY),
    { analytics: true, ads: false, personalization: false }
  );
});

test("readChoice rejects missing, malformed, outdated and expired choices", () => {
  for (const raw of [
    null,
    "",
    "{not json",
    "null",
    stored({ v: 1, at: "2026-12-09", analytics: true, ads: true }),
    stored({ v: 1, at: "2026-12-09", analytics: "yes", ads: true, personalization: false }),
    stored({ v: 0, at: "2026-12-09", ...ALL }),
    stored({ v: 2, at: "2026-12-09", ...ALL }), // consent version raised (US5)
    stored({ v: 1, at: "2025-12-09", ...ALL }), // exactly 12 months
    stored({ v: 1, at: "2024-06-01", ...ALL }),
    stored({ v: 1, at: "09.12.2026", ...ALL }),
  ]) {
    assert.equal(consent.readChoice(raw, 1, 12, TODAY), null, String(raw));
  }
});

test("readChoice applies the personalisation invariant", () => {
  assert.deepEqual(
    consent.readChoice(stored({ v: 1, at: "2026-12-09", analytics: false, ads: false, personalization: true }), 1, 12, TODAY),
    { analytics: false, ads: true, personalization: true }
  );
});

test("normalize: personalisation needs ad measurement", () => {
  assert.deepEqual(consent.normalize({ analytics: false, ads: false, personalization: true }), { analytics: false, ads: true, personalization: true });
  assert.deepEqual(consent.normalize({ analytics: true, ads: true, personalization: false }), { analytics: true, ads: true, personalization: false });
  assert.deepEqual(consent.normalize(NONE), NONE);
});

test("serialize writes the stored form with today's date and the version", () => {
  assert.deepEqual(JSON.parse(consent.serialize({ analytics: true, ads: false, personalization: true }, 3, TODAY)), {
    v: 3,
    at: "2026-12-09",
    analytics: true,
    ads: true,
    personalization: true,
  });
});

// ---- consent signals -----------------------------------------------------

test("toSignals maps the three categories to Google's four signals", () => {
  assert.deepEqual(consent.toSignals(null), {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  assert.deepEqual(consent.toSignals({ analytics: true, ads: false, personalization: false }), {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  assert.deepEqual(consent.toSignals({ analytics: false, ads: true, personalization: false }), {
    analytics_storage: "denied",
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "denied",
  });
  assert.deepEqual(consent.toSignals(ALL), {
    analytics_storage: "granted",
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
  });
});

// ---- banner --------------------------------------------------------------

test("bannerState: shown only without a choice, GPC and redirect", () => {
  assert.equal(consent.bannerState({ choice: null, gpc: false, redirecting: false }), "banner");
  assert.equal(consent.bannerState({ choice: NONE, gpc: false, redirecting: false }), "hidden");
  assert.equal(consent.bannerState({ choice: ALL, gpc: false, redirecting: false }), "hidden");
  assert.equal(consent.bannerState({ choice: null, gpc: true, redirecting: false }), "hidden");
  assert.equal(consent.bannerState({ choice: null, gpc: false, redirecting: true }), "hidden");
});

// ---- withdrawing consent removes cookies ----------------------------------

const NAMES = ["_ga", "_ga_9BR9PWC6ZB", "_gcl_au", "_gcl_aw", "tc-other", "_gat"];

test("cookiesToRemove: only the categories that go from granted to denied", () => {
  assert.deepEqual(consent.cookiesToRemove(ALL, NONE, NAMES).sort(), ["_ga", "_ga_9BR9PWC6ZB", "_gcl_au", "_gcl_aw"]);
  assert.deepEqual(consent.cookiesToRemove(ALL, { analytics: false, ads: true, personalization: true }, NAMES).sort(), ["_ga", "_ga_9BR9PWC6ZB"]);
  assert.deepEqual(consent.cookiesToRemove(ALL, { analytics: true, ads: false, personalization: false }, NAMES).sort(), ["_gcl_au", "_gcl_aw"]);
  assert.deepEqual(consent.cookiesToRemove(NONE, ALL, NAMES), []);
  assert.deepEqual(consent.cookiesToRemove(null, NONE, NAMES), [], "nothing was granted before");
});

test("cookiesToRemove after GPC or a first refusal still clears stray cookies", () => {
  // From "unknown" (null) to an explicit refusal nothing was granted, but
  // cookies from an earlier consent version may linger: clearAll covers them.
  assert.deepEqual(consent.cookiesToRemove(null, NONE, NAMES, true).sort(), ["_ga", "_ga_9BR9PWC6ZB", "_gcl_au", "_gcl_aw"]);
});

test("cookieDomains: host-only, the host and the registrable domain", () => {
  assert.deepEqual(consent.cookieDomains("tandemcommander.org", "tandemcommander.org"), ["", "tandemcommander.org", ".tandemcommander.org"]);
  assert.deepEqual(consent.cookieDomains("www.tandemcommander.org", "tandemcommander.org"), ["", "www.tandemcommander.org", ".tandemcommander.org"]);
  assert.deepEqual(consent.cookieDomains("localhost", "tandemcommander.org"), [""]);
});

// ---- measurement events (contracts/measurement-events.md, research R9) ----

const CFG = { repo: "https://github.com/tandemcommander/tandemcommander" };
const R = CFG.repo;

test("classifyLink: the two download files are key events", () => {
  assert.deepEqual(consent.classifyLink(`${R}/releases/download/v0.4.0/tandemcommander-0.4.0-x64-setup.exe`, CFG), { event: "download_installer" });
  assert.deepEqual(consent.classifyLink(`${R}/releases/download/v0.4.0/tandemcommander-0.4.0-x64-portable.zip`, CFG), { event: "download_portable" });
});

test("classifyLink: other GitHub links are informational, by kind", () => {
  assert.deepEqual(consent.classifyLink(R, CFG), { event: "github_click", link_kind: "repo" });
  assert.deepEqual(consent.classifyLink(`${R}/`, CFG), { event: "github_click", link_kind: "repo" });
  assert.deepEqual(consent.classifyLink(`${R}/issues`, CFG), { event: "github_click", link_kind: "issues" });
  assert.deepEqual(consent.classifyLink(`${R}/issues/new?x=1`, CFG), { event: "github_click", link_kind: "issues" });
  assert.deepEqual(consent.classifyLink(`${R}/releases`, CFG), { event: "github_click", link_kind: "releases" });
  assert.deepEqual(consent.classifyLink(`${R}/releases/`, CFG), { event: "github_click", link_kind: "releases" });
  assert.deepEqual(consent.classifyLink(`${R}/releases/tag/v0.4.0`, CFG), { event: "github_click", link_kind: "release_notes" });
  assert.deepEqual(consent.classifyLink(`${R}/blob/main/README.md`, CFG), { event: "github_click", link_kind: "repo" });
});

test("classifyLink: anything else is not tracked", () => {
  for (const href of [
    "https://www.gnu.org/licenses/old-licenses/gpl-2.0.html",
    "https://www.linkedin.com/in/someone/",
    "mailto:someone@example.org",
    "https://tandemcommander.org/#download",
    "https://github.com/tandemcommander/tandemcommander-web",
    "",
  ]) {
    assert.equal(consent.classifyLink(href, CFG), null, href);
  }
});

test("placementOf: header, footer, nearest section id, other", () => {
  const el = (tag, id) => ({ tag, id: id || "" });
  assert.equal(consent.placementOf([el("a"), el("div"), el("section", "download"), el("main")]), "download");
  assert.equal(consent.placementOf([el("a"), el("div", "download-portable"), el("section", "download")]), "download");
  assert.equal(consent.placementOf([el("a"), el("nav"), el("header")]), "header");
  assert.equal(consent.placementOf([el("a"), el("div"), el("footer")]), "footer");
  assert.equal(consent.placementOf([el("a"), el("section"), el("section", "top")]), "top");
  assert.equal(consent.placementOf([el("a"), el("main")]), "other");
});
