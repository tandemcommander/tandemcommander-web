// The inline head bootstrap in basic consent mode (specs/014-analytics-basic-
// consent/contracts/measurement.md; research R1-R5; hosts and redirect from
// spec 013 research R4, R5), run in a VM with a stubbed browser.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SOURCE = fs.readFileSync(
  path.join(__dirname, "..", "src", "_includes", "scripts", "analytics-head.js"),
  "utf8"
);

const CONFIG = {
  id: "G-TEST0000",
  hosts: ["tandemcommander.org", "www.tandemcommander.org"],
  cv: 2,
  months: 12,
  lang: "cs",
  domain: "tandemcommander.org",
  version: "0.4.0",
  repo: "https://github.com/tandemcommander/tandemcommander",
};
const TODAY = "2026-12-11";

// Runs the bootstrap; returns the dataLayer entries (as plain arrays), the
// scripts appended to <head>, the window, and snapshot() to re-read both after
// calling window.tcMeasure.load() from a test.
function run({ hostname = "tandemcommander.org", stored, gpc, redirecting, storageThrows, config = CONFIG } = {}) {
  const appended = [];
  const store = {};
  if (stored !== undefined) store["tc-consent"] = typeof stored === "string" ? stored : JSON.stringify(stored);
  const window = {};
  if (redirecting) window.tcRedirecting = true;
  const RealDate = Date;
  const context = {
    window,
    document: {
      getElementById: (id) => (id === "tc-analytics" ? { textContent: JSON.stringify(config) } : null),
      createElement: (tag) => ({ tagName: tag }),
      head: { appendChild: (el) => appended.push(el) },
    },
    localStorage: {
      getItem: (k) => {
        if (storageThrows) throw new Error("SecurityError");
        return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null;
      },
    },
    navigator: gpc ? { globalPrivacyControl: true } : {},
    location: { hostname },
    Date: class extends RealDate {
      constructor(...args) {
        if (args.length) super(...args);
        else super(`${TODAY}T12:00:00Z`);
      }
      static now() { return new RealDate(`${TODAY}T12:00:00Z`).getTime(); }
    },
    JSON,
  };
  context.window.window = context.window;
  vm.createContext(context);
  vm.runInContext(SOURCE, context);
  // Entries come from another realm: copy them into this one for deepEqual.
  const snapshot = () => ({
    layer: JSON.parse(JSON.stringify((window.dataLayer || []).map((entry) => Array.from(entry)))),
    appended: appended.map((el) => ({ async: el.async, src: el.src })),
  });
  return { ...snapshot(), snapshot, window };
}

const GRANTED_ONLY_ANALYTICS = {
  analytics_storage: "granted",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};
const YES = { v: 2, at: TODAY, analytics: true };

const nothingLoaded = (r, label) => {
  assert.equal(r.window.dataLayer, undefined, `${label}: dataLayer`);
  assert.equal(r.window.gtag, undefined, `${label}: gtag`);
  assert.equal(r.appended.length, 0, `${label}: script`);
};

test("off the production hosts nothing is loaded and there is no loader", () => {
  for (const hostname of ["localhost", "127.0.0.1", "tandemcommander-web.example.workers.dev"]) {
    const r = run({ hostname, stored: YES });
    nothingLoaded(r, hostname);
    assert.equal(r.window.tcMeasure, undefined, hostname);
  }
});

test("a page that is being redirected loads nothing, even with consent", () => {
  const r = run({ redirecting: true, stored: YES });
  nothingLoaded(r, "redirecting");
  assert.equal(r.window.tcMeasure, undefined);
});

test("without a valid yes nothing is loaded - basic mode (FR-001)", () => {
  const cases = {
    "no choice": {},
    refusal: { stored: { v: 2, at: TODAY, analytics: false } },
    GPC: { gpc: true },
    "GPC and refusal": { gpc: true, stored: { v: 2, at: TODAY, analytics: false } },
    "version 1 three-purpose yes": { stored: { v: 1, at: TODAY, analytics: true, ads: true, personalization: true } },
    "exactly 12 months old": { stored: { v: 2, at: "2025-12-11", analytics: true } },
    "older": { stored: { v: 2, at: "2025-11-01", analytics: true } },
    "bad date": { stored: { v: 2, at: "not-a-date", analytics: true } },
    "non-boolean": { stored: { v: 2, at: TODAY, analytics: "yes" } },
    "not JSON": { stored: "{not json" },
    "storage blocked": { storageThrows: true },
  };
  for (const [label, opts] of Object.entries(cases)) {
    const r = run(opts);
    nothingLoaded(r, label);
    assert.equal(typeof r.window.tcMeasure.load, "function", `${label}: loader for a later Accept`);
    assert.equal(r.window.tcMeasure.loaded, false, label);
  }
});

test("a valid yes loads the tag with advertising denied", () => {
  const r = run({ stored: YES });
  assert.deepEqual(r.layer.map((e) => e[0]), ["consent", "set", "js", "config"]);
  assert.deepEqual(r.layer[0], ["consent", "default", GRANTED_ONLY_ANALYTICS]);
  assert.deepEqual(r.layer[1], ["set", "ads_data_redaction", true]);
  assert.deepEqual(r.layer[3], ["config", "G-TEST0000", {
    page_language: "cs",
    cookie_expires: 31536000,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  }]);
  assert.deepEqual(r.appended, [{ async: true, src: "https://www.googletagmanager.com/gtag/js?id=G-TEST0000" }]);
  assert.equal(r.window.tcMeasure.loaded, true);
});

test("the www host is measured too", () => {
  assert.equal(run({ hostname: "www.tandemcommander.org", stored: YES }).appended.length, 1);
});

test("a choice from just under 12 months ago is still valid", () => {
  assert.equal(run({ stored: { v: 2, at: "2025-12-12", analytics: true } }).appended.length, 1);
});

test("an explicit yes wins over Global Privacy Control", () => {
  assert.equal(run({ gpc: true, stored: YES }).appended.length, 1);
});

test("Accept on the page: load() loads the tag once; a second call only re-enables it", () => {
  const r = run();
  r.window.tcMeasure.load();
  let now = r.snapshot();
  assert.equal(now.appended.length, 1);
  assert.deepEqual(now.layer[0], ["consent", "default", GRANTED_ONLY_ANALYTICS]);
  assert.equal(now.layer.filter((e) => e[0] === "config").length, 1);

  r.window["ga-disable-G-TEST0000"] = true; // what consent.js sets on Reject
  r.window.tcMeasure.load();
  now = r.snapshot();
  assert.equal(now.appended.length, 1, "no second script");
  assert.equal(now.layer.filter((e) => e[0] === "config").length, 1, "no second page view");
  assert.equal(r.window["ga-disable-G-TEST0000"], false);
  assert.deepEqual(now.layer[now.layer.length - 1], ["consent", "update", { analytics_storage: "granted" }]);
});
