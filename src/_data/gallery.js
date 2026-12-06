// Feature gallery for the templates (spec: specs/007-release-news-gallery/).
// The scene catalog (content/gallery/scenes.json) and the capture manifest
// (content/gallery/captures.json, written only by npm run shots) are loaded and
// validated in lib/content.js; anything invalid throws here and fails the
// build. Until the first capture run there is no manifest, and the gallery
// renders as empty — the site still builds.
//
// Exports a function (canonical Eleventy JS-data shape, see installer.js).
const { loadGallery } = require("../../lib/content.js");

// The hero shows the main window in both themes: the light "main-window" scene
// and the dark "dark-theme" scene, back (dark) to front (light) in that order.
const HERO_WINDOWS = [
  { scene: "dark-theme", theme: "dark" },
  { scene: "main-window", theme: "light" },
];

function heroWindows(gallery) {
  if (!gallery.hasCaptures) return null;
  const wins = HERO_WINDOWS.map(({ scene, theme }) => {
    const s = gallery.published.find((x) => x.id === scene);
    const image = s && s.images && s.images[theme];
    return image ? { theme, image, alt: s.alt } : null;
  });
  return wins.every(Boolean) ? wins : null;
}

module.exports = function () {
  const gallery = loadGallery();
  return {
    // the two hero windows, or null when either picture is missing
    hero: heroWindows(gallery),
    // every published scene, in catalog order — they all live on the home page
    items: gallery.hasCaptures ? gallery.published : [],
    count: gallery.hasCaptures ? gallery.published.length : 0,
    // false while no images exist: sections and links stay out of the pages
    ready: gallery.hasCaptures,
  };
};
