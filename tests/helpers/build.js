// Builds the site in memory (Eleventy's programmatic API, toJSON - nothing is
// written to disk) with a given measurement ID, for the tests of spec 013.
// Passthrough files (404.html, js, css) are not part of the result; tests read
// them from src/ directly.
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");

async function buildSite(measurementId) {
  const saved = process.env.TC_ANALYTICS_ID;
  process.env.TC_ANALYTICS_ID = measurementId;
  try {
    const { default: Eleventy } = await import("@11ty/eleventy");
    const elev = new Eleventy(path.join(ROOT, "src"), path.join(ROOT, ".work", "test-build"), {
      quietMode: true,
      configPath: path.join(ROOT, "eleventy.config.js"),
    });
    const entries = await elev.toJSON();
    const pages = new Map();
    for (const entry of entries) pages.set(entry.url, entry.content);
    return { pages };
  } finally {
    if (saved === undefined) delete process.env.TC_ANALYTICS_ID;
    else process.env.TC_ANALYTICS_ID = saved;
  }
}

module.exports = { buildSite, ROOT };
