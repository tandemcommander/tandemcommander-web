// The home page's "What's new": the author's lists turned into panels and
// compact items (specs/015-whats-new-multi-release/data-model.md §2).
const { test } = require("node:test");
const assert = require("node:assert/strict");

const content = require("../lib/content.js");

const both = (text) => ({ en: text, cs: text });
const highlight = (id, scene) => ({ id, title: both(`Title ${id}`), text: both(`Text ${id}.`), ...(scene ? { scene } : {}) });
const record = (version, highlights) => ({ version, date: "2026-12-10", summary: both(`Summary ${version}.`), highlights });

const image = { full: "/assets/gallery/x.webp", card: "/assets/gallery/x-640.webp", width: 1200, height: 800 };
const sceneOf = (id) => ({ id, title: both(id), caption: both(`Caption ${id}.`), alt: both(`Alt ${id}.`),
  themes: ["light"], images: { light: image } });
const gallery = (ids, hasCaptures = true) => ({ hasCaptures, published: hasCaptures ? ids.map(sceneOf) : [] });

const r050 = record("0.5.0", [highlight("git-client", "git"), highlight("tree-view", "tree"), highlight("phone"), highlight("viewer", "code")]);
const r040 = record("0.4.0", [highlight("portable"), highlight("tab-style", "tabs")]);
const releases = { all: [r050, r040], main: r050 };
const shots = gallery(["git", "tree", "tabs", "code"]);

const keys = (items) => items.map((i) => i.key);

test("lists keep their order, across versions", () => {
  const s = content.buildShowcase(
    { featured: ["0.4.0/tab-style", "0.5.0/git-client"], other: ["0.5.0/phone", "0.4.0/portable"] }, releases, shots);
  assert.deepEqual(keys(s.featured), ["0.4.0/tab-style", "0.5.0/git-client"]);
  assert.deepEqual(keys(s.other), ["0.5.0/phone", "0.4.0/portable"]);
});

test("the version line is the current main release", () => {
  const s = content.buildShowcase({ featured: [], other: ["0.4.0/portable"] }, releases, shots);
  assert.equal(s.version, "0.5.0");
  assert.equal(s.date, "2026-12-10");
  assert.deepEqual(s.summary, both("Summary 0.5.0."));
});

test("items carry version, texts, isCurrent and anchors (new-<id> / new-<version>-<id>)", () => {
  const s = content.buildShowcase({ featured: ["0.5.0/git-client", "0.4.0/tab-style"], other: [] }, releases, shots);
  const [current, older] = s.featured;
  assert.equal(current.version, "0.5.0");
  assert.equal(current.id, "git-client");
  assert.equal(current.isCurrent, true);
  assert.equal(current.anchor, "new-git-client");
  assert.deepEqual(current.title, both("Title git-client"));
  assert.deepEqual(current.text, both("Text git-client."));
  assert.equal(older.isCurrent, false);
  assert.equal(older.anchor, "new-0.4.0-tab-style");
});

test("panels carry their published scene; compact items keep theirs for See it", () => {
  const s = content.buildShowcase({ featured: ["0.5.0/tree-view"], other: ["0.5.0/viewer", "0.5.0/phone"] }, releases, shots);
  assert.equal(s.featured[0].scene.id, "tree");
  assert.equal(s.featured[0].scene.images.light.full, image.full);
  assert.equal(s.other[0].scene.id, "code");
  assert.equal(s.other[1].scene, undefined);
});

test("without captures nothing has a picture: featured items become compact, ahead of the others", () => {
  const s = content.buildShowcase(
    { featured: ["0.5.0/git-client", "0.4.0/portable"], other: ["0.5.0/phone"] }, releases, gallery([], false));
  assert.deepEqual(s.featured, []);
  assert.deepEqual(keys(s.other), ["0.5.0/git-client", "0.4.0/portable", "0.5.0/phone"]);
  assert.ok(s.other.every((i) => i.scene === undefined));
});

test("empty lists give an empty showcase", () => {
  const s = content.buildShowcase({ featured: [], other: [] }, releases, shots);
  assert.deepEqual(s.featured, []);
  assert.deepEqual(s.other, []);
});

test("only listed novelties appear - a highlight of the current release on no list is left out", () => {
  const s = content.buildShowcase({ featured: ["0.5.0/git-client"], other: [] }, releases, shots);
  assert.deepEqual([...keys(s.featured), ...keys(s.other)], ["0.5.0/git-client"]);
});

test("a picture appears once: no See it for a scene a panel or an earlier item already shows", () => {
  const twice = record("0.3.0", [highlight("rounded", "tabs"), highlight("gitty", "git")]);
  const rel = { all: [r050, r040, twice], main: r050 };
  const s = content.buildShowcase(
    { featured: ["0.5.0/git-client"], other: ["0.4.0/tab-style", "0.3.0/rounded", "0.3.0/gitty"] }, rel, shots);
  assert.equal(s.other[0].scene.id, "tabs");
  assert.equal(s.other[1].scene, undefined);
  assert.equal(s.other[2].scene, undefined);
});
