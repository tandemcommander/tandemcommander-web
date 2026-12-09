// Language routing keeps ad-click parameters and flags the redirect, so the
// page that is left is never measured (spec 013 FR-011, FR-014; research R5).
const { test, before } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("vm");
const { buildSite } = require("./helpers/build.js");

let home;
before(async () => {
  home = (await buildSite("G-TEST0000")).pages.get("/");
});

function routingScript(html) {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const routing = scripts.filter((s) => s.includes("location.replace"));
  assert.equal(routing.length, 1, "exactly one routing script on the English home page");
  return routing[0];
}

function route(languages, { search = "", hash = "", stored = null } = {}) {
  const replaced = [];
  const window = {};
  const context = {
    window,
    navigator: { languages, language: languages[0] },
    localStorage: { getItem: (k) => (k === "tc-lang" ? stored : null) },
    location: { search, hash, replace: (url) => replaced.push(url) },
  };
  vm.createContext(context);
  vm.runInContext(routingScript(home), context);
  return { replaced, redirecting: window.tcRedirecting === true };
}

test("a Czech browser keeps gclid, utm_* and the anchor through the redirect", () => {
  const r = route(["cs-CZ", "en"], { search: "?gclid=TEST&utm_source=x&utm_campaign=y", hash: "#download" });
  assert.deepEqual(r.replaced, ["/cs/?gclid=TEST&utm_source=x&utm_campaign=y#download"]);
  assert.equal(r.redirecting, true);
});

test("a stored language choice redirects with the parameters too", () => {
  const r = route(["en-US"], { search: "?gclid=A", stored: "cs" });
  assert.deepEqual(r.replaced, ["/cs/?gclid=A"]);
  assert.equal(r.redirecting, true);
});

test("an English browser stays, unflagged", () => {
  const r = route(["en-GB"], { search: "?gclid=TEST" });
  assert.deepEqual(r.replaced, []);
  assert.equal(r.redirecting, false);
});

test("the measurement config and bootstrap come after the routing script", () => {
  const routingAt = home.indexOf("location.replace");
  const configAt = home.indexOf('id="tc-analytics"');
  const bootstrapAt = home.indexOf("Measurement bootstrap");
  assert.ok(routingAt > 0 && configAt > routingAt && bootstrapAt > configAt, `${routingAt} < ${configAt} < ${bootstrapAt}`);
});
