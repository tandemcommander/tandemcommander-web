// The inline head bootstrap (specs/013-analytics-consent/contracts/
// measurement-events.md "Head bootstrap"; research R2, R4-R7), run in a VM with
// a stubbed browser.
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
  cv: 1,
  months: 12,
  lang: "cs",
  domain: "tandemcommander.org",
  version: "0.4.0",
  repo: "https://github.com/tandemcommander/tandemcommander",
};
const TODAY = "2026-12-09";

// Runs the bootstrap; returns the dataLayer entries (as plain arrays) and the
// scripts appended to <head>.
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
  const layer = JSON.parse(JSON.stringify((window.dataLayer || []).map((entry) => Array.from(entry))));
  const scripts = appended.map((el) => ({ async: el.async, src: el.src }));
  return { layer, appended: scripts, window };
}

const DENIED = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};

const consentDefault = (layer) => layer.find((e) => e[0] === "consent" && e[1] === "default")[2];

test("off the production hosts nothing is loaded", () => {
  for (const hostname of ["localhost", "127.0.0.1", "tandemcommander-web.example.workers.dev"]) {
    const { layer, appended } = run({ hostname });
    assert.equal(layer.length, 0, hostname);
    assert.equal(appended.length, 0, hostname);
  }
});

test("a page that is being redirected loads nothing", () => {
  const { layer, appended } = run({ redirecting: true });
  assert.equal(layer.length, 0);
  assert.equal(appended.length, 0);
});

test("no choice: everything denied, then redaction, js, config, async tag", () => {
  const { layer, appended } = run();
  assert.deepEqual(layer.map((e) => e[0]), ["consent", "set", "js", "config"]);
  assert.deepEqual(layer[0].slice(0, 2), ["consent", "default"]);
  assert.deepEqual(layer[0][2], DENIED);
  assert.deepEqual(layer[1], ["set", "ads_data_redaction", true]);
  assert.equal(layer[3][1], "G-TEST0000");
  assert.deepEqual(layer[3][2], { page_language: "cs", cookie_expires: 31536000, allow_google_signals: false });
  assert.equal(appended.length, 1);
  assert.equal(appended[0].async, true);
  assert.equal(appended[0].src, "https://www.googletagmanager.com/gtag/js?id=G-TEST0000");
});

test("the www host is measured too", () => {
  assert.equal(run({ hostname: "www.tandemcommander.org" }).appended.length, 1);
});

test("a valid stored choice sets the defaults", () => {
  const { layer } = run({ stored: { v: 1, at: TODAY, analytics: true, ads: false, personalization: false } });
  assert.deepEqual(consentDefault(layer), { ...DENIED, analytics_storage: "granted" });
  const all = run({ stored: { v: 1, at: "2026-01-15", analytics: true, ads: true, personalization: true } });
  assert.deepEqual(consentDefault(all.layer), {
    analytics_storage: "granted",
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
  });
});

test("personalisation without ad measurement is read as both on", () => {
  const { layer } = run({ stored: { v: 1, at: TODAY, analytics: false, ads: false, personalization: true } });
  assert.deepEqual(consentDefault(layer), { ...DENIED, ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
});

test("an outdated or expired or malformed choice counts as none", () => {
  const granted = { analytics: true, ads: true, personalization: true };
  for (const stored of [
    { v: 0, at: TODAY, ...granted },
    { v: 2, at: TODAY, ...granted },
    { v: 1, at: "2025-12-09", ...granted }, // exactly 12 months
    { v: 1, at: "2025-11-01", ...granted },
    { v: 1, at: "not-a-date", ...granted },
    { v: 1, at: TODAY, analytics: "yes", ads: true, personalization: true },
    "{not json",
  ]) {
    assert.deepEqual(consentDefault(run({ stored }).layer), DENIED, JSON.stringify(stored));
  }
});

test("a choice from just under 12 months ago is still valid", () => {
  const { layer } = run({ stored: { v: 1, at: "2025-12-10", analytics: true, ads: false, personalization: false } });
  assert.equal(consentDefault(layer).analytics_storage, "granted");
});

test("Global Privacy Control denies, unless the visitor chose explicitly", () => {
  assert.deepEqual(consentDefault(run({ gpc: true }).layer), DENIED);
  const { layer } = run({ gpc: true, stored: { v: 1, at: TODAY, analytics: true, ads: true, personalization: false } });
  assert.deepEqual(consentDefault(layer), { ...DENIED, analytics_storage: "granted", ad_storage: "granted", ad_user_data: "granted" });
});

test("blocked storage means denied, without an error", () => {
  const { layer, appended } = run({ storageThrows: true });
  assert.deepEqual(consentDefault(layer), DENIED);
  assert.equal(appended.length, 1);
});
