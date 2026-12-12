// content/whats-new.json - the author's lists for the home page's "What's new"
// (specs/015-whats-new-multi-release/data-model.md §1, rules W1-W9).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");

const content = require("../lib/content.js");

const both = (text) => ({ en: text, cs: text });
const highlight = (id, scene) => ({ id, title: both(id), text: both(`${id}.`), ...(scene ? { scene } : {}) });
const record = (version, highlights) => ({ version, date: "2026-12-10", summary: both("S."), highlights });

const r051 = record("0.5.1", [highlight("fix")]);
const r050 = record("0.5.0", [highlight("git-client", "git"), highlight("tree-view", "tree"), highlight("phone"), highlight("git-too", "git")]);
const r040 = record("0.4.0", [highlight("portable"), highlight("tab-style", "tabs"), highlight("hidden", "unpublished")]);
const r018 = record("0.1.8", [highlight("tabs-first")]);
// current version 0.5.1 → main release 0.5.0
const releases = { all: [r051, r050, r040, r018], main: r050 };
const sceneOf = (id) => ({ id, images: {} });
const shots = { hasCaptures: true, published: ["git", "tree", "tabs"].map(sceneOf) };
const noShots = { hasCaptures: false, published: [] };

const check = (lists, gallery = shots) => content.validateWhatsNew(lists, releases, gallery);
const fails = (lists, pattern, gallery = shots) => assert.throws(() => check(lists, gallery), pattern);

test("valid lists pass, including older and 0.1.x main releases", () => {
  check({ featured: ["0.5.0/git-client", "0.4.0/tab-style"], other: ["0.4.0/portable", "0.1.8/tabs-first", "0.5.0/phone"] });
  check({ featured: [], other: [] });
});

test("W1: an object with exactly the arrays featured and other", () => {
  fails(null, /whats-new\.json: must be an object/);
  fails([], /must be an object/);
  fails({ featured: [] }, /"other" must be an array/);
  fails({ featured: "0.5.0/git-client", other: [] }, /"featured" must be an array/);
  fails({ featured: [], other: [], extra: [] }, /unknown field "extra"/);
});

test("W2: entries are <version>/<highlight id>", () => {
  fails({ featured: [], other: ["git-client"] }, /other\[0\] "git-client": not "<version>\/<highlight id>"/);
  fails({ featured: [], other: ["0.5/git-client"] }, /other\[0\]/);
  fails({ featured: [], other: [42] }, /other\[0\] 42/);
});

test("W3: the release record must exist", () => {
  fails({ featured: [], other: ["0.3.0/x"] }, /other\[0\] "0.3.0\/x": there is no release record 0.3.0/);
});

test("W4: patch releases cannot be listed", () => {
  fails({ featured: [], other: ["0.5.1/fix"] }, /"0.5.1\/fix": 0.5.1 is a patch release/);
});

test("W5: nothing newer than the current main release", () => {
  const newer = { all: [record("0.6.0", [highlight("x")]), r050], main: r050 };
  assert.throws(() => content.validateWhatsNew({ featured: [], other: ["0.6.0/x"] }, newer, shots),
    /0.6.0 is newer than the current main release 0.5.0/);
});

test("W6: the highlight must exist in the record", () => {
  fails({ featured: [], other: ["0.4.0/nope"] }, /other\[0\] "0.4.0\/nope": release 0.4.0 has no highlight "nope"/);
});

test("W7: a novelty is listed once, within and across lists", () => {
  fails({ featured: [], other: ["0.5.0/phone", "0.5.0/phone"] }, /other\[1\] "0.5.0\/phone": already listed as other\[0\]/);
  fails({ featured: ["0.5.0/git-client"], other: ["0.5.0/git-client"] }, /other\[0\].*already listed as featured\[0\]/);
});

test("W8: a featured novelty needs a published scene", () => {
  fails({ featured: ["0.4.0/portable"], other: [] }, /featured\[0\] "0.4.0\/portable": the highlight has no scene/);
  fails({ featured: ["0.4.0/hidden"], other: [] }, /scene "unpublished" is not a published scene/);
});

test("W9: two featured novelties cannot show the same scene", () => {
  fails({ featured: ["0.5.0/git-client", "0.5.0/git-too"], other: [] },
    /featured\[1\] "0.5.0\/git-too": scene "git" is already the picture of 0.5.0\/git-client/);
});

test("W8/W9 are skipped without captures", () => {
  check({ featured: ["0.4.0/portable", "0.5.0/git-client", "0.5.0/git-too"], other: [] }, noShots);
});

test("a missing whats-new.json fails, naming the file", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tc-whatsnew-"));
  try {
    assert.throws(() => content.loadWhatsNew({ contentDir: dir }), /whats-new\.json: .* does not exist/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("the real content/whats-new.json is valid against the real records and gallery", () => {
  const site = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "src", "_data", "site.json"), "utf8"));
  const gallery = content.loadGallery();
  const real = content.loadReleases(site);
  content.validateWhatsNew(content.loadWhatsNew(), real, gallery);
});
