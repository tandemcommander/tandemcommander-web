// The built pages with measurement off and on (spec 013 FR-020, FR-023,
// SC-008; since spec 014 one purpose and two buttons - spec 014 FR-003,
// FR-015, FR-018, contracts/consent-ui.md, privacy-page.md). Built in memory.
const { test, before } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { buildSite, ROOT } = require("./helpers/build.js");

const LAYOUT_PAGES = ["/", "/cs/", "/releases/", "/cs/releases/", "/privacy/", "/cs/privacy/"];
const LANG_OF = (url) => (url.startsWith("/cs/") ? "cs" : "en");
const MARKERS = {
  banner: 'id="consent"',
  control: "data-consent-open",
  config: 'id="tc-analytics"',
  bootstrap: "Measurement bootstrap",
  script: "/js/consent.js?v=",
  tag: "googletagmanager",
};

let off;
let on;
before(async () => {
  off = await buildSite("");
  on = await buildSite("G-TEST0000");
});

test("every layout page exists in both builds", () => {
  for (const url of LAYOUT_PAGES) {
    assert.ok(off.pages.has(url), `off: ${url}`);
    assert.ok(on.pages.has(url), `on: ${url}`);
  }
});

test("off: no banner, no control, no measurement code anywhere", () => {
  for (const [url, html] of off.pages) {
    for (const [what, marker] of Object.entries(MARKERS)) {
      assert.ok(!html.includes(marker), `${url} contains the ${what} (${marker})`);
    }
  }
});

test("off: the privacy page describes only the necessary storage", () => {
  for (const url of ["/privacy/", "/cs/privacy/"]) {
    const html = off.pages.get(url);
    assert.ok(!html.includes("_ga"), `${url} lists Google cookies`);
    assert.ok(html.includes("tc-consent") && html.includes("tc-theme") && html.includes("tc-lang"), url);
  }
});

test("on: every layout page has the banner, the control, the config and the scripts", () => {
  for (const url of LAYOUT_PAGES) {
    const html = on.pages.get(url);
    for (const [what, marker] of Object.entries(MARKERS)) {
      if (what === "tag") continue; // the tag URL is built at run time
      assert.ok(html.includes(marker), `${url} lacks the ${what} (${marker})`);
    }
    const cfg = JSON.parse(/<script id="tc-analytics" type="application\/json">([^<]*)<\/script>/.exec(html)[1]);
    assert.equal(cfg.id, "G-TEST0000", url);
    assert.equal(cfg.lang, LANG_OF(url), url);
    assert.ok(html.indexOf(MARKERS.config) < html.indexOf(MARKERS.bootstrap), `${url}: config before bootstrap`);
  }
});

const CATALOG = { en: require("../src/_data/i18n/en.json"), cs: require("../src/_data/i18n/cs.json") };
const consentBox = (html) => /<section class="consent" id="consent"[\s\S]*?<\/section>/.exec(html)[0];
// Nunjucks escapes the apostrophes of the catalog texts.
const asHtml = (text) => text.replace(/'/g, "&#39;");

test("on: the bar offers exactly Accept and Reject, equal, with the text and the policy link in the page language", () => {
  for (const url of LAYOUT_PAGES) {
    const lang = LANG_OF(url);
    const box = consentBox(on.pages.get(url));
    const buttons = [...box.matchAll(/<button type="button" class="([^"]+)" data-consent-action="(\w+)"/g)];
    assert.deepEqual(buttons.map((b) => b[2]), ["accept", "reject", "close"], url);
    assert.equal(buttons[0][1], buttons[1][1], `${url}: Accept and Reject share one style`);
    assert.ok(box.includes(`>${CATALOG[lang].consent.accept}</button>`) && box.includes(`>${CATALOG[lang].consent.reject}</button>`), `${url}: labels`);
    assert.ok(box.includes(asHtml(CATALOG[lang].consent.text)), `${url}: text`);
    assert.ok(box.includes(`href="${lang === "cs" ? "/cs/" : "/"}privacy/"`), `${url}: privacy link`);
  }
});

test("on: no settings panel, no switches; the status line and Close start hidden", () => {
  for (const url of LAYOUT_PAGES) {
    const box = consentBox(on.pages.get(url));
    for (const gone of ['data-consent-view="settings"', 'type="checkbox"', 'data-consent-action="settings"', 'data-consent-action="save"']) {
      assert.ok(!box.includes(gone), `${url}: ${gone}`);
    }
    assert.match(box, /<p class="consent-status" data-consent-status hidden>/, url);
    assert.match(box, /<button type="button" class="consent-close" data-consent-action="close" title="[^"]+" hidden>/, url);
  }
});

test("on: the privacy page describes Google Analytics only", () => {
  for (const url of ["/privacy/", "/cs/privacy/"]) {
    const html = on.pages.get(url);
    const t = CATALOG[LANG_OF(url)].privacy;
    for (const gone of ["<h2>Without your consent</h2>", "<h2>Bez vašeho souhlasu</h2>", "_gcl", "Google Ads", "adssettings.google.com", "remarketing"]) {
      assert.ok(!html.includes(gone), `${url} still mentions ${gone}`);
    }
    assert.ok(html.includes(asHtml(t.noConsentText)), `${url}: nothing is sent without consent`);
    assert.ok(html.includes("_ga_&lt;ID&gt;") && html.includes(">_ga<"), `${url}: Google Analytics cookies`);
  }
  assert.ok(on.pages.get("/privacy/").includes("Last updated: December 11, 2026"));
});

test("every footer links the privacy policy in its language", () => {
  for (const build of [off, on]) {
    for (const url of LAYOUT_PAGES) {
      const expected = LANG_OF(url) === "cs" ? "/cs/privacy/" : "/privacy/";
      assert.ok(build.pages.get(url).includes(`<a href="${expected}" class="footer-legal-link">`), url);
    }
  }
});

test("the sitemap lists the privacy pages with language alternates", () => {
  const xml = on.pages.get("/sitemap.xml");
  assert.match(xml, /<loc>https:\/\/tandemcommander\.org\/privacy\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/tandemcommander\.org\/cs\/privacy\/<\/loc>/);
  assert.match(xml, /hreflang="cs" href="https:\/\/tandemcommander\.org\/cs\/privacy\/"/);
});

test("the 404 page stays without banner and measurement", () => {
  const html = fs.readFileSync(path.join(ROOT, "src", "root", "404.html"), "utf8");
  for (const [what, marker] of Object.entries(MARKERS)) {
    assert.ok(!html.includes(marker), `404.html contains the ${what}`);
  }
});

test("a malformed measurement ID fails the build", async () => {
  await assert.rejects(() => buildSite("UA-123"));
});
