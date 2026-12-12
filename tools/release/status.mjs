// Release status — where a release of one version stands, derived only from
// the repository (spec: specs/011-tandem-new-version/, research R3,
// data-model §2 and §6). Pure: release.mjs gathers the inputs.
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const content = require("../../lib/content.js");

// "filled" once every language has a summary; the approved texts are then on
// disk and the combined review is not repeated.
export function recordState(record) {
  if (!record) return "missing";
  const summaries = Object.values(record.summary || {});
  return summaries.length && summaries.every((s) => typeof s === "string" && s.trim()) ? "filled" : "skeleton";
}

// What the home page's "What's new" looks like around <version> (spec 015,
// data-model §3). A patch leaves it alone. For a main release it lists the
// author's current lists and the candidates for the next ones - every
// highlight of the new release plus every listed novelty, newest version
// first, record order within a version - for the keep / drop proposal of the
// release review. `currentListed` counts listed novelties of <version>.
export function homePageOf(version, mainRecord, gallery, lists = { featured: [], other: [] }, records = []) {
  const main = content.mainVersionOf(version);
  if (main !== version) return { main, isPatch: true };
  if (!mainRecord) return { main, isPatch: false, missing: true };
  const featured = [...(lists.featured || [])];
  const other = [...(lists.other || [])];
  const published = new Set(gallery && gallery.hasCaptures ? gallery.published.map((s) => s.id) : []);
  const byVersion = new Map(records.map((r) => [r.version, r]));
  byVersion.set(mainRecord.version, mainRecord);
  const listedAs = (key) => (featured.includes(key) ? "featured" : other.includes(key) ? "other" : null);
  const keys = [...(mainRecord.highlights || []).map((h) => `${version}/${h.id}`), ...featured, ...other];
  const candidates = [...new Set(keys)].map((key) => {
    const [v, id] = key.split("/");
    const highlights = (byVersion.get(v) || {}).highlights || [];
    const index = highlights.findIndex((h) => h.id === id);
    const h = highlights[index];
    return {
      key,
      title: h && h.title ? h.title.en : null,
      scene: h && h.scene && published.has(h.scene) ? h.scene : null,
      listed: listedAs(key),
      order: [v, index < 0 ? Number.MAX_SAFE_INTEGER : index],
    };
  });
  candidates.sort((a, b) => content.compareVersions(b.order[0], a.order[0]) || a.order[1] - b.order[1]);
  for (const c of candidates) delete c.order;
  return {
    main,
    isPatch: false,
    featured,
    other,
    candidates,
    currentListed: [...featured, ...other].filter((key) => key.startsWith(`${version}/`)).length,
  };
}

// git: { branch, releaseBranchExists, develBehindOrigin, dirty: [paths], recordCommits }
// mainRecord: the record X.Y.0 of <version> (the record itself for a main release).
export function buildStatus({ version, siteVersion, recordVersions, record, mainRecord = record, gallery, git, whatsNew, records }) {
  const older = recordVersions.filter((v) => content.compareVersions(v, version) < 0);
  older.sort(content.compareVersions);
  const state = recordState(record);
  const highlightScenes = state === "filled" ? (record.highlights || []).map((h) => h.scene) : [];
  const releaseBranch = `release-${version}`;
  const status = {
    version,
    previousVersion: older.length ? older[older.length - 1] : null,
    siteVersion,
    git: {
      branch: git.branch,
      releaseBranch,
      releaseBranchExists: git.releaseBranchExists,
      develBehindOrigin: git.develBehindOrigin,
      dirty: git.dirty,
      committed: git.recordCommits > 0 && git.dirty.length === 0,
    },
    record: state,
    captures: content.capturePlan(gallery, version, highlightScenes),
    homePage: homePageOf(version, mainRecord, gallery, whatsNew, records),
  };
  status.next = nextStep(status);
  return status;
}

// review → branch → capture → check (then handover and commit) → done. The
// branch and record steps follow the approval in the same session, so a run
// that lost the approval starts again at the review.
export function nextStep(status) {
  if (status.git.committed) return "done";
  if (status.record !== "filled" || status.siteVersion !== status.version) return "review";
  if (status.git.releaseBranchExists && status.git.branch !== status.git.releaseBranch) return "branch";
  if (status.captures.must.length) return "capture";
  return "check";
}
