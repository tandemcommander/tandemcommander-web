// Release records for the templates (spec: specs/007-release-news-gallery/).
// All logic and validation live in lib/content.js; a broken or missing record
// throws here, which fails the build — a version can never ship without its
// release content.
//
// Exports a function (canonical Eleventy JS-data shape, see installer.js).
const fs = require("fs");
const path = require("path");
const { loadReleases, loadGallery, loadWhatsNew, buildShowcase, releaseShots } = require("../../lib/content.js");

module.exports = function () {
  const site = JSON.parse(
    fs.readFileSync(path.join(__dirname, "site.json"), "utf8")
  );
  // Highlight → scene links are only checked (and rendered) once the gallery
  // has images; until the first capture run there is nothing to link to.
  const gallery = loadGallery();
  const publishedScenes = gallery.hasCaptures
    ? new Set(gallery.published.map((s) => s.id))
    : null;
  // The newest record (a patch too) gives the version line that opens "What's new";
  // the novelties below it are the author's lists in content/whats-new.json -
  // featured ones as picture panels, the other ones compact (spec 015). A bad
  // entry fails the build, naming it.
  const releases = loadReleases(site, { publishedScenes });
  releases.linkScenes = Boolean(publishedScenes);
  releases.showcase = buildShowcase(loadWhatsNew(), releases, gallery);
  // Each release keeps the pictures taken with it - current or archived.
  for (const record of releases.all) record.shots = releaseShots(gallery, record.version);
  return releases;
};
