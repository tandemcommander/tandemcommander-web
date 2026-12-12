# Quickstart: validating "What's new" across several releases

Prerequisites: `npm install` done; on branch `015-whats-new-multi-release`.

## 1. Tests and build

```sh
npm test            # includes content.whatsnew + content.showcase + release.status
npm run build       # fails naming any bad whats-new.json entry
npm run release:verify
```

Expected: all green; `public/index.html` and `public/cs/index.html` rebuilt.

## 2. Today's content (launch lists)

Open `public/index.html` (or `npm run dev`): "What's new" shows "Version 0.5.0 · …", the 0.5.0
summary, two panels (Git Client, Tree view) and four "More novelties" items - each with a `0.5.0`
chip linking to `/releases/#v0.5.0`. Czech page: "Další novinky", chips link to `/cs/releases/#v0.5.0`.

## 3. Several releases

Temporarily edit `content/whats-new.json`:

```json
{ "featured": ["0.5.0/git-client", "0.4.0/tab-style"],
  "other": ["0.4.0/portable-edition", "0.5.0/phone-files"] }
```

`npm run build`: two panels (0.5.0, 0.4.0 chips), two items in the given order; anchors
`#new-git-client`, `#new-0.4.0-tab-style`, `#new-0.4.0-portable-edition`. Clicking a panel picture
opens PhotoSwipe; arrows page between the two panel pictures (and "See it" links), not into the gallery.

## 4. Rejected entries (each must fail the build naming the entry)

| Edit | Rule |
|---|---|
| `"0.4.0/nope"` | W6 unknown highlight |
| `"0.4.1/x"` | W3 no record |
| a patch entry such as `"0.5.1/x"` (covered by a test fixture; 0.1.x versions count as main releases) | W4 |
| `"0.4.0/portable-edition"` in `featured` | W8 no scene |
| same entry in both lists | W7 |

Restore the file afterwards (`git checkout content/whats-new.json`).

## 5. Layout

At 1280 px and 360 px: no horizontal scroll, no scroll box, chips do not wrap awkwardly on items.

## 6. Release status

`npm run release:status -- 0.5.0` prints the home-page line with list sizes;
`--json` shows `homePage.candidates`.
