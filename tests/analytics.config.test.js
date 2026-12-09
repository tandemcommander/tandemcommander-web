// Measurement configuration (specs/013-analytics-consent/data-model.md §1-§2):
// the "analytics" block of site.json and the values derived from it.
const { test } = require("node:test");
const assert = require("node:assert/strict");

const site = require("../src/_data/site.json");
const analyticsData = require("../src/_data/analytics.js");

// Runs fn with TC_ANALYTICS_ID set to value (undefined = unset), then restores it.
function withId(value, fn) {
  const saved = process.env.TC_ANALYTICS_ID;
  if (value === undefined) delete process.env.TC_ANALYTICS_ID;
  else process.env.TC_ANALYTICS_ID = value;
  try {
    return fn();
  } finally {
    if (saved === undefined) delete process.env.TC_ANALYTICS_ID;
    else process.env.TC_ANALYTICS_ID = saved;
  }
}

test("site.json carries a well-formed analytics block", () => {
  const a = site.analytics;
  assert.ok(a, "site.json has no analytics block");
  assert.ok(a.measurementId === "" || /^G-[A-Z0-9]{6,}$/.test(a.measurementId), `measurementId "${a.measurementId}"`);
  assert.ok(Number.isInteger(a.consentVersion) && a.consentVersion >= 1, "consentVersion");
  assert.equal(a.consentMonths, 12);
  assert.ok(Array.isArray(a.hosts) && a.hosts.length > 0, "hosts");
  assert.ok(a.hosts.includes(site.domain), "hosts must include site.domain");
  assert.match(a.policyUpdated, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(!Number.isNaN(Date.parse(`${a.policyUpdated}T00:00:00Z`)), "policyUpdated is a date");
});

test("an empty measurement ID switches measurement off", () => {
  const a = withId("", () => analyticsData());
  assert.equal(a.enabled, false);
  assert.equal(a.id, "");
});

test("the environment overrides the ID and switches measurement on", () => {
  const a = withId("G-TEST0000", () => analyticsData());
  assert.equal(a.enabled, true);
  assert.equal(a.id, "G-TEST0000");
});

test("a malformed ID fails the build", () => {
  assert.throws(() => withId("UA-1", () => analyticsData()), /invalid measurement ID/);
  assert.throws(() => withId("G-abc", () => analyticsData()), /invalid measurement ID/);
});

test("the page config carries what the browser scripts need", () => {
  const cfg = withId("G-TEST0000", () => analyticsData().config("cs"));
  assert.deepEqual(Object.keys(cfg).sort(), ["cv", "domain", "hosts", "id", "lang", "months", "repo", "version"]);
  assert.equal(cfg.id, "G-TEST0000");
  assert.equal(cfg.lang, "cs");
  assert.equal(cfg.cv, site.analytics.consentVersion);
  assert.equal(cfg.months, site.analytics.consentMonths);
  assert.deepEqual(cfg.hosts, site.analytics.hosts);
  assert.equal(cfg.domain, site.domain);
  assert.equal(cfg.version, site.version);
  assert.equal(cfg.repo, site.github.repoUrl);
});
