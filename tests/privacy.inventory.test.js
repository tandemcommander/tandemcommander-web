// The privacy policy's storage table stays true to the code (spec 013 FR-019,
// research R11): every localStorage key the site's own scripts use is listed
// in src/_data/storage.js, and every "site" row is still in use. Since spec
// 014 (basic consent mode) only Google Analytics: no advertising rows, no ad
// texts in the catalogs (spec 014 FR-016, FR-017, SC-005).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const inventory = require("../src/_data/storage.js");
const LANGUAGES = require("../src/_data/languages.json");
const catalog = (code) => require(`../src/_data/i18n/${code}.json`);

function walk(dir, keep) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "vendor" ? [] : walk(full, keep);
    return keep(e.name) ? [full] : [];
  });
}

const SOURCES = [
  ...walk(path.join(ROOT, "src", "js"), (n) => n.endsWith(".js")),
  ...walk(path.join(ROOT, "src", "_includes"), (n) => /\.(js|njk)$/.test(n)),
];

// localStorage keys used by a source: literals, or a variable assigned a
// literal in the same file (var STORAGE_KEY = 'tc-consent').
function storageKeys(text) {
  const keys = new Set();
  const vars = {};
  for (const m of text.matchAll(/\b([A-Za-z_$][\w$]*)\s*=\s*['"]([^'"]+)['"]/g)) vars[m[1]] = m[2];
  for (const m of text.matchAll(/localStorage\.(?:getItem|setItem|removeItem)\(\s*(?:['"]([^'"]+)['"]|([A-Za-z_$][\w$]*))/g)) {
    const key = m[1] || vars[m[2]];
    assert.ok(key, `cannot resolve the storage key "${m[2]}"`);
    keys.add(key);
  }
  return keys;
}

const used = new Map(); // key -> files
for (const file of SOURCES) {
  for (const key of storageKeys(fs.readFileSync(file, "utf8"))) {
    if (!used.has(key)) used.set(key, []);
    used.get(key).push(path.relative(ROOT, file));
  }
}

test("the scan finds the site's storage items", () => {
  assert.ok(used.has("tc-theme") && used.has("tc-lang") && used.has("tc-consent"), [...used.keys()].join(", "));
});

test("every storage item the site uses is in the inventory", () => {
  const names = new Set(inventory.map((e) => e.name));
  for (const [key, files] of used) {
    assert.ok(names.has(key), `"${key}" (used in ${files.join(", ")}) is missing from src/_data/storage.js`);
  }
});

test("every site row of the inventory is still used", () => {
  for (const entry of inventory.filter((e) => e.provider === "site")) {
    assert.ok(used.has(entry.name), `"${entry.name}" is listed but no script uses it`);
  }
});

test("inventory rows are complete and their texts exist in every language", () => {
  for (const e of inventory) {
    assert.ok(["localStorage", "cookie"].includes(e.kind), `${e.name}: kind`);
    assert.ok(["site", "google"].includes(e.provider), `${e.name}: provider`);
    assert.ok(["necessary", "analytics"].includes(e.category), `${e.name}: category`);
    for (const { code } of LANGUAGES) {
      const privacy = catalog(code).privacy || {};
      assert.ok(privacy.lifetime && privacy.lifetime[e.lifetimeKey], `${code}: privacy.lifetime.${e.lifetimeKey}`);
      assert.ok(privacy.storage && privacy.storage[e.purposeKey], `${code}: privacy.storage.${e.purposeKey}`);
    }
  }
});

test("the inventory lists the Google Analytics cookies and nothing for advertising", () => {
  // consent.js deletes the _ga… cookies on refusal; they must be listed.
  const names = inventory.map((e) => e.name);
  assert.ok(names.includes("_ga") && names.some((n) => n.startsWith("_ga_")), "_ga cookies");
  assert.ok(!names.some((n) => n.startsWith("_gcl")), "no Google Ads cookies");
});

test("no catalog mentions advertising features (spec 014 FR-017, SC-005)", () => {
  for (const { code } of LANGUAGES) {
    const text = JSON.stringify(catalog(code)).toLowerCase();
    for (const term of ["google ads", "remarketing", "personalis", "personaliz", "personaliza"]) {
      assert.ok(!text.includes(term), `${code}.json mentions "${term}"`);
    }
  }
});
