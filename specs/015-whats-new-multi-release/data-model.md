# Data Model: What's New Across Several Releases

## 1. What's-new lists (new) - `content/whats-new.json`

```json
{
  "featured": ["0.5.0/git-client", "0.5.0/tree-view"],
  "other": ["0.5.0/git-safety", "0.5.0/phone-files", "0.5.0/viewer-refresh", "0.5.0/folder-picker"]
}
```

| Field | Type | Meaning |
|---|---|---|
| `featured` | string[] | novelties shown as picture panels, in this order |
| `other` | string[] | novelties shown as compact items, in this order |

Entry: `"<version>/<highlight id>"`.

### Validation (build fails with `whats-new.json: <list>[<index>] "<entry>": <reason>`)

- **W1** the file exists and is an object with exactly the arrays `featured` and `other` (both may be empty).
- **W2** every entry is a string `X.Y.Z/<kebab-id>`.
- **W3** a release record of that version exists.
- **W4** the version is a main release (`!isPatchLine(version)`) - patch highlights cannot be listed.
- **W5** the version is not newer than the current main release `mainVersionOf(site.version)`.
- **W6** the record has a highlight with that id.
- **W7** no entry occurs twice, within a list or across both lists.
- **W8** (only when the gallery has captures) a featured entry's highlight references a scene, and that scene is published.
- **W9** (only when the gallery has captures) no two featured entries reference the same scene.

Without captures, W8/W9 are skipped and every featured entry renders as a compact item.

## 2. Showcase (derived) - `releases.showcase`

```text
{
  version, date, summary,      // the current main release X.Y.0 (version line)
  featured: Item[],            // panels, list order (empty without captures)
  other:    Item[]             // compact items: the `other` list, preceded by
                               // featured entries that fell back (no captures)
}
Item = {
  key: "0.4.0/tab-style", version: "0.4.0", id: "tab-style",
  isCurrent: boolean,          // version === main release
  anchor: "new-tab-style" | "new-0.4.0-tab-style",
  title, text,                 // localized, from the record
  scene?                       // the published scene (panels; "See it" for compact items)
}
```

## 3. Release status (derived) - `homePage` in `release:status`

- patch: `{ main, isPatch: true }` (unchanged)
- main without record: `{ main, isPatch: false, missing: true }` (unchanged)
- main: `{ main, isPatch: false, featured: string[], other: string[], candidates: Candidate[], currentListed: number }`
  - `Candidate = { key, title (en), scene: string|null, listed: "featured"|"other"|null }`
  - candidates = every highlight of `<version>` + every key currently in the lists, deduplicated, newest version first, record order within a version.
  - `currentListed` = how many listed keys belong to `<version>` (0 → the status line warns).

## 4. Unchanged

Release records, scene catalog, captures, picture archive, release history page, PAD.
