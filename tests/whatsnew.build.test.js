// The built "What's new": the viewer shows the novelty's own title and text,
// never the general caption of the scene its picture comes from. Those
// captions outlive versions, so an old text appeared next to a new novelty
// (author's correction, 2026-12-25). Built in memory from the real content.
const { test, before } = require("node:test");
const assert = require("node:assert/strict");
const content = require("../lib/content.js");
const { buildSite } = require("./helpers/build.js");

const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

let pages;
let show;
before(async () => {
  ({ pages } = await buildSite(""));
  show = require("../src/_data/releases.js")().showcase;
});

for (const [lang, url] of [["en", "/"], ["cs", "/cs/"]]) {
  test(`${lang}: every picture in "What's new" opens with its novelty's title and text`, () => {
    const html = pages.get(url);
    const start = html.indexOf("data-showcase");
    assert.ok(start > 0, "the showcase is on the page");
    const end = html.indexOf('class="release-shots', start);
    const section = html.slice(start, end > 0 ? end : html.indexOf("showcase-history", start));
    const found = [...section.matchAll(/data-pswp-title="([^"]*)"\s+data-pswp-caption="([^"]*)"/g)]
      .map((m) => [decode(m[1]), decode(m[2])]);
    const expected = [...show.featured, ...show.other].filter((i) => i.scene)
      .flatMap((i) => Object.keys(i.scene.images).map(() => [i.title[lang], content.stripInline(i.text[lang])]));
    assert.ok(expected.length > 0, "some novelty has a picture");
    assert.deepEqual(found, expected);
  });
}
