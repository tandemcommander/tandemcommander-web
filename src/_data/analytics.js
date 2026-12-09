// Measurement configuration (spec: specs/013-analytics-consent/, data-model
// §1-§2). The single switch is site.json → analytics.measurementId: empty means
// no banner, no "Cookie settings" control and no measurement code anywhere
// (FR-020). TC_ANALYTICS_ID overrides the ID - for tests and for trying the
// banner locally (`TC_ANALYTICS_ID=G-TEST0000 npm run dev`); the Google tag
// itself only ever loads on the hosts listed in site.json (research R4).
//
// Exports a function (canonical Eleventy JS-data shape, like installer.js).
const fs = require("fs");
const path = require("path");

const ID_RE = /^G-[A-Z0-9]{6,}$/;

module.exports = function () {
  const site = JSON.parse(
    fs.readFileSync(path.join(__dirname, "site.json"), "utf8")
  );
  const a = site.analytics || {};
  const id = process.env.TC_ANALYTICS_ID !== undefined
    ? process.env.TC_ANALYTICS_ID.trim()
    : (a.measurementId || "");
  if (id !== "" && !ID_RE.test(id)) {
    throw new Error(`analytics: invalid measurement ID "${id}" (expected G-XXXXXXX or empty)`);
  }
  return {
    enabled: id !== "",
    id,
    consentVersion: a.consentVersion,
    consentMonths: a.consentMonths,
    hosts: a.hosts || [],
    policyUpdated: a.policyUpdated,
    // The object inlined into every page as #tc-analytics (data-model §2).
    config(lang) {
      return {
        id,
        hosts: a.hosts || [],
        cv: a.consentVersion,
        months: a.consentMonths,
        lang,
        domain: site.domain,
        version: site.version,
        repo: site.github.repoUrl,
      };
    },
  };
};
