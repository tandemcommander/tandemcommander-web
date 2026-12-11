// Pure logic of src/js/consent.js (specs/014-analytics-basic-consent/
// data-model.md §3, research R4-R6; events: specs/013-analytics-consent/
// research R9). The same file runs the cookie bar in the browser.
const { test } = require("node:test");
const assert = require("node:assert/strict");

const consent = require("../src/js/consent.js");

const TODAY = new Date("2026-12-11T12:00:00Z");
const stored = (o) => JSON.stringify(o);

// ---- stored choice (version 2: one purpose) -------------------------------

test("readChoice accepts a valid stored choice", () => {
  assert.deepEqual(consent.readChoice(stored({ v: 2, at: "2026-12-11", analytics: true }), 2, 12, TODAY), { analytics: true });
  assert.deepEqual(consent.readChoice(stored({ v: 2, at: "2025-12-12", analytics: false }), 2, 12, TODAY), { analytics: false });
});

test("readChoice rejects missing, malformed, outdated and expired choices", () => {
  for (const raw of [
    null,
    "",
    "{not json",
    "null",
    stored({ v: 2, at: "2026-12-11" }),
    stored({ v: 2, at: "2026-12-11", analytics: "yes" }),
    stored({ v: 3, at: "2026-12-11", analytics: true }),
    stored({ v: 2, at: "2025-12-11", analytics: true }), // exactly 12 months
    stored({ v: 2, at: "2024-06-01", analytics: true }),
    stored({ v: 2, at: "11.12.2026", analytics: true }),
  ]) {
    assert.equal(consent.readChoice(raw, 2, 12, TODAY), null, String(raw));
  }
});

test("a three-purpose choice of consent version 1 counts as no choice (spec 014 US5)", () => {
  for (const old of [
    { v: 1, at: "2026-12-10", analytics: true, ads: true, personalization: true },
    { v: 1, at: "2026-12-10", analytics: false, ads: false, personalization: false },
  ]) {
    assert.equal(consent.readChoice(stored(old), 2, 12, TODAY), null);
  }
});

test("serialize writes the stored form with today's date and the version", () => {
  assert.deepEqual(JSON.parse(consent.serialize(true, 2, TODAY)), { v: 2, at: "2026-12-11", analytics: true });
  assert.deepEqual(JSON.parse(consent.serialize(false, 2, TODAY)), { v: 2, at: "2026-12-11", analytics: false });
});

// ---- the bar --------------------------------------------------------------

test("bannerState: shown only without a choice, GPC and redirect", () => {
  assert.equal(consent.bannerState({ choice: null, gpc: false, redirecting: false }), "banner");
  assert.equal(consent.bannerState({ choice: { analytics: false }, gpc: false, redirecting: false }), "hidden");
  assert.equal(consent.bannerState({ choice: { analytics: true }, gpc: false, redirecting: false }), "hidden");
  assert.equal(consent.bannerState({ choice: null, gpc: true, redirecting: false }), "hidden");
  assert.equal(consent.bannerState({ choice: null, gpc: false, redirecting: true }), "hidden");
});

test("statusOf: allowed only for a stored yes", () => {
  assert.equal(consent.statusOf({ analytics: true }), "on");
  assert.equal(consent.statusOf({ analytics: false }), "off");
  assert.equal(consent.statusOf(null), "off");
});

// ---- refusal removes Google Analytics cookies only -------------------------

test("cookiesToRemove: the Google Analytics cookies, never Google Ads ones (FR-009)", () => {
  const names = ["_ga", "_ga_9BR9PWC6ZB", "_gcl_au", "_gcl_aw", "_gcl_dc", "tc-other", "_gat", "_gax"];
  assert.deepEqual(consent.cookiesToRemove(names).sort(), ["_ga", "_ga_9BR9PWC6ZB"]);
  assert.deepEqual(consent.cookiesToRemove(["_gcl_au", "_gcl_aw"]), []);
  assert.deepEqual(consent.cookiesToRemove([]), []);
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
