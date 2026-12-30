// The community forum in the built pages (spec 016, contracts/community-ui.md).
// Built in memory.
const { test, before } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { buildSite, ROOT } = require("./helpers/build.js");
const site = require("../src/_data/site.json");
const consent = require("../src/js/consent.js");

const CATALOG = { en: require("../src/_data/i18n/en.json"), cs: require("../src/_data/i18n/cs.json") };
const FORUM = site.community.forumUrl;
const ISSUES = site.github.issuesUrl;
const HOMES = ["/", "/cs/"];
const PAGES = ["/", "/cs/", "/releases/", "/cs/releases/", "/privacy/", "/cs/privacy/"];
const langOf = (url) => (url.startsWith("/cs/") ? "cs" : "en");

let pages;
before(async () => {
  ({ pages } = await buildSite("G-TEST0000"));
});

const cut = (html, re, what) => {
  const m = re.exec(html);
  assert.ok(m, `missing: ${what}`);
  return m[0];
};
const block = (html) => cut(html, /<section id="community"[\s\S]*?<\/section>/, "community block");
// The visible text of a fragment, with collapsed white space.
const textOf = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replace(/ \./g, ".").trim();
const links = (html) => [...html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({ href: m[1], text: textOf(m[2]) }));

test("the forum has the address the author gave, written once in the sources", () => {
  assert.equal(FORUM, "https://tandemcommander.discourse.group/");
  const hits = fs.readdirSync(path.join(ROOT, "src"), { recursive: true })
    .filter((f) => /\.(json|njk|js|html|css)$/.test(f))
    .filter((f) => fs.readFileSync(path.join(ROOT, "src", f), "utf8").includes("discourse.group"))
    .map((f) => f.replace(/\\/g, "/"));
  assert.deepEqual(hits, ["_data/site.json"]);
});

test("home pages: the block follows the downloads and carries the approved texts", () => {
  const approved = {
    en: "The Tandem Commander community. Tandem Commander has a community forum for questions, tips and ideas, with a section in English and one in Czech and Slovak. Anyone can read it. Found a bug? Please report it on GitHub. Open the forum",
    cs: "Komunita Tandem Commanderu. Tandem Commander má diskusní fórum pro dotazy, tipy a nápady, s českou a slovenskou sekcí i sekcí v angličtině. Číst ho může každý. Našli jste chybu? Nahlaste ji prosím na GitHubu. Otevřít fórum",
  };
  for (const url of HOMES) {
    const html = pages.get(url);
    const sections = [...html.matchAll(/<section id="([\w-]+)"/g)].map((m) => m[1]);
    assert.deepEqual(sections.slice(-2), ["download", "community"], url);
    assert.equal(textOf(block(html)), approved[langOf(url)], url);
  }
});

test("home pages: the block sends discussion to the forum and bugs to GitHub Issues", () => {
  for (const url of HOMES) {
    const t = CATALOG[langOf(url)].community;
    assert.deepEqual(links(block(pages.get(url))), [
      { href: ISSUES, text: t.bugLink },
      { href: FORUM, text: t.button },
    ], url);
  }
});

test("home pages: the top offers download, source, forum and bug report, in this order", () => {
  for (const url of HOMES) {
    const t = CATALOG[langOf(url)].hero;
    const cta = cut(pages.get(url), /<div class="hero-cta">[\s\S]*?<\/div>/, "hero buttons");
    assert.deepEqual(links(cta), [
      { href: "#download", text: `${t.ctaDownload} v${site.version}` },
      { href: site.github.repoUrl, text: t.ctaSource },
      { href: FORUM, text: t.ctaCommunity },
      { href: ISSUES, text: t.ctaReportBug },
    ], url);
    assert.equal(cta.match(/btn--primary/g).length, 1, `${url}: only the download button is filled`);
  }
});

test("every page: both menus lead to the block on the home page of the same language", () => {
  for (const url of PAGES) {
    const lang = langOf(url);
    const home = HOMES.includes(url) ? "" : lang === "cs" ? "/cs/" : "/";
    const header = cut(pages.get(url), /<header[\s\S]*?<\/header>/, "header");
    const items = links(header).filter((l) => l.text === CATALOG[lang].nav.community);
    assert.deepEqual(items.map((l) => l.href), [`${home}#community`, `${home}#community`], url);
  }
});

test("every page: the footer's contact column has the forum link", () => {
  for (const url of PAGES) {
    const t = CATALOG[langOf(url)].footer;
    const footer = cut(pages.get(url), /<footer[\s\S]*?<\/footer>/, "footer");
    const contact = footer.slice(footer.indexOf(`>${t.headingContact}<`), footer.indexOf('class="footer-bottom"'));
    assert.ok(links(contact).some((l) => l.href === FORUM && l.text === t.linkForum), url);
  }
});

test("nothing is loaded from the forum and its links are not measured", () => {
  for (const [url, html] of pages) {
    const rest = html.replace(/<a\b[^>]*>/g, "");
    assert.ok(!rest.includes("discourse"), `${url}: the forum appears outside a link`);
  }
  assert.equal(consent.classifyLink(FORUM, { repo: site.github.repoUrl }), null);
});

test("the header switches to the hamburger menu at the same width in the styles and the script", () => {
  const css = fs.readFileSync(path.join(ROOT, "src", "css", "main.css"), "utf8");
  const js = fs.readFileSync(path.join(ROOT, "src", "js", "main.js"), "utf8");
  const inJs = /matchMedia\('\(min-width: (\d+)px\)'\)/.exec(js)[1];
  const wide = /@media \(min-width: (\d+)px\) \{\s*\.nav-toggle \{ display: none !important; \}/.exec(css)[1];
  const narrow = /@media \(max-width: ([\d.]+)px\) \{\s*\.site-nav \{ display: none; \}/.exec(css)[1];
  assert.equal(inJs, wide);
  assert.equal(Number(narrow), Number(wide) - 0.02);
});
