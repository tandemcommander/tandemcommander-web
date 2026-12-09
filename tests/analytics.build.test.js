// The built pages with measurement off and on (spec 013 FR-020, FR-023,
// SC-008; contracts/consent-ui.md, privacy-page.md). Built in memory.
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

test("on: the banner offers three equal choices and links the policy in the page language", () => {
  for (const url of LAYOUT_PAGES) {
    const html = on.pages.get(url);
    const banner = /<div class="consent-view" data-consent-view="banner">([\s\S]*?)<\/div>\s*<\/div>/.exec(html)[1];
    const buttons = [...banner.matchAll(/<button type="button" class="([^"]+)" data-consent-action="(\w+)"/g)];
    assert.deepEqual(buttons.map((b) => b[2]), ["accept", "reject", "settings"], url);
    assert.equal(new Set(buttons.map((b) => b[1])).size, 1, `${url}: the three buttons share one style`);
    assert.ok(banner.includes(`href="${LANG_OF(url) === "cs" ? "/cs/" : "/"}privacy/"`), `${url}: privacy link`);
  }
});

test("on: the privacy page has the measurement sections", () => {
  assert.ok(on.pages.get("/privacy/").includes("Without your consent"));
  assert.ok(on.pages.get("/cs/privacy/").includes("Bez vašeho souhlasu"));
  assert.ok(on.pages.get("/privacy/").includes("_gcl_au"));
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
