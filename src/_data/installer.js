// Single source for the download artifacts' names and locations (spec:
// specs/005-pad-file/; the portable ZIP since release 0.4.0). Consumed by the
// download section, the hero and the PAD file — they must never disagree, so
// nothing else may rebuild these strings.
//
// Exports a function (canonical Eleventy JS-data shape): Eleventy calls it
// and uses the returned object, which sidesteps the unreliable CJS→ESM
// named-export hoisting that a plain `module.exports = {…}` is subject to.
const fs = require("fs");
const path = require("path");
const { mainVersionOf } = require("../../lib/content.js");

// The first release with the portable ZIP. While the site is on its main line
// (0.4.x) the portable edition is presented as new.
const PORTABLE_SINCE = "0.4.0";

// Size in MB, one decimal, in the page's number format: size("cs-CZ") → "10,5".
const megabytes = (bytes) => (intl) =>
  new Intl.NumberFormat(intl || "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    .format(bytes / 1048576);

module.exports = function () {
  const site = JSON.parse(
    fs.readFileSync(path.join(__dirname, "site.json"), "utf8")
  );
  const download = (fileName) =>
    `${site.github.repoUrl}/releases/download/v${site.version}/${fileName}`;
  const fileName = `tandemcommander-${site.version}-x64-setup.exe`;
  const portableName = `tandemcommander-${site.version}-x64-portable.zip`;
  return {
    fileName,
    url: download(fileName),
    size: megabytes(site.installerSizeBytes),
    // null for a site version without the portable ZIP (site.json has no portableSizeBytes)
    portable: site.portableSizeBytes
      ? {
          fileName: portableName,
          url: download(portableName),
          size: megabytes(site.portableSizeBytes),
          isNew: mainVersionOf(site.version) === PORTABLE_SINCE,
        }
      : null,
  };
};
